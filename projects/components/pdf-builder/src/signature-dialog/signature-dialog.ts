import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Button } from '@ngstarter-ui/components/button';
import {
  DIALOG_DATA,
  DialogActions,
  DialogClose,
  DialogContent,
  DialogTitle,
} from '@ngstarter-ui/components/dialog';
import { Icon } from '@ngstarter-ui/components/icon';
import {
  SignaturePad,
  TypedSignaturePad,
  type TypedSignaturePadValue,
} from '@ngstarter-ui/components/signature-pad';
import { Tab, TabGroup } from '@ngstarter-ui/components/tabs';
import {
  UploadAllowedTypes,
  UploadArea,
  UploadAreaDropStateDirective,
  UploadAreaIconDirective,
  UploadAreaInvalidStateDirective,
  UploadAreaMainStateDirective,
  UploadContainer,
  UploadFileSelectedEvent,
  UploadTriggerDirective,
} from '@ngstarter-ui/components/upload';
import type { PdfBuilderSignatureAsset } from '../pdf-builder/pdf-builder';

export interface PdfBuilderSignatureDialogData {
  readonly signatures: readonly PdfBuilderSignatureAsset[];
  readonly title?: string;
  readonly includeDraw?: boolean;
  readonly typePlaceholder?: string;
  readonly uploadMainText?: string;
  readonly uploadDropText?: string;
  readonly uploadInvalidText?: string;
  readonly uploadAllowedTypesText?: string;
  readonly savedTabLabel?: string;
  readonly savedListLabel?: string;
  readonly acceptLabel?: string;
}

export type PdfBuilderSignatureDialogResult =
  | { readonly type: 'asset'; readonly signature: PdfBuilderSignatureAsset }
  | { readonly type: 'draw'; readonly dataUrl: string }
  | {
    readonly type: 'type';
    readonly value: string;
    readonly dataUrl: string;
    readonly fontFamily: string;
    readonly color: string;
  }
  | { readonly type: 'file'; readonly file: File };

@Component({
  selector: 'ngs-pdf-builder-signature-dialog',
  imports: [
    Button,
    DialogActions,
    DialogClose,
    DialogContent,
    DialogTitle,
    Icon,
    SignaturePad,
    Tab,
    TabGroup,
    TypedSignaturePad,
    UploadAllowedTypes,
    UploadArea,
    UploadAreaDropStateDirective,
    UploadAreaIconDirective,
    UploadAreaInvalidStateDirective,
    UploadAreaMainStateDirective,
    UploadContainer,
    UploadTriggerDirective,
  ],
  templateUrl: './signature-dialog.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PdfBuilderSignatureDialog {
  protected readonly data = inject<PdfBuilderSignatureDialogData>(DIALOG_DATA);
  protected readonly title = computed(() => this.data.title ?? 'Signature');
  protected readonly includeDraw = computed(() => this.data.includeDraw ?? true);
  protected readonly typePlaceholder = computed(() => this.data.typePlaceholder ?? 'Type initials or signature');
  protected readonly uploadMainText = computed(() => this.data.uploadMainText ?? 'Drag & drop a signature file here');
  protected readonly uploadDropText = computed(() => this.data.uploadDropText ?? 'Drop signature file here.');
  protected readonly uploadInvalidText = computed(() => this.data.uploadInvalidText ?? 'Select an image file.');
  protected readonly uploadAllowedTypesText = computed(() => this.data.uploadAllowedTypesText ?? 'Image files are accepted.');
  protected readonly savedTabLabel = computed(() => this.data.savedTabLabel ?? 'My Signature');
  protected readonly savedListLabel = computed(() => this.data.savedListLabel ?? 'Saved signatures');
  protected readonly acceptLabel = computed(() => this.data.acceptLabel ?? 'Accept and sign');
  protected readonly selectedSignature = signal<PdfBuilderSignatureAsset | null>(null);
  protected readonly drawnSignature = signal('');
  protected readonly typedSignature = signal<TypedSignaturePadValue | null>(null);
  protected readonly selectedFile = signal<File | null>(null);
  protected readonly invalidFile = signal(false);
  protected readonly tabIndex = signal(0);
  protected readonly result = computed<PdfBuilderSignatureDialogResult | undefined>(() => {
    const tab = this.tabIndex() + (this.includeDraw() ? 0 : 1);
    switch (tab) {
      case 0: {
        const dataUrl = this.drawnSignature();
        return dataUrl ? { type: 'draw', dataUrl } : undefined;
      }
      case 1: {
        const typed = this.typedSignature();
        const value = typed?.value.trim();
        if (!typed || !value || value.length < 2) return undefined;
        return { type: 'type', value, dataUrl: typed.dataUrl, fontFamily: typed.fontFamily, color: typed.color };
      }
      case 2: {
        const file = this.selectedFile();
        return file ? { type: 'file', file } : undefined;
      }
      case 3: {
        const signature = this.selectedSignature();
        return signature ? { type: 'asset', signature } : undefined;
      }
      default:
        return undefined;
    }
  });

  protected handleFileSelected(event: UploadFileSelectedEvent): void {
    const file = event.files[0];
    const invalid = !!file && !file.type.startsWith('image/');
    this.invalidFile.set(invalid);
    this.selectedFile.set(invalid ? null : file ?? null);
  }

  protected getSignatureAssetImage(signature: PdfBuilderSignatureAsset): string {
    return signature.dataUrl?.trim() || signature.imageUrl?.trim() || '';
  }
}
