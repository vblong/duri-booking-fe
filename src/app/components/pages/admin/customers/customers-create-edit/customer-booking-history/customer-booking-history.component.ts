import { Component, effect, inject, Input, OnInit } from '@angular/core';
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

@Component({
  selector: 'app-customer-booking-history',
  imports: [AppModule],
  templateUrl: './customer-booking-history.component.html',
  styleUrl: './customer-booking-history.component.scss',
})
export class CustomerBookingHistoryComponent implements OnInit {
  SYMBOL = SYMBOL;
  private readonly noti = inject(NotificationService);
  private readonly bookingService = inject(BookingService);
  private readonly studioEmployeeStore = inject(StudioEmployeeStore);
  private readonly deviceService = inject(DeviceService);

  @Input() profile!: CustomerProfile;
  @Input() customerTags: CustomerTag[] = [];
  @Input() allTags: CustomerTag[] = [];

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
  }

  public ngOnInit(): void {
    this.paginable.pageSize = 5;
    this.deviceService.isMobile$.subscribe((isMobile) =>
      this.buildTableHeaders(isMobile),
    );

    this.loadData();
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
}
