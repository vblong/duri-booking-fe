import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { AppModule } from '../../../../../app.module';
import {
  Customer,
  CustomerProfile,
  CustomerTag,
} from '../../../../../models/customer.model';
import { CustomerProfileDetailsComponent } from './customer-profile-details/customer-profile-details.component';
import { CustomerBookingHistoryComponent } from './customer-booking-history/customer-booking-history.component';
import { CustomerNoteComponent } from './customer-note/customer-note.component';

@Component({
  selector: 'app-customers-create-edit',
  imports: [
    AppModule,
    CustomerProfileDetailsComponent,
    CustomerBookingHistoryComponent,
    CustomerNoteComponent,
  ],
  templateUrl: './customers-create-edit.component.html',
  styleUrl: './customers-create-edit.component.scss',
})
export class CustomersCreateEditComponent implements OnInit {
  protected readonly dialogData = inject(MAT_DIALOG_DATA);

  form!: FormGroup;
  editMode: boolean = false;
  customer!: Customer;
  customerProfile!: CustomerProfile;
  customerTags!: CustomerTag[];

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
      nameVerified: new FormControl(false),
      emailVerified: new FormControl(false),
    });
  }

  private fillForm() {
    this.form.patchValue(this.customer);
  }

  protected async onSave() {
    console.log('lets save');
  }
}
