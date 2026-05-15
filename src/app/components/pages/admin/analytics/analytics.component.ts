import { AsyncPipe, CommonModule, DecimalPipe } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  OnInit,
  ViewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import {
  ApexAxisChartSeries,
  ApexChart,
  ApexTitleSubtitle,
  ApexTooltip,
  ApexXAxis,
  ChartComponent,
  NgApexchartsModule,
} from 'ng-apexcharts';
import { SYMBOL } from '../../../../enum/symbol.enum';
import { formatDate } from '../../../../helper/datetime.helper';
import { AnalyticsOverview } from '../../../../models/analytics.model';
import { Studio } from '../../../../models/studio.model';
import { AnalyticsService } from '../../../../services/analytics.service';
import { DeviceService } from '../../../../services/device.service';
import { StudioEmployeeStore } from '../../../../services/studio-employee.store';
import { StudioStore } from '../../../../services/studio.store';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatDatepickerModule } from '@angular/material/datepicker';
import {
  MAT_DATE_LOCALE,
  provideNativeDateAdapter,
} from '@angular/material/core';
import { Router } from '@angular/router';
import { ALL_LANGUAGES } from '../../../../../../transloco.config';

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  title: ApexTitleSubtitle;
};

export enum Range {
  LAST_7_DAY = 'Last7Days',
  LAST_30_DAYS = 'Last30Days',
  LAST_3_MONTHS = 'Last3Months',
  LAST_6_MONTHS = 'Last6Months',
  THIS_YEAR = 'ThisYear',
  LAST_YEAR = 'LastYear',
  CUSTOM = 'Custom',
}

@Component({
  selector: 'app-analytics',
  imports: [
    TranslocoPipe,
    AsyncPipe,
    MatIconModule,
    NgApexchartsModule,
    MatSelectModule,
    FormsModule,
    MatDatepickerModule,
    CommonModule,
    DecimalPipe,
  ],
  providers: [
    provideNativeDateAdapter(),
    { provide: MAT_DATE_LOCALE, useValue: 'de-DE' },
  ],
  templateUrl: './analytics.component.html',
  styleUrl: './analytics.component.scss',
})
export class AnalyticsComponent implements OnInit {
  Range = Range;
  SYMBOL = SYMBOL;
  private readonly analyticsService = inject(AnalyticsService);
  private readonly studioStore = inject(StudioStore);
  private readonly deviceService = inject(DeviceService);
  private readonly transloco = inject(TranslocoService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);
  protected readonly router = inject(Router);
  protected readonly studioEmployeeStore = inject(StudioEmployeeStore);

  @ViewChild('chart') chart!: ChartComponent;
  public chartOptions!: ChartOptions;

  mobile$ = this.deviceService.isMobile$;

  studio!: Studio;
  overview!: AnalyticsOverview;
  from!: Date;
  to!: Date;
  selectedEmployeeIds: string[] = [];
  chartSeries: { name: string; data: number[] }[] = [];
  chartCategories: string[] = [];

  tooltip: ApexTooltip = {
    y: {
      formatter: (val) => `${val}${SYMBOL.EURO}`,
    },
  };

  rangeOptions = Object.values(Range);
  selectedRange: Range = Range.LAST_7_DAY;
  translationsLoaded: boolean = false;

  constructor() {
    effect(() => {
      const as = this.studioStore.getActive();
      if (as) {
        this.studio = as;
      }

      const employees = this.studioEmployeeStore.employees();
      if (employees) this.selectedEmployeeIds = employees.map((e) => e.id);

      if (as && employees) this.init();
    });
  }

  topEmployee = computed(() => {
    const ur = this.studioEmployeeStore.employees();
    if (this.overview?.topEmployee?.employeeId) {
      const e = ur.find((e) => e.id === this.overview.topEmployee.employeeId);
      if (e) {
        return {
          name: e.relationShip?.alias || e.name,
          revenue: this.overview.topEmployee.revenue,
        };
      }
    }
    return { name: '', revenue: `0` };
  });

  get topService() {
    if (this.overview) {
      return {
        name: this.overview?.topService?.['Service.name'],
        revenue: `${this.overview.topService?.['count'] ?? 0}`,
      };
    }
    return {
      name: '',
      revenue: `0`,
    };
  }

  public ngOnInit(): void {
    this.transloco
      .selectTranslation()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.translationsLoaded = true;
      });
  }

  private init() {
    this.initRange();
    this.loadOverview();
  }

  private initRange() {
    switch (this.selectedRange) {
      case Range.LAST_30_DAYS:
        this.to = new Date();
        this.from = new Date(this.to);
        this.from.setDate(this.from.getDate() - 30);
        break;
      case Range.LAST_3_MONTHS:
        this.to = new Date();
        this.from = new Date(this.to);
        this.from.setDate(this.from.getDate() - 90);
        break;
      case Range.LAST_6_MONTHS:
        this.to = new Date();
        this.from = new Date(this.to);
        this.from.setDate(this.from.getDate() - 180);
        break;
      case Range.LAST_YEAR: {
        const now = new Date();
        const year = now.getFullYear();
        const prevYear = year - 1;
        this.to = new Date();
        this.to.setDate(1);
        this.to.setMonth(0);
        this.to.setFullYear(prevYear);

        this.from = new Date();
        this.from.setDate(31);
        this.from.setMonth(11);
        this.from.setFullYear(prevYear);
        break;
      }
      case Range.THIS_YEAR:
        this.to = new Date();
        this.from = new Date(this.to);
        this.from.setDate(1);
        this.from.setMonth(0);
        break;
      case Range.CUSTOM:
        break;
      case Range.LAST_7_DAY:
      default:
        this.to = new Date();
        this.from = new Date(this.to);
        this.from.setDate(this.from.getDate() - 7);
    }
    this.from.setHours(0, 0, 0, 0);
    this.to.setHours(23, 59, 59, 0);
  }

  private async loadOverview() {
    this.overview = await this.analyticsService.loadOverview(
      this.studio.id,
      this.from,
      this.to,
    );
    this.createRevenueSeries();
    this.createChart();
  }

  private createRevenueSeries() {
    const current = new Date(this.from);

    this.chartCategories = [];
    this.chartSeries = [];

    // Total series
    let totalRevenueSerie = [];
    let employeeAxes: any = {};

    const employees = this.studioEmployeeStore.employees();
    for (const e of employees) {
      if (this.selectedEmployeeIds.includes(e.id))
        employeeAxes[e.id] = {
          name: e.relationShip?.alias || e.name,
          data: [],
        };
    }
    const lang = this.transloco.getActiveLang();
    while (current <= this.to) {
      const locale = ALL_LANGUAGES.find((e) => e.key === lang);
      const weekdate = current.toLocaleDateString(locale?.locale ?? 'de-DE', {
        weekday: 'short',
      });
      const xDay = `${weekdate} ${formatDate(current, 'dd.MM.yyyy')}`;
      this.chartCategories.push(xDay);
      const rev = this.overview.revenueSeries.find(
        (e) => e.date === formatDate(current, 'yyyy-MM-dd'),
      );
      totalRevenueSerie.push(rev ? Number.parseInt(rev.revenue) : 0);

      for (const dataPoint of this.overview.revenuePerEmployee) {
        const data = dataPoint.series.find(
          (s) => s.date === formatDate(current, 'yyyy-MM-dd'),
        );
        if (employeeAxes[dataPoint.employeeId])
          employeeAxes[dataPoint.employeeId].data.push(
            data ? Number.parseInt(data.revenue) : 0,
          );
      }

      current.setDate(current.getDate() + 1);
    }
    this.chartSeries.push({
      name: this.transloco.translate(
        'Administration.Analytics.KPI.TotalRevenue',
      ),
      data: [...totalRevenueSerie],
    });

    for (const val of Object.values(employeeAxes)) {
      this.chartSeries.push({
        name: (val as any).name ?? '',
        data: (val as any).data ?? [],
      });
    }
  }

  private createChart() {
    this.chartOptions = {
      series: this.chartSeries,
      chart: {
        height: 350,
        type: 'line',
      },
      title: {
        text: this.transloco.translate(
          'Administration.Analytics.Series.OverviewRevenueChartTitle',
        ),
      },
      xaxis: {
        categories: this.chartCategories,
        tooltip: {},
      },
    };
  }

  protected onRangeChanged() {
    if (this.from && this.to) {
      this.initRange();
      this.loadOverview();
    }
  }

  protected onEmployeeChanged() {
    this.createRevenueSeries();
    this.createChart();
    this.cdr.detectChanges();
  }
}
