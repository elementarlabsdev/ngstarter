export type UploadFileState = 'ready' | 'uploading' | 'paused' | 'error' | 'rejected' | 'uploaded' | string;
export interface UploadFileSelectedEvent {
  event: any;
  multiple: boolean;
  fileList: FileList | null;
  files: File[];
}

export type UploadAreaState = 'idle' | 'rejected' | 'too-large' | 'uploading';

export type UploadFileAction = 'upload' | 'pause' | 'resume' | 'retry' | 'remove';

export type FilesGridView = 'gallery' | 'compact' | 'focus';
