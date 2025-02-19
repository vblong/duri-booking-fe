import { Component, effect, EventEmitter, inject, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AppModule } from '../../../../../../app.module';
import { ServiceCatalog } from '../../../../../../models/client-service.model';
import { TimeFormatPipePipe } from '../../../../../../pipes/time-format-pipe.pipe';
import { ClientBookingService } from '../../../../../../services/client-booking.service';
import { ClientBookingStore } from '../../../../../../services/client-booking.store';
import { NotificationService } from '../../../../../../services/notification.service';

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
  formBuilder = inject(FormBuilder);
  router = inject(Router);
  clientBookingStore = inject(ClientBookingStore);
  clientBookingService = inject(ClientBookingService);
  notification = inject(NotificationService);

  selectedServiceCatalogs: ServiceCatalog[] = [];
  selectedDate: Date | null = null;
  selectedTime: string = '';
  selectedPaymenOption: PaymentOption | null = null;
  confirmTotalCost: number = 0;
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
      this.confirmTotalCost = 0;
      this.selectedServiceCatalogs = this.clientBookingStore.services();
      this.selectedServiceCatalogs.forEach((serviceCatalog) => {
        serviceCatalog.serviceGroups.forEach((serviceGroup) => {
          serviceGroup.services.forEach((serivice) => {
            this.confirmTotalCost += serivice?.price ?? 0;
          });
        });
      });
      this.selectedDate = this.clientBookingStore.date();
      this.selectedTime = this.clientBookingStore.time();
      this.userForm.patchValue(this.clientBookingStore.customerDetails());
    });
    this.selectedPaymenOption = this.paymentOptions?.[0];
  }

  onSubmit(): void {
    if (this.userForm.valid && this.selectedDate) {
      const [hours, minutes] = this.selectedTime.split(':').map(Number);
      this.selectedDate?.setHours(hours, minutes, 0, 0);
      const serviceIds: string[] = [];
      this.selectedServiceCatalogs.forEach((serviceCatalog) => {
        serviceCatalog.serviceGroups.forEach((serviceGroup) => {
          serviceIds.push(
            ...serviceGroup.services.map((service) => service.id)
          );
        });
      });
      this.clientBookingService
        .makeBooking(
          this.userForm.get('name')?.value,
          this.userForm.get('email')?.value,
          this.userForm.get('phone')?.value,
          this.userForm.get('notes')?.value,
          this.selectedDate,
          serviceIds
        )
        .subscribe(
          (result: any) => {
            this.router.navigate([`/confirm/${result?.booking}`]);
          },
          (error) => {
            this.notification.showWarnResponse(
              'The selected time is not available'
            );
          }
        );
    } else {
      console.log('Form is invalid');
    }
  }
}
