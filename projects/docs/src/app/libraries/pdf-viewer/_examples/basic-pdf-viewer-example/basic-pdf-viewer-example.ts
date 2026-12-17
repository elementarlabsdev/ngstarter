import { Component, signal, ChangeDetectionStrategy } from '@angular/core';
import { Button } from '@ngstarter-ui/components/button';
import {
  PdfViewer,
  PdfViewerAnnotationDef,
  type PdfViewerAnnotationDataSource,
  type PdfViewerAnnotationView,
} from '@ngstarter-ui/components/pdf-viewer';

@Component({
  selector: 'app-basic-pdf-viewer-example',
  imports: [
    Button,
    PdfViewer,
    PdfViewerAnnotationDef,
  ],
  templateUrl: './basic-pdf-viewer-example.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './basic-pdf-viewer-example.scss'
})
export class BasicPdfViewerExample {
  readonly src = signal<string | Blob>('/assets/pdf-viewer/sample.pdf');
  readonly documentName = signal('Sample.pdf');
  readonly wasmUrl = '/assets/embedpdf/pdfium.wasm';
  private readonly clientAnnotations: PdfViewerAnnotationView[] = [
    {
      id: 'rendering-note',
      type: 'risk',
      label: 'Comment',
      author: 'Alex M.',
      time: '10:42 AM',
      avatarLabel: 'AM',
      text: 'Check that the first page fits the available width on mobile.',
      pageNumber: 1,
    },
    {
      id: 'toolbar-review',
      type: 'highlight',
      label: 'Highlight',
      author: 'Jane Doe',
      time: '11:15 AM',
      avatarLabel: 'JD',
      text: 'Use the toolbar to zoom, navigate, or switch the page layout.',
      pageNumber: 1,
    },
    {
      id: 'page-approval',
      type: 'approval',
      label: 'Approval',
      author: 'Jon K.',
      time: '12:16 PM',
      avatarLabel: 'JK',
      text: 'The second page renders correctly in single-page mode.',
      pageNumber: 2,
    },
    {
      id: 'document-source',
      type: 'comment',
      label: 'Comment',
      author: 'Priya S.',
      time: '1:32 PM',
      avatarLabel: 'PS',
      text: 'Include a URL example alongside Blob and ArrayBuffer.',
      pageNumber: 2,
    },
  ];
  readonly annotationsDataSource: PdfViewerAnnotationDataSource = {
    getAnnotations: ({ successCallback }) => {
      setTimeout(() => successCallback(this.clientAnnotations), 250);
    }
  };
}
