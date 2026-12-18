import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  Cell, CellDef, ColumnDef, FooterCell, FooterCellDef, FooterRow, FooterRowDef,
  HeaderCell, HeaderCellDef, HeaderRow, HeaderRowDef, NativeTable, NoDataRow, Row, RowDef, Table,
} from '../../public-api';

@Component({
  selector: 'test-table-sections',
  imports: [
    Cell, CellDef, ColumnDef, FooterCell, FooterCellDef, FooterRow, FooterRowDef,
    HeaderCell, HeaderCellDef, HeaderRow, HeaderRowDef, NoDataRow, Row, RowDef, Table,
  ],
  template: `
    <table ngs-table [dataSource]="rows()" [hideHeader]="hideHeader()"
           [hideBody]="hideBody()" [hideFooter]="hideFooter()">
      <ng-container ngsColumnDef="name">
        <th ngs-header-cell *ngsHeaderCellDef>Client</th>
        <td ngs-cell *ngsCellDef="let row">{{ row.name }}</td>
        <td ngs-footer-cell *ngsFooterCellDef>Total</td>
      </ng-container>
      <tr ngs-header-row *ngsHeaderRowDef="columns"></tr>
      <tr ngs-row *ngsRowDef="let row; columns: columns"></tr>
      <tr ngs-footer-row *ngsFooterRowDef="columns"></tr>
      <tr *ngsNoDataRow><td>No records</td></tr>
    </table>
  `,
})
class TableSectionsHost {
  readonly columns = ['name'];
  readonly rows = signal<{ name: string }[]>([]);
  readonly hideHeader = signal(false);
  readonly hideBody = signal(false);
  readonly hideFooter = signal(false);
}

describe('Table sections', () => {
  it('keeps a single gap between a native header and footer without a body', () => {
    TestBed.overrideComponent(TableSectionsHost, {
      set: {
        imports: [NativeTable],
        template: `
          <table ngs-native-table>
            <thead><tr><th>Client</th></tr></thead>
            <tfoot><tr><td>Total</td></tr></tfoot>
          </table>
        `,
      },
    });
    const fixture = TestBed.createComponent(TableSectionsHost);
    fixture.detectChanges();
    const table = fixture.nativeElement.querySelector('table') as HTMLTableElement;
    table.style.setProperty('--ngs-table-section-gap', '8px');
    const header = table.tHead!.rows[0].getBoundingClientRect();
    const footer = table.tFoot!.rows[0].getBoundingClientRect();
    expect(footer.top - header.bottom).toBeCloseTo(8);
  });

  it('keeps gaps only between visible sections when data or visibility changes', async () => {
    const fixture = TestBed.createComponent(TableSectionsHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const table = fixture.nativeElement.querySelector('table') as HTMLTableElement;
    const host = fixture.componentInstance;
    table.style.setProperty('--ngs-table-section-gap', '8px');
    for (const rows of [[], [{ name: 'Forma' }]]) {
      host.rows.set(rows);
      for (const header of [true, false]) {
        for (const body of [true, false]) {
          for (const footer of [true, false]) {
            host.hideHeader.set(!header);
            host.hideBody.set(!body);
            host.hideFooter.set(!footer);
            await fixture.whenStable();
            expect(table.tHead!.classList.contains('hidden')).toBe(!header);
            expect(table.tBodies[0].classList.contains('hidden')).toBe(!body);
            expect(table.tFoot!.classList.contains('hidden')).toBe(!footer);
            expect(table.tBodies[0].textContent).toContain(rows.length ? 'Forma' : 'No records');
            if (header) {
              expect(getComputedStyle(table.tHead!, '::after').height === '8px').toBe(body);
            }
            if (footer) {
              expect(getComputedStyle(table.tFoot!, '::before').height === '8px').toBe(header || body);
            }
          }
        }
      }
    }
  });
});
