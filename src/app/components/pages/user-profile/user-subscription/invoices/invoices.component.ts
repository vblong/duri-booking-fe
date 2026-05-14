import { Component, inject, OnInit } from '@angular/core';
import { SubscriptionUserInvoiceService } from '../../../../../services/subscription-user-invoice.service';
import { SubscriptionUserInvoice } from '../../../../../models/subscription-user-invoice.model';
import { TableColumn } from '../../../../../models/tableColumn.model';
import { TranslocoPipe } from '@jsverse/transloco';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { NotificationService } from '../../../../../services/notification.service';

@Component({
  selector: 'app-invoices',
  imports: [TranslocoPipe, DatePipe, MatButtonModule, MatIconModule],
  templateUrl: './invoices.component.html',
  styleUrl: './invoices.component.scss',
})
export class InvoicesComponent implements OnInit {
  private readonly suInvoiceService = inject(SubscriptionUserInvoiceService);
  private readonly noti = inject(NotificationService);

  invoices: SubscriptionUserInvoice[] = [];
  pageIndex: number = 1;
  pageSize: number = 10;
  canLoadMore: boolean = true;

  displayedColumns: TableColumn[] = [
    { columnLabel: 'User.Invoice.CreatedAt', property: 'period_end', span: 6 },
    { columnLabel: 'User.Invoice.Id', property: 'id', span: 3 },
    { columnLabel: 'Common.View', property: 'view', span: 1 },
    { columnLabel: 'Common.Download', property: 'download', span: 1 },
  ];
  public ngOnInit(): void {
    this.loadData();
  }

  private async loadData() {
    try {
      const newInvoices = await this.suInvoiceService.getMyInvoices(
        this.pageIndex,
        this.pageSize,
      );

      this.invoices = [...this.invoices, ...newInvoices];

      this.canLoadMore = newInvoices.length === this.pageSize;
    } catch (err: any) {
      this.noti.showHttpErrorResponse(err);
    }
  }

  protected onOpenLink(url: string) {
    window.open(url);
  }

  protected onLoadMore() {
    this.pageIndex += 1;
    this.loadData();
  }
}
