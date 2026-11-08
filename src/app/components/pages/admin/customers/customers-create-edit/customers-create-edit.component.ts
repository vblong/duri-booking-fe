import { AsyncPipe } from '@angular/common';
import { Component, effect, inject, OnInit } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DATE_LOCALE,
  MatOptionModule,
  provideNativeDateAdapter,
} from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { Subject } from 'rxjs';
import { HasPermissionDirective } from '../../../../../directives/has-permission.directive';
import { StudioPermission } from '../../../../../guards/studio-role-permission.list';
import {
  Customer,
  CustomerProfile,
  CustomerTag,
  CustomerTagMap,
} from '../../../../../models/customer.model';
import { Studio } from '../../../../../models/studio.model';
import { CustomerService } from '../../../../../services/customer.service';
import { DeviceService } from '../../../../../services/device.service';
import { NotificationService } from '../../../../../services/notification.service';
import { StudioRolePermissionService } from '../../../../../services/studio-role-permission.service';
import { StudioStore } from '../../../../../services/studio.store';
import { ConfirmationDialogComponent } from '../../../../ui/dialogs/confirmation/confirmation-dialog.component';
import { CustomerBookingHistoryComponent } from './customer-booking-history/customer-booking-history.component';
import { CustomerProfileDetailsComponent } from './customer-profile-details/customer-profile-details.component';

@Component({
  selector: 'app-customers-create-edit',
  providers: [
    provideNativeDateAdapter(),
    { provide: MAT_DATE_LOCALE, useValue: 'de-DE' },
  ],
  imports: [
    TranslocoPipe,
    MatDialogModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    AsyncPipe,
    MatSelectModule,
    MatOptionModule,
    MatDatepickerModule,
    MatIconModule,
    MatButtonModule,
    MatTabsModule,
    MatInputModule,
    CustomerProfileDetailsComponent,
    CustomerBookingHistoryComponent,
    HasPermissionDirective,
  ],
  templateUrl: './customers-create-edit.component.html',
  styleUrl: './customers-create-edit.component.scss',
})
export class CustomersCreateEditComponent implements OnInit {
  StudioPermission = StudioPermission;
  protected readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly customerService = inject(CustomerService);
  private readonly noti = inject(NotificationService);
  private readonly deviceService = inject(DeviceService);
  private readonly matDialog = inject(MatDialog);
  private readonly studioStore = inject(StudioStore);
  private readonly transloco = inject(TranslocoService);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly studioRolePermissionService = inject(
    StudioRolePermissionService,
  );

  mobile$ = this.deviceService.isMobile$;
  studio!: Studio;
  form!: FormGroup;
  contactForm!: FormGroup;
  editMode: boolean = false;
  customer!: Customer;
  customerProfile!: CustomerProfile;
  customerTags!: CustomerTag[];

  customerUpdated$ = new Subject<Customer>();
  canSave = false;

  get isBirthdayTodate() {
    if (!this.customer?.birthday) return false;
    const now = new Date();
    const birthday = new Date(this.customer.birthday);
    return (
      now.getDate() === birthday.getDate() &&
      now.getMonth() === birthday.getMonth()
    );
  }

  constructor() {
    effect(() => {
      const studio = this.studioStore.getActive();
      if (studio) this.studio = studio;
    });
  }

  public ngOnInit(): void {
    this.createForm();
    if (this.dialogData?.customer) {
      this.customer = this.dialogData?.customer;
      this.customerProfile = this.dialogData?.customer?.profile;
      this.editMode = true;
      this.fillForm();
    }

    if (this.dialogData?.storeTags) {
      const assignedTagIds = new Set(
        this.dialogData?.customer?.tags?.map((t: any) => t.tagId) ?? [],
      );
      this.customerTags = this.dialogData?.storeTags?.filter((t: any) =>
        assignedTagIds.has(t.id),
      );
    }
  }

  private createForm() {
    this.form = new FormGroup({
      id: new FormControl(null),
      name: new FormControl(null, [Validators.required]),
      phone: new FormControl(null, [Validators.required]),
      email: new FormControl(null, [Validators.email]),
      gender: new FormControl(null),
      birthday: new FormControl(null),
      note: new FormControl(null),
      nameVerified: new FormControl(false),
      emailVerified: new FormControl(false),
      storeId: new FormControl(null),
    });

    this.contactForm = new FormGroup({
      id: new FormControl(null),
      phone: new FormControl(null, [Validators.required]),
      email: new FormControl(null, [Validators.email]),
      storeId: new FormControl(null),
    });
  }

  private async fillForm() {
    this.form.patchValue(this.customer);
    this.contactForm.patchValue(this.customer);

    const canEditBasicInfor =
      await this.studioRolePermissionService.hasPermission(
        StudioPermission.CUSTOMER_BASIC_MANAGE,
      );
    if (!canEditBasicInfor) this.form.disable();
    const canEditContactInfo =
      await this.studioRolePermissionService.hasPermission(
        StudioPermission.CUSTOMER_CONTACT_MANAGE,
      );
    if (!canEditContactInfo) this.contactForm.disable();
  }

  protected async onSave() {
    try {
      if (this.editMode) {
        if (
          await this.studioRolePermissionService.hasPermission(
            StudioPermission.CUSTOMER_BASIC_MANAGE,
          )
        ) {
          const saved = await this.customerService.update(
            this.studio.id,
            this.form.value,
            'basic',
          );
          this.customerUpdated$.next({ ...this.customer, ...saved });
          this.form.markAsPristine();
        }
        if (
          await this.studioRolePermissionService.hasPermission(
            StudioPermission.CUSTOMER_CONTACT_MANAGE,
          )
        ) {
          const saved = await this.customerService.update(
            this.studio.id,
            this.contactForm.value,
            'advanced',
          );
          this.customerUpdated$.next({ ...this.customer, ...saved });
          this.contactForm.markAsPristine();
        }
        this.noti.showSaved();
      } else {
        await this.customerService.create(this.studio.id, {
          ...this.form.value,
          ...this.contactForm.value,
          storeId: this.studio.id,
        });
        this.noti.showSaved();
        this.form.markAsPristine();
      }
    } catch (err) {
      this.noti.showHttpErrorResponse(err);
    }
  }

  protected async onTagUpdated(customerTags: CustomerTagMap[]) {
    this.customer.tags = [...customerTags];
    this.customerUpdated$.next({ ...this.customer });
  }

  protected async onDelete() {
    try {
      const confirmDialog = this.matDialog.open(ConfirmationDialogComponent, {
        data: {
          title: this.transloco.translate('Administration.Customer.Delete', {
            name: this.customer?.name ?? '',
          }),
          description: 'Administration.Customer.DeleteHint',
        },
      });
      confirmDialog.afterClosed().subscribe(async (result: boolean) => {
        if (result) {
          await this.customerService.delete(
            this.customer.storeId,
            this.customer.id,
          );
          this.noti.showDeleted();
          this.dialogRef.close();
        }
      });
    } catch (err: any) {
      this.noti.showHttpErrorResponse(err);
    }
  }
}
