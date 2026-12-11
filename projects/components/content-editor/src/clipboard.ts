const jsonType = 'application/x-ngstarter-content-editor+json';
const webJsonType = `web ${jsonType}`;
const htmlType = 'text/html';
const textType = 'text/plain';

export interface ContentEditorClipboardData {
  json: string;
  html: string;
  text: string;
}

export function readContentEditorTransfer(data: DataTransfer): ContentEditorClipboardData {
  return {
    json: data.getData(webJsonType) || data.getData(jsonType),
    html: data.getData(htmlType),
    text: data.getData(textType)
  };
}

export async function writeContentEditorClipboard(document: Document, data: ContentEditorClipboardData): Promise<boolean> {
  const browser = document.defaultView;
  const clipboard = browser?.navigator.clipboard;
  if (!browser || !clipboard) return false;

  const Item = browser.ClipboardItem;
  try {
    if (Item && typeof clipboard.write === 'function') {
      const formats: Record<string, Blob> = {
        [htmlType]: new browser.Blob([data.html], { type: htmlType }),
        [textType]: new browser.Blob([data.text], { type: textType })
      };
      if (typeof Item.supports === 'function' && Item.supports(webJsonType)) {
        formats[webJsonType] = new browser.Blob([data.json], { type: jsonType });
      }
      await clipboard.write([new Item(formats)]);
    } else {
      if (typeof clipboard.writeText !== 'function') return false;
      await clipboard.writeText(data.text);
    }
    return true;
  } catch {
    return false;
  }
}

export async function readContentEditorClipboard(document: Document): Promise<ContentEditorClipboardData | null> {
  const clipboard = document.defaultView?.navigator.clipboard;
  if (!clipboard) return null;
  try {
    if (typeof clipboard.read !== 'function') {
      return { json: '', html: '', text: await clipboard.readText() };
    }
    // Read the representations of the same item so an HTML fallback always
    // belongs to the native payload we attempted to import.
    for (const item of await clipboard.read()) {
      const read = async (type: string) => item.types.includes(type) ? (await item.getType(type)).text() : '';
      const [json, html, text] = await Promise.all([read(webJsonType), read(htmlType), read(textType)]);
      if (json || html || text) return { json, html, text };
    }
  } catch {
    // Access can be denied by the browser or its permissions policy.
  }
  return null;
}
