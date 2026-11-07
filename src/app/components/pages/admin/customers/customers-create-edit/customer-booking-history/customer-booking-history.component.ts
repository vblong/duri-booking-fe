import {
  Component,
  DestroyRef,
  effect,
  inject,
  Input,
  OnInit,
} from '@angular/core';
import { Studio } from '../../../../../../models/studio.model';
import { AppModule } from '../../../../../../app.module';
import {
  CustomerProfile,
  CustomerTag,
} from '../../../../../../models/customer.model';
import { NotificationService } from '../../../../../../services/notification.service';
import { BookingService } from '../../../../../../services/booking.service';
import { Paginable } from '../../../../../../models/Pagination.model';
import { Booking } from '../../../../../../models/booking.model';
import { StudioEmployeeStore } from '../../../../../../services/studio-employee.store';
import { UserRelationship } from '../../../../../../services/studio-employee.service';
import { TableColumn } from '../../../../../../models/tableColumn.model';
import { SYMBOL } from '../../../../../../enum/symbol.enum';
import { DeviceService } from '../../../../../../services/device.service';
import { MatDialog } from '@angular/material/dialog';
import { BookingEditComponent } from '../../../booking/booking-edit/booking-edit.component';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { StudioStore } from '../../../../../../services/studio.store';
import { TranslocoPipe } from '@jsverse/transloco';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-customer-booking-history',
  imports: [TranslocoPipe, DatePipe, MatIconModule, MatButtonModule],
  templateUrl: './customer-booking-history.component.html',
  styleUrl: './customer-booking-history.component.scss',
})
export class CustomerBookingHistoryComponent implements OnInit {
  SYMBOL = SYMBOL;
  private readonly noti = inject(NotificationService);
  private readonly bookingService = inject(BookingService);
  private readonly studioEmployeeStore = inject(StudioEmployeeStore);
  private readonly deviceService = inject(DeviceService);
  private readonly matDialog = inject(MatDialog);
  private readonly destroyRef = inject(DestroyRef);
  private readonly studioStore = inject(StudioStore)

  @Input() profile!: CustomerProfile;
  @Input() customerTags: CustomerTag[] = [];
  @Input() allTags: CustomerTag[] = [];

  studio!: Studio;
  mobile: boolean = false;
  employees: UserRelationship[] = [];
  bookings: Booking[] = [];
  paginable: Paginable = new Paginable();
  displayedColumns: TableColumn[] = [];

  get canLoadMore() {
    return this.paginable.pageIndex < this.paginable.totalPages;
  }

  constructor() {
    effect(() => {
      this.employees = this.studioEmployeeStore.employees() ?? [];
    });

    effect(() => {
      const as = this.studioStore.getActive();
      if (as) {
        this.studio = as;
        this.loadData();
      }
    });
  }

  public ngOnInit(): void {
    this.paginable.pageSize = 5;
    this.deviceService.isMobile$.subscribe((isMobile) =>
      this.buildTableHeaders(isMobile),
    );
  }

  private buildTableHeaders(isMobile: boolean) {
    this.displayedColumns = [
      {
        columnLabel: 'Administration.Team.Services.Title',
        property: 'service-overview',
        span: isMobile ? 6 : 5,
      },
      {
        columnLabel: 'Common.Price',
        property: 'price',
        span: isMobile ? 0 : 2,
      },
      { columnLabel: 'Common.Date', property: 'date', span: isMobile ? 6 : 5 },
    ];
  }

  private async loadData() {
    try {
      const response: { data: Booking[]; meta: any } =
        await this.bookingService.getByCustomerId(
          this.studio.id,
          this.profile.customerId,
          this.paginable.pageIndex,
          this.paginable.pageSize,
          true,
        );
      const sorted = response.data.slice();
      sorted.sort((a, b) =>
        new Date(a.bookingTime) > new Date(b.bookingTime) ? -1 : 1,
      );
      this.bookings = [...this.bookings, ...sorted];
      this.paginable.totalItems = response.meta?.totalItems ?? 10;
      this.paginable.totalPages = response?.meta?.totalPages ?? 1;
    } catch (err: any) {
      this.noti.showHttpErrorResponse(err);
    }
  }

  protected async onLoadMore() {
    this.paginable.pageIndex += 1;
    this.loadData();
  }

  protected onOpenBooking(bookingId: string) {
    const dialog = this.matDialog.open(BookingEditComponent, {
      data: {
        bookingId: bookingId,
        editMode: true,
      },
      width: '80%',
      height: '80%',
    });
    dialog.componentInstance.dirty$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((dirty: boolean) => {
        if (dirty) this.reloadData();
      });
  }

  private reloadData() {
    this.paginable = new Paginable();
    this.loadData();
  }
}
