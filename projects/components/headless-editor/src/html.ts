import {
  createEnvironmentInjector,
  DOCUMENT,
  EnvironmentInjector,
  importProvidersFrom,
  Injector,
  provideZonelessChangeDetection,
  SecurityContext
} from '@angular/core';
import { BrowserModule, DomSanitizer } from '@angular/platform-browser';
import { normalizeNgsHeadlessEditorColor } from './color.plugin';
import { createNgsHeadlessEditorId } from './model';

const HTML_NAMESPACE = 'http://www.w3.org/1999/xhtml';
const discardedElements = [
  'applet', 'base', 'embed', 'frame', 'frameset', 'head', 'iframe', 'link', 'math', 'meta',
  'noscript', 'object', 'script', 'style', 'svg', 'template'
];
const editorAttributes = [
  'align', 'alt', 'class', 'colspan', 'controls', 'dir', 'download', 'height', 'href', 'id',
  'lang', 'open', 'rel', 'rowspan', 'src', 'start', 'style', 'target', 'title', 'type', 'width'
];
const sanitizer = { removeElements: discardedElements, attributes: editorAttributes, dataAttributes: true };
const editorStyles = [
  'background-color', 'color', 'font-style', 'font-weight', 'text-align', 'text-decoration',
  '--ngs-html-grid-columns', '--ngs-html-grid-gap'
];
const editorUrl = /^(?:https?:|mailto:|tel:|blob:https?:\/\/|data:(?:image\/|audio\/|video\/|application\/(?!xhtml\+xml|xml|javascript)|text\/(?:plain|csv)(?=;))[\w.+-]*;base64,)/i;

interface EditorHtmlMetadata {
  readonly tag: string;
  readonly hadClass: boolean;
  readonly attributes: readonly Attr[];
  readonly styles: readonly (readonly [string, string])[];
}

/**
 * Parses HTML for conversion to editor data. The returned document stays detached.
 * An optional preprocessing step can convert legacy markup to inert model metadata.
 */
export function parseNgsHeadlessEditorHtml(
  html: string,
  owner: Document | undefined = globalThis.document,
  prepare?: (body: HTMLElement) => void
): Document | null {
  if (!owner?.implementation?.createHTMLDocument) return null;
  const documentType = owner.defaultView?.Document as (typeof Document & {
    parseHTML?(html: string, options: { sanitizer: typeof sanitizer }): Document;
  }) | undefined;
  const parseHTML = documentType?.parseHTML?.bind(documentType);
  let parsed: Document;
  if (parseHTML && !prepare) {
    parsed = parseHTML(html, { sanitizer });
  } else {
    parsed = owner.implementation.createHTMLDocument('');
    const staging = parsed.body as HTMLElement & {
      setHTML?(html: string, options: { sanitizer: typeof sanitizer }): void;
    };
    if (!parseHTML && !staging.setHTML) {
      return readAngularHtml(staging, owner, html, prepare) ? parsed : null;
    }

    let source = html;
    if (prepare && readHtml(staging, html)) {
      prepare(staging);
      source = staging.innerHTML;
    }
    if (parseHTML) parsed = parseHTML(source, { sanitizer });
    else staging.setHTML?.(source, { sanitizer });
  }

  for (const element of Array.from(parsed.body.querySelectorAll<HTMLElement>('*'))) {
    if (element.namespaceURI !== HTML_NAMESPACE || discardedElements.includes(element.localName)) {
      element.remove();
      continue;
    }
    for (const attribute of Array.from(element.attributes)) {
      const { name, value } = attribute;
      if (attribute.namespaceURI || (!editorAttributes.includes(name) && !name.startsWith('data-')) ||
          ((name === 'href' || name === 'src') && !isEditorUrl(value))) {
        element.removeAttributeNode(attribute);
      }
    }
    if (element.hasAttribute('style')) {
      const values = editorStyles.map(name => [name, element.style.getPropertyValue(name)] as const);
      element.removeAttribute('style');
      for (const [name, value] of values) {
        if (value) element.style.setProperty(name, value);
      }
    }
  }
  return parsed;
}

function readAngularHtml(
  body: HTMLElement,
  owner: Document,
  html: string,
  prepare?: (body: HTMLElement) => void
): boolean {
  // Keep only editor metadata outside the HTML sanitizer. A temporary class
  // associates it with the same element if Angular keeps that element.
  const metadata = new Map<string, EditorHtmlMetadata>();
  let source = html;
  if (readHtml(body, html)) {
    prepare?.(body);
    for (const element of Array.from(body.querySelectorAll<HTMLElement>('*'))) {
      if (element.namespaceURI !== HTML_NAMESPACE) continue;
      const attributes = Array.from(element.attributes).filter(attribute => !attribute.namespaceURI && attribute.name.startsWith('data-'));
      const styles = element.hasAttribute('style') ? readEditorStyles(element.style) : [];
      if (!attributes.length && !styles.length) continue;
      const marker = createNgsHeadlessEditorId('ngs-html-import');
      metadata.set(marker, { tag: element.localName, hadClass: element.hasAttribute('class'), attributes, styles });
      element.classList.add(marker);
    }
    if (prepare || metadata.size) source = body.innerHTML;
  }

  const sanitized = sanitizeWithAngular(source, owner);
  if (sanitized === null || !readHtml(body, sanitized)) return false;

  if (metadata.size) {
    for (const element of Array.from(body.querySelectorAll<HTMLElement>('[class]'))) {
      for (const marker of Array.from(element.classList)) {
        const saved = metadata.get(marker);
        if (!saved) continue;
        element.classList.remove(marker);
        if (!saved.hadClass && !element.classList.length) element.removeAttribute('class');
        if (element.localName !== saved.tag || element.namespaceURI !== HTML_NAMESPACE) continue;
        for (const attribute of saved.attributes) element.setAttributeNode(attribute.cloneNode() as Attr);
        for (const [name, value] of saved.styles) element.style.setProperty(name, value);
      }
    }
  }
  return true;
}

function readEditorStyles(style: CSSStyleDeclaration): EditorHtmlMetadata['styles'] {
  const columns = style.getPropertyValue('--ngs-html-grid-columns').trim();
  const gap = style.getPropertyValue('--ngs-html-grid-gap').trim();
  const decoration = (style.getPropertyValue('text-decoration-line') || style.getPropertyValue('text-decoration'))
    .split(/\s+/).filter(value => value === 'underline' || value === 'line-through').join(' ');
  const entries = [
    ['color', normalizeNgsHeadlessEditorColor(style.color) ?? ''],
    ['background-color', normalizeNgsHeadlessEditorColor(style.backgroundColor) ?? ''],
    ['font-style', style.fontStyle === 'italic' ? 'italic' : ''],
    ['font-weight', style.fontWeight === 'bold' || Number(style.fontWeight) >= 600 ? 'bold' : ''],
    ['text-align', ['left', 'center', 'right', 'justify'].includes(style.textAlign) ? style.textAlign : ''],
    ['text-decoration', decoration],
    ['--ngs-html-grid-columns', /^[234]$/.test(columns) ? columns : ''],
    ['--ngs-html-grid-gap', /^(?:12|24|36)px$/.test(gap) ? gap : '']
  ] as const;
  return entries.filter(([, value]) => value);
}

function sanitizeWithAngular(html: string, owner: Document): string | null {
  // HTML import helpers can run outside an Angular application's injection context.
  const injector = createEnvironmentInjector([
    importProvidersFrom(BrowserModule),
    provideZonelessChangeDetection(),
    { provide: DOCUMENT, useValue: owner }
  ], Injector.NULL as EnvironmentInjector);
  try {
    return injector.get(DomSanitizer).sanitize(SecurityContext.HTML, html);
  } finally {
    injector.destroy();
  }
}

function readHtml(body: HTMLElement, html: string): boolean {
  try {
    body.innerHTML = html;
    return true;
  } catch (error) {
    // A Trusted Types policy can block parsing even in a detached document.
    if (error instanceof TypeError) return false;
    throw error;
  }
}

function isEditorUrl(value: string): boolean {
  const normalized = value.trim();
  return !/[\u0000-\u001f\u007f]/.test(normalized) &&
    (!/^[a-z][a-z\d+.-]*:/i.test(normalized) || editorUrl.test(normalized));
}

