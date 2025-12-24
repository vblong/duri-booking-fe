import { Component, effect, EventEmitter, inject, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AppModule } from '../../../../../../app.module';
import { TimeFormatPipePipe } from '../../../../../../pipes/time-format-pipe.pipe';
import { ClientBookingService } from '../../../../../../services/client-booking.service';
import { ClientBookingStore } from '../../../../../../services/client-booking.store';
import { NotificationService } from '../../../../../../services/notification.service';
import { ClientServiceCatalog } from '../../../../../../models/client-service.model';
import { SYMBOL } from '../../../../../../enum/symbol.enum';
import { getImageURLByFilename } from '../../../../../../helper/file.helper';
import { Constants } from '../../../../../../constants';

export interface PaymentOption {
  name: string;
  headline: string;
  description: string;
  selected?: boolean;
}

@Component({
  selector: 'app-fill-details',
  imports: [AppModule, TimeFormatPipePipe],
  templateUrl: './fill-details.component.html',
  styleUrl: './fill-details.component.scss',
})
export class FillDetailsComponent {
  SYMBOL = SYMBOL;
  formBuilder = inject(FormBuilder);
  router = inject(Router);
  clientBookingStore = inject(ClientBookingStore);
  clientBookingService = inject(ClientBookingService);
  notification = inject(NotificationService);

  selectedServiceCatalogs: ClientServiceCatalog[] = [];
  selectedDate: Date | null = null;
  selectedTime: string = '';
  selectedPaymenOption: PaymentOption | null = null;
  paymentOptions: PaymentOption[] = [
    {
      name: 'Vor Ort zahlen',
      headline: 'Du bezahlst vor Ort nach deiner Behandlung.',
      description: '',
      selected: true,
    },
    // {
    //   name: 'Zahlung mit Paypal',
    //   headline: 'Bezahlung erfolgt mit PayPal im nächsten Schritt',
    //   description: '',
    //   selected: false,
    // },
  ];

  userForm: FormGroup;

  @Output() back: EventEmitter<void> = new EventEmitter();

  get employeeName() {
    if (this.clientBookingStore.employee()?.id !== '0') {
      const employee = this.clientBookingStore?.employee() as any;
      return employee?.relationShip?.alias ?? employee?.name ?? '';
    }
    const autoAssignedEmployee = this.clientBookingStore
      .selectableEmployee()
      .find(
        (e) => e.id === this.clientBookingStore.autoAssignedEmployeeId()
      ) as any;
    if (autoAssignedEmployee) {
      return `${
        autoAssignedEmployee?.relationShip?.alias ?? autoAssignedEmployee?.name
      } (👥 Auto assigned)`;
    }
    return '';
  }

  constructor() {
    this.userForm = this.formBuilder.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      notes: [''],
    });

    this.userForm.valueChanges.subscribe((value) => {
      if (
        JSON.stringify(value) !==
        JSON.stringify(this.clientBookingStore.customerDetails())
      )
        this.clientBookingStore.updateCustomerDetails(value);
    });
    effect(() => {
      const pad = (n: number) => n.toString().padStart(2, '0');
      this.selectedServiceCatalogs =
        this.clientBookingStore.selectedServiceCatalogs();
      this.selectedDate = this.clientBookingStore.dateTime();
      this.selectedTime = `${pad(this.selectedDate?.getUTCHours() ?? 0)}:${pad(
        this.selectedDate?.getUTCMinutes() ?? 0
      )}`;
      this.userForm.patchValue(this.clientBookingStore.customerDetails());
    });
    this.selectedPaymenOption = this.paymentOptions?.[0];
  }

  public getImageUrl(filename: string): string {
    return filename
      ? getImageURLByFilename(filename)
      : Constants.PLACEHOLDER_IMAGE_URL;
  }
}
