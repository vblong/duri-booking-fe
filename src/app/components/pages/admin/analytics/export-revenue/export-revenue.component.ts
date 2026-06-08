import { CommonModule } from '@angular/common';
import { Component, DestroyRef, effect, inject, OnInit } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DATE_LOCALE,
  provideNativeDateAdapter,
} from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { AnalyticsService } from '../../../../../services/analytics.service';
import { StudioStore } from '../../../../../services/studio.store';
import { Studio } from '../../../../../models/studio.model';
import { blob } from 'stream/consumers';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-export-revenue',
  imports: [
    TranslocoPipe,
    MatButtonModule,
    MatIconModule,
    ReactiveFormsModule,
    FormsModule,
    MatFormFieldModule,
    CommonModule,
    MatDatepickerModule,
  ],
  providers: [
    provideNativeDateAdapter(),
    { provide: MAT_DATE_LOCALE, useValue: 'de-DE' },
  ],
  templateUrl: './export-revenue.component.html',
  styleUrl: './export-revenue.component.scss',
})
export class ExportRevenueComponent implements OnInit {
  private readonly analyticsService = inject(AnalyticsService);
  private readonly studioStore = inject(StudioStore);
  private readonly transloco = inject(TranslocoService);
  private readonly destroyRef = inject(DestroyRef);

  studio!: Studio;
  range!: FormGroup;

  constructor() {
    effect(() => {
      const as = this.studioStore.getActive();
      if (as) this.studio = as;
    });
  }
  public ngOnInit(): void {
    const today = new Date();

    const from = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const to = new Date(today.getFullYear(), today.getMonth(), 0);
    to.setHours(23, 59, 59);
    this.range = new FormGroup({
      start: new FormControl<Date | null>(from),
      end: new FormControl<Date | null>(to),
    });
  }

  protected onDownload(type: 'csv' | 'pdf') {
    this.analyticsService
      .download(
        this.studio.id,
        this.range.get('start')?.value,
        this.range.get('end')?.value,
        type,
        this.transloco.activeLang(),
      )
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((blob: Blob) => {
        const url = globalThis.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${this.transloco.translate('Administration.Analytics.Report.Title')}.${type}`;
        document.body.appendChild(a);
        a.click();

        a.remove();
        globalThis.URL.revokeObjectURL(url);
      });
  }
}
