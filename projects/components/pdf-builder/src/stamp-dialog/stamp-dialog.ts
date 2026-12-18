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
import type { PdfBuilderStampAsset } from '../pdf-builder/pdf-builder';

export interface PdfBuilderStampDialogData {
  readonly stamps: readonly PdfBuilderStampAsset[];
}

export type PdfBuilderStampDialogResult =
  | { readonly type: 'asset'; readonly stamp: PdfBuilderStampAsset }
  | { readonly type: 'file'; readonly file: File };

@Component({
  selector: 'ngs-pdf-builder-stamp-dialog',
  imports: [
    Button,
    DialogActions,
    DialogClose,
    DialogContent,
    DialogTitle,
    Icon,
    Tab,
    TabGroup,
    UploadAllowedTypes,
    UploadArea,
    UploadAreaDropStateDirective,
    UploadAreaIconDirective,
    UploadAreaInvalidStateDirective,
    UploadAreaMainStateDirective,
    UploadContainer,
    UploadTriggerDirective,
  ],
  templateUrl: './stamp-dialog.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PdfBuilderStampDialog {
  protected readonly data = inject<PdfBuilderStampDialogData>(DIALOG_DATA);
  protected readonly selectedStamp = signal<PdfBuilderStampAsset | null>(null);
  protected readonly selectedFile = signal<File | null>(null);
  protected readonly invalidFile = signal(false);
  protected readonly savedStamps = computed(() =>
    this.data.stamps.filter(stamp => !!this.getStampAssetImage(stamp)),
  );
  protected readonly tabIndex = signal(0);
  protected readonly result = computed<PdfBuilderStampDialogResult | undefined>(() => {
    if (this.tabIndex() === 0) {
      const file = this.selectedFile();
      return file ? { type: 'file', file } : undefined;
    }
    const stamp = this.selectedStamp();
    return stamp ? { type: 'asset', stamp } : undefined;
  });

  protected handleFileSelected(event: UploadFileSelectedEvent): void {
    const file = event.files[0];
    const invalid = !!file && !file.type.startsWith('image/');
    this.invalidFile.set(invalid);
    this.selectedFile.set(invalid ? null : file ?? null);
  }

  protected getStampAssetImage(stamp: PdfBuilderStampAsset): string {
    return stamp.dataUrl?.trim() || stamp.imageUrl?.trim() || '';
  }
}
