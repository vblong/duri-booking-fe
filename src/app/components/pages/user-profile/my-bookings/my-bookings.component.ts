import { Component, inject, OnInit } from '@angular/core';
import { BookingService } from '../../../../services/booking.service';
import { Booking } from '../../../../models/booking.model';
import { NotificationService } from '../../../../services/notification.service';
import { SYMBOL } from '../../../../enum/symbol.enum';
import { formatDate } from '../../../../helper/datetime.helper';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TranslocoPipe } from '@jsverse/transloco';
import { Router } from '@angular/router';

@Component({
  selector: 'app-my-bookings',
  imports: [MatIconModule, MatButtonModule, TranslocoPipe],
  templateUrl: './my-bookings.component.html',
  styleUrl: './my-bookings.component.scss',
})
export class MyBookingsComponent implements OnInit {
  SYMBOL = SYMBOL;
  private readonly bookingService = inject(BookingService);
  private readonly noti = inject(NotificationService);
  private readonly router = inject(Router);
  bookings: Booking[] = [];
  canLoadMore = true;
  pageIndex = 1;
  pageSize = 10;
  sortBy = 'createdAt';
  sortOrder = 'desc';

  get nextBookings(): Booking[] {
    const today = new Date();
    return this.bookings.filter((e) => new Date(e.bookingTime) > today);
  }

  get pastBookings(): Booking[] {
    const today = new Date();
    return this.bookings.filter((e) => new Date(e.bookingTime) <= today);
  }

  public ngOnInit(): void {
    this.loadData();
  }

  private async loadData() {
    try {
      const results = await this.bookingService.getMyBookings(
        this.pageIndex,
        this.pageSize,
        this.sortBy,
        this.sortOrder,
      );
      this.canLoadMore = results.length >= this.pageSize;
      this.bookings = [...this.bookings, ...results];
    } catch (err) {
      this.noti.showHttpErrorResponse(err);
    }
  }

  public formatDateTime(input: string | Date): string {
    if (!input) return '';
    return `${formatDate(new Date(input), 'dd.MM.yyyy, HH:mm')}`;
  }

  public onLoadMore() {
    this.pageIndex += 1;
    this.loadData();
  }

  public onOpenBooking(bookingId: string) {
    this.router.navigate([`/confirm/${bookingId}`]);
  }
}
