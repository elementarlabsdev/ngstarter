import { Component, input, output, signal, ChangeDetectionStrategy } from '@angular/core';
import { Button } from '@ngstarter-ui/components/button';

let incidentId = 0;

@Component({
  selector: 'ngs-incident,[ngs-incident]',
  exportAs: 'ngsIncident',
  imports: [

    Button
  ],
  templateUrl: './incident.html',
  styleUrl: './incident.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  host: {
    'class': 'ngs-incident',
    '[class.dismissed]': 'dismissed()'
  }
})
export class Incident {
  protected readonly dismissed = signal(false);
  readonly closed = output<void>();

  incidentId = input(`incident-${incidentId++}`);

  close() {
    this.dismissed.set(true);
    this.closed.emit();
  }
}
