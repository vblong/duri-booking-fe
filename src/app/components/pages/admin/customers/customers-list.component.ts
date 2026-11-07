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
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { MatDialog } from '@angular/material/dialog';
import { CustomersCreateEditComponent } from './customers-create-edit/customers-create-edit.component';
import { SYMBOL } from '../../../../enum/symbol.enum';
import {
  MatPaginatorIntl,
  MatPaginatorModule,
} from '@angular/material/paginator';
import { PaginatorI18n } from '../../../../services/paginator-i18n';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { StudioEmployeeStore } from '../../../../services/studio-employee.store';
import { UserRelationship } from '../../../../services/studio-employee.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import {
  AsyncPipe,
  CommonModule,
  DatePipe,
  DecimalPipe,
} from '@angular/common';
import { MatOptionModule } from '@angular/material/core';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { HasPermissionDirective } from '../../../../directives/has-permission.directive';
import { StudioPermission } from '../../../../guards/studio-role-permission.list';
import { StudioRolePermissionService } from '../../../../services/studio-role-permission.service';
@Component({
  selector: 'app-customers-list',
  imports: [
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    TranslocoPipe,
    FormsModule,
    ReactiveFormsModule,
    MatIconModule,
    MatExpansionModule,
    AsyncPipe,
    MatOptionModule,
    MatChipsModule,
    MatTooltipModule,
    DecimalPipe,
    DatePipe,
    MatInputModule,
    CommonModule,
    MatCheckboxModule,
    MatSelectModule,
    MatButtonModule,
    HasPermissionDirective,
  ],
  templateUrl: './customers-list.component.html',
  styleUrl: './customers-list.component.scss',
  providers: [{ provide: MatPaginatorIntl, useClass: PaginatorI18n }],
})
export class CustomersListComponent implements OnInit {
  StudioPermission = StudioPermission;
  SYMBOL = SYMBOL;
  private readonly customerService = inject(CustomerService);
  private readonly studioEmployeeStore = inject(StudioEmployeeStore);
  private readonly studioStore = inject(StudioStore);
  private readonly customerTagService = inject(CustomerTagService);
  private readonly deviceService = inject(DeviceService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly transloco = inject(TranslocoService);
  private readonly matDialog = inject(MatDialog);
  private readonly studioRolePermissionService = inject(
    StudioRolePermissionService,
  );

  mobile$ = this.deviceService.isMobile$;

  studio!: Studio;
  customers: Customer[] = [];
  customerTags: CustomerTag[] = [];
  paginable: Paginable = new Paginable();
  displayedColumns: TableColumn[] = [];
  searchTerm = new FormControl('');
  openedFilter: boolean = false;
  filtersForm!: FormGroup;
  employees: UserRelationship[] = [];

  constructor() {
    effect(() => {
      const as = this.studioStore.getActive();
      if (as) {
        this.studio = as;
        this.loadData();
      }
    });

    effect(() => {
      this.employees = this.studioEmployeeStore.employees() ?? [];
    });
  }

  public ngOnInit(): void {
    this.mobile$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((isMobile: boolean) => this.buildTableHeaders(isMobile));

    this.searchTerm?.valueChanges
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        debounceTime(300),
        distinctUntilChanged(),
      )
      .subscribe((value) => {
        this.paginable.searchTerm = value ?? '';
        this.loadData();
      });

    this.createForm();
  }

  private createForm() {
    this.filtersForm = new FormGroup({
      tagIds: new FormControl(null),
      favEmployeeIds: new FormControl(null),
    });
  }

  private async buildTableHeaders(isMobile: boolean) {
    const canViewTag = await this.studioRolePermissionService.hasPermission(
      StudioPermission.CUSTOMER_TAG_READ,
    );
    const canViewCustomerHistory = await this.studioRolePermissionService.hasPermission(
      StudioPermission.CUSTOMER_HISTORY_READ,
    );
    const canViewCustomerContactInfo = await this.studioRolePermissionService.hasPermission(
      StudioPermission.CUSTOMER_CONTACT_READ,
    );
    this.displayedColumns = [
      { columnLabel: 'Common.Name', property: 'name', span: 4 },
      {
        columnLabel: canViewCustomerContactInfo ? 'Common.PhoneNumber' : '',
        property: canViewCustomerContactInfo ? 'phone' : '',
        span: isMobile ? 0 : 2,
      },
      {
        columnLabel: canViewTag ? 'Administration.Customer.Tags.NavLabel' : '',
        property: canViewTag ? 'tags' : '',
        span: isMobile ? 4 : 2,
      },
      {
        columnLabel: canViewCustomerHistory ? 'Administration.Customer.NumBooking' : '',
        property: canViewCustomerHistory ? 'totalVisits' : '',
        span: isMobile ? 2 : 1,
      },
      {
        columnLabel:  canViewCustomerHistory ? 'Administration.Customer.LastVisitAt' : '',
        property: canViewCustomerHistory ? 'lastVisitAt' : '',
        span: isMobile ? 0 : 2,
      },
    ];


  }

  private async loadData() {
    const { data, meta } = await this.customerService.getByStudioId(
      this.studio.id,
      this.paginable,
      {
        tagIds: this.filtersForm.get('tagIds')?.value,
        favEmployeeIds: this.filtersForm.get('favEmployeeIds')?.value,
      },
    );

    this.customers = data;
    this.paginable.totalItems = meta.totalItems;
    this.paginable.totalPages = meta.totalPages;
    this.paginable.pageIndex = meta.pageIndex;
    this.paginable.pageSize = meta.pageSize;

    const canViewTag = await this.studioRolePermissionService.hasPermission(
      StudioPermission.CUSTOMER_TAG_READ,
    );
    if (canViewTag)
      this.customerTags = await this.customerTagService.getFromByStudio(
        this.studio.id,
      );
    const sorted = this.customerTags.slice();
    sorted.sort((a, b) => (a.type === CustomerTagType.SYSTEM ? -1 : 1));
    this.customerTags = sorted;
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
      width: '90vw',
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

  protected handlePageEvent(event: any) {
    this.paginable.pageSize = event.pageSize;
    this.paginable.pageIndex = event.pageIndex + 1;
    this.loadData();
  }

  protected async onApplyFilters() {
    this.loadData();
  }

  protected onNewCustomer() {
    const d = this.matDialog.open(CustomersCreateEditComponent, {
      data: {
        storeTags: this.customerTags,
      },
      width: '90vw',
    });
    d.afterClosed().subscribe(() => this.loadData());
  }
}
