import { ChangeDetectionStrategy, Component, signal, inject } from '@angular/core';
import { Card, CardHeader, CardTitle, CardContent } from '@ngstarter-ui/components/card';
import { Button } from '@ngstarter-ui/components/button';
import { Icon } from '@ngstarter-ui/components/icon';
import { EmojiPicker, EmojiPickerTriggerForDirective } from '@ngstarter-ui/components/emoji-picker';
import { Avatar } from '@ngstarter-ui/components/avatar';
import { Checkbox } from '@ngstarter-ui/components/checkbox';
import {
  CommentEditor,
  CommentEditorFooterBar,
  CommentEditorCommandDirective,
  CommentEditorCommandBoldDirective,
  CommentEditorCommandItalicDirective,
} from '@ngstarter-ui/components/comment-editor';
import { CodeHighlighter } from '@ngstarter-ui/components/code-highlighter';
import {
  NgsHeadlessEditorCommandDirective,
  NgsHeadlessEditorSurface,
} from '@ngstarter-ui/components/headless-editor';
import {
  UploadArea,
  UploadContainer,
  UploadTriggerDirective,
  UploadAreaIconDirective,
  UploadAreaMainStateDirective,
  UploadAreaDropStateDirective,
} from '@ngstarter-ui/components/upload';
import { ProgressBar } from '@ngstarter-ui/components/progress-bar';
import { UploadFileSelectedEvent } from '@ngstarter-ui/components/upload';
import {
  basicTextEditorPlugin,
  createNgsHeadlessEditorParagraph,
  createNgsHeadlessEditorText,
  defineNgsHeadlessEditorPlugin,
  NGS_HEADLESS_EDITOR_TOGGLE_BOLD,
  NGS_HEADLESS_EDITOR_TOGGLE_CODE,
  NGS_HEADLESS_EDITOR_TOGGLE_ITALIC,
  NGS_HEADLESS_EDITOR_TOGGLE_STRIKE,
  NGS_HEADLESS_EDITOR_TOGGLE_UNDERLINE,
  NGS_HEADLESS_EDITOR_SET_LINK,
  linkEditorPlugin,
  NgsHeadlessEditor,
  NgsHeadlessEditorCommand,
  provideNgsHeadlessEditor,
  withHeadlessEditorPlugin,
} from '@ngstarter-ui/components/headless-editor';

const heading: NgsHeadlessEditorCommand = {
  id: 'heading',
  execute: (editor) => editor.toggleBlock('heading'),
};
const quote: NgsHeadlessEditorCommand = {
  id: 'quote',
  execute: (editor) => editor.toggleBlock('blockquote'),
};
const undo: NgsHeadlessEditorCommand = {
  id: 'undo',
  execute: (editor) => editor.undo(),
  enabled: (editor) => editor.canUndo(),
};
const redo: NgsHeadlessEditorCommand = {
  id: 'redo',
  execute: (editor) => editor.redo(),
  enabled: (editor) => editor.canRedo(),
};
const bullet: NgsHeadlessEditorCommand = {
  id: 'bullet',
  execute: (editor) => editor.toggleBlock('bullet'),
};
const ordered: NgsHeadlessEditorCommand = {
  id: 'ordered',
  execute: (editor) => editor.toggleBlock('ordered'),
};
const blocks = defineNgsHeadlessEditorPlugin({
  id: 'aero-blocks',
  blocks: [
    { type: 'heading', tagName: 'h2', create: () => createNgsHeadlessEditorParagraph() },
    { type: 'bullet', tagName: 'div', create: () => createNgsHeadlessEditorParagraph() },
    { type: 'ordered', tagName: 'div', create: () => createNgsHeadlessEditorParagraph() },
    { type: 'blockquote', tagName: 'blockquote', create: () => createNgsHeadlessEditorParagraph() },
  ],
  commands: [heading, quote, bullet, ordered, undo, redo],
});
@Component({
  selector: 'app-aero-editors',
  providers: [
    provideNgsHeadlessEditor(
      withHeadlessEditorPlugin(basicTextEditorPlugin()),
      withHeadlessEditorPlugin(linkEditorPlugin()),
      withHeadlessEditorPlugin(blocks),
    ),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    Card,
    CardHeader,
    CardTitle,
    CardContent,
    Button,
    Icon,
    Avatar,
    EmojiPicker,
    EmojiPickerTriggerForDirective,
    Checkbox,
    CommentEditor,
    CommentEditorFooterBar,
    CommentEditorCommandDirective,
    CommentEditorCommandBoldDirective,
    CommentEditorCommandItalicDirective,
    CodeHighlighter,
    NgsHeadlessEditorCommandDirective,
    NgsHeadlessEditorSurface,
    UploadArea,
    UploadContainer,
    UploadTriggerDirective,
    UploadAreaIconDirective,
    UploadAreaMainStateDirective,
    UploadAreaDropStateDirective,
    ProgressBar,
  ],
  templateUrl: './aero-editors.html',
  styleUrl: './aero-editors.scss',
})
export class AeroEditors {
  readonly editor = inject(NgsHeadlessEditor);
  readonly heading = heading;
  readonly expanded = signal(false);
  readonly attachment = signal('');
  link() {
    const url = window.prompt('Link URL');
    if (url) this.editor.execute(NGS_HEADLESS_EDITOR_SET_LINK, { href: url });
  }
  readonly tools = [
    { name: 'Bold', icon: 'aero:bold', command: NGS_HEADLESS_EDITOR_TOGGLE_BOLD },
    { name: 'Italic', icon: 'aero:italic', command: NGS_HEADLESS_EDITOR_TOGGLE_ITALIC },
    { name: 'Underline', icon: 'aero:underline', command: NGS_HEADLESS_EDITOR_TOGGLE_UNDERLINE },
    {
      name: 'Strikethrough',
      icon: 'aero:strikethrough',
      command: NGS_HEADLESS_EDITOR_TOGGLE_STRIKE,
    },
    { name: 'Bulleted list', icon: 'aero:list', command: bullet },
    { name: 'Numbered list', icon: 'aero:list-ordered', command: ordered },
    { name: 'Quote', icon: 'aero:quote', command: quote },
    { name: 'Inline code', icon: 'aero:code', command: NGS_HEADLESS_EDITOR_TOGGLE_CODE },
    { name: 'Undo', icon: 'aero:undo-2', command: undo },
    { name: 'Redo', icon: 'aero:redo-2', command: redo },
  ];
  readonly files = signal([
    { name: 'Brief.pdf', size: '2.4', status: 'Complete' },
    { name: 'Preview.png', size: '4.6', status: '68%' },
  ]);
  readonly liked = signal(false);
  readonly reaction = signal('');
  readonly replies = signal<{ html: string; attachment: string }[]>([]);
  readonly snippet = `const project = {
    name: 'Brand refresh',
    status: 'Review',
    amount: 24000
}`;
  constructor() {
    this.editor.setDocument({
      version: 1,
      blocks: [
        {
          ...createNgsHeadlessEditorParagraph(),
          type: 'heading',
          content: [createNgsHeadlessEditorText('Launch notes', [{ type: 'bold' }])],
        },
        createNgsHeadlessEditorParagraph(
          'The new workspace is ready for review. Please check the following items.',
        ),
      ],
    });
  }

  editHeading(surface: HTMLElement) {
    const heading = surface.querySelector('h2');
    surface.focus();
    if (heading) surface.ownerDocument.getSelection()?.selectAllChildren(heading);
  }

  readonly replyRequired = signal(false);

  send(reply: string, comment: CommentEditor) {
    if (!this.attachment() && comment.editor.empty()) {
      this.replyRequired.set(true);
      queueMicrotask(() => comment.focus());
      return;
    }
    this.replyRequired.set(false);
    this.replies.update((items) => [
      ...items,
      { html: reply, attachment: this.attachment() },
    ]);
    this.attachment.set('');
  }
  discard(i: number) {
    this.files.update((items) => items.filter((_, index) => i !== index));
  }
  selectFiles(event: UploadFileSelectedEvent) {
    this.files.set(
      event.files.map((file) => ({
        name: file.name,
        size: (file.size / 1000000).toFixed(1),
        status: file.size > 20000000 ? 'Too large' : 'Ready',
      })),
    );
  }
}
