import {
  ChangeDetectionStrategy,
  Component,
  input,
  computed,
  signal,
  viewChild,
  linkedSignal,
} from '@angular/core';
import { Card, CardHeader, CardTitle, CardContent } from '@ngstarter-ui/components/card';
import { Button } from '@ngstarter-ui/components/button';
import { Icon } from '@ngstarter-ui/components/icon';
import { Input } from '@ngstarter-ui/components/input';
import { FormField, Label } from '@ngstarter-ui/components/form-field';
import { VisualBuilder } from '@ngstarter-ui/components/visual-builder';
import { PdfViewer } from '@ngstarter-ui/components/pdf-viewer';
import { Whiteboard } from '@ngstarter-ui/components/whiteboard';
import { Split, SplitPane } from '@ngstarter-ui/components/split';
import { Skeleton } from '@ngstarter-ui/components/skeleton';
import { BasicPdfSignerExample } from '../../libraries/pdf-signer/_examples/basic-pdf-signer-example/basic-pdf-signer-example';
import { WhiteboardDocument, WhiteboardTool } from '@ngstarter-ui/components/whiteboard';
@Component({
  selector: 'app-aero-builders',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    Card,
    CardHeader,
    CardTitle,
    CardContent,
    Button,
    Icon,
    Input,
    FormField,
    Label,
    VisualBuilder,
    PdfViewer,
    Whiteboard,
    Split,
    SplitPane,
    Skeleton,
    BasicPdfSignerExample,
  ],
  templateUrl: './aero-builders.html',
  styleUrl: './aero-builders.scss',
})
export class AeroBuilders {
  readonly scheme = input.required<string>();
  readonly agreement = computed(() => '/assets/aero/agreement-' + this.scheme() + '.pdf');
  readonly viewer = viewChild(PdfViewer);
  readonly tool = signal<WhiteboardTool>('select');
  readonly tools = [
    ['select', 'aero:mouse-pointer-2'],
    ['hand', 'aero:hand'],
    ['pencil', 'aero:pencil'],
    ['rectangle', 'aero:shapes'],
    ['text', 'aero:type'],
    ['eraser', 'aero:eraser'],
  ] as const;
  readonly preview = signal(false);
  readonly sent = signal(false);
  readonly signing = signal(false);
  readonly fields = [
    { label: 'Full name', placeholder: 'Your name', type: 'text' },
    { label: 'Email address', placeholder: 'you@company.co', type: 'email' },
  ];
  readonly index = signal(1);
  readonly board = linkedSignal<WhiteboardDocument>(() => {
    const dark = this.scheme() === 'dark';
    const fills = dark ? ['#392e5d', '#233b66', '#473520'] : ['#f0e9ff', '#e3edff', '#fff1d3'];
    const inks = dark ? ['#cab0ff', '#86aeff', '#ffd186'] : ['#673ac0', '#1247cf', '#91520a'];
    return {
      version: 1,
      elements: ['Research', 'Prototype', 'Test'].flatMap((label, i) => {
        const style = {
          x: 2 + i * 216,
          y: 42,
          width: 169,
          height: 105,
          strokeWidth: 2,
          opacity: 1,
          lineStyle: 'solid' as const,
          fontSize: 17,
        };
        return [
          {
            ...style,
            id: 'box-' + i,
            type: 'rectangle' as const,
            cornerRadius: 16,
            stroke: 'transparent',
            fill: fills[i],
          },
          {
            ...style,
            id: 'label-' + i,
            type: 'text' as const,
            x: 2 + i * 216,
            textAlign: 'center' as const,
            fontFamily: 'Manrope',
            fontWeight: 700,
            y: 81,
            text: label,
            fill: 'transparent',
            stroke: inks[i],
          },
          ...(i === 2
            ? []
            : [
                {
                  ...style,
                  id: 'arrow-' + i,
                  type: 'arrow' as const,
                  x: i * 216 + 183,
                  y: 95,
                  width: 23,
                  height: 0,
                  points: [0, 0, 23, 0],
                  strokeWidth: 1.5,
                  fill: 'transparent',
                  stroke: dark ? '#a6b6d2' : '#596b88',
                },
              ]),
        ];
      }),
    };
  });
}
