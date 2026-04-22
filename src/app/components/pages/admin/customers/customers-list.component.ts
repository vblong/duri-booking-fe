import { Component, DestroyRef, effect, inject, OnInit } from '@angular/core';
import { AppModule } from '../../../../app.module';
import { CustomerService } from '../../../../services/customer.service';
import {
  Customer,
  CustomerTag,
  CustomerTagType,
} from '../../../../models/customer.model';
import { StudioStore } from '../../../../services/studio.store';
import { Studio } from '../../../../models/studio.model';
import { Paginable } from '../../../../models/Pagination.model';
import { TableColumn } from '../../../../models/tableColumn.model';
import { CustomerTagService } from '../../../../services/customer-tag.service';
import { DeviceService } from '../../../../services/device.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslocoService } from '@jsverse/transloco';
import { MatDialog } from '@angular/material/dialog';
import { CustomersCreateEditComponent } from './customers-create-edit/customers-create-edit.component';
import { SYMBOL } from '../../../../enum/symbol.enum';

@Component({
  selector: 'app-customers-list',
  imports: [AppModule],
  templateUrl: './customers-list.component.html',
  styleUrl: './customers-list.component.scss',
})
export class CustomersListComponent implements OnInit {
  SYMBOL = SYMBOL;
  private readonly customerService = inject(CustomerService);
  private readonly studioStore = inject(StudioStore);
  private readonly customerTagService = inject(CustomerTagService);
  private readonly deviceService = inject(DeviceService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly transloco = inject(TranslocoService);
  private readonly matDialog = inject(MatDialog);

  mobile$ = this.deviceService.isMobile$;

  studio!: Studio;
  customers: Customer[] = [];
  customerTags: CustomerTag[] = [];
  paginable: Paginable = new Paginable();
  displayedColumns: TableColumn[] = [];

  constructor() {
    effect(() => {
      const as = this.studioStore.getActive();
      if (as) {
        this.studio = as;
        this.loadData();
      }
    });
  }

  public ngOnInit(): void {
    this.mobile$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((isMobile: boolean) => this.buildTableHeaders(isMobile));
  }

  private async buildTableHeaders(isMobile: boolean) {
    this.displayedColumns = [
      { columnLabel: 'Common.Name', property: 'name', span: 4 },
      {
        columnLabel: 'Common.PhoneNumber',
        property: 'phone',
        span: isMobile ? 0 : 2,
      },
      {
        columnLabel: 'Administration.Customer.Tags.NavLabel',
        property: 'tags',
        span: isMobile ? 4 : 2,
      },
      {
        columnLabel: 'Administration.Customer.NumBooking',
        property: 'totalVisits',
        span: isMobile ? 2 : 1,
      },
      {
        columnLabel: 'Administration.Customer.LastVisitAt',
        property: 'lastVisitAt',
        span: isMobile ? 0 : 2,
      },
    ];
  }

  private async loadData() {
    this.customers = await this.customerService.getByStudioId(
      this.studio.id,
      this.paginable,
    );

    this.customerTags = await this.customerTagService.getFromByStudio(
      this.studio.id,
    );
  }

  protected getTagName(tagId: number) {
    const tag = this.customerTags.find((t) => t.id === tagId);
    const tagName = tag?.name ?? '';
    if (!tagName?.length) return '';
    if (tag?.type === CustomerTagType.CUSTOM) return tagName;
    return this.transloco.translate(
      `Administration.Customer.Tags.${tagName}.Label`,
    );
  }

  protected getTagTooltip(tagId: number) {
    const tag = this.customerTags.find((ct) => ct.id === tagId);
    if (tag?.type === 'system') {
      return this.transloco.translate(
        `Administration.Customer.Tags.${tag.name}.Description`,
      );
    }
    return '';
  }

  protected onEdit(customerId: number) {
    const d = this.matDialog.open(CustomersCreateEditComponent, {
      data: {
        customer: this.customers.find((c) => c.id === customerId),
        storeTags: this.customerTags,
      },
      width: '80vw',
    });
    d.afterClosed().subscribe(() => this.loadData());
  }

  protected isBirthdayToday(customerId: number) {
    const cus = this.customers.find((c) => c.id === customerId);
    if (!cus) return false;
    if (!cus.birthday) return false;
    const now = new Date();
    const birthday = new Date(cus.birthday);
    return (
      now.getDate() === birthday.getDate() &&
      now.getMonth() === birthday.getMonth()
    );
  }
}
