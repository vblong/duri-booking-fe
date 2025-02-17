import { Component, effect, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AppModule } from '../../../../../../../app.module';
import { ClientBookingStore } from '../../../../../../../services/client-booking.store';
import { BasePageComponent } from '../../../../../../ui/base-page/base-page.component';

@Component({
  selector: 'app-edit-booking',
  imports: [AppModule, BasePageComponent],
  templateUrl: './edit-booking.component.html',
  styleUrl: './edit-booking.component.scss',
})
export class EditBookingComponent {
  clientBookingStore = inject(ClientBookingStore);
  router = inject(Router);
  booking: any = {
    id: 'cbc6f754-7cc4-4f7b-92d1-8964fedaa017',
    customerId: null,
    customerName: 'Luffy',
    customerEmail: 'bolong.v@gmail.com',
    customerPhone: '017661008618',
    customerNotes: '',
    bookingTime: '2025-02-19 13:25:00',
    bookingDurationInMinutes: 90,
    bookingTotalPrice: null,
    paymentType: 'Vor Ort',
    paymentStatus: 'pending',
    status: 'open',
    createdAt: '2025-02-09 15:36:53',
    updatedAt: '2025-02-12 19:42:22',
    createdBy: null,
    employeeId: '40eb04e9-e6d2-11ef-8707-d85ed3fa0ec1',
    serviceCatalogs: [
      {
        id: '000000000000000000000000000000000001',
        name: 'Nagelmodellage',
        image: null,
        sortOrder: 0,
        createdAt: '2025-02-09 12:29:50',
        updatedAt: '2025-02-09 12:29:50',
        createdBy: '000000000000000000000000000000000000',
        studioId: '000000000000000000000000000000000000',
        serviceGroups: [
          {
            id: '000000000000000000000000000000000011',
            name: 'Nagelmodellage - Neues Set mit flüssigem Gel/ Pulver Gel',
            description:
              '<div class="ServiceDetails-module--name--971208" style="-webkit-text-stroke-width:0px;background-color:rgb(255, 255, 255);box-sizing:border-box;color:rgb(7, 25, 72);font-family:TreatwellSansWeb, Verdana, Geneva, Arial, Helvetica, sans-serif;font-size:24px;font-style:normal;font-variant-caps:normal;font-variant-ligatures:normal;font-weight:var(--font-style-bold);letter-spacing:normal;line-height:32px;margin-top:var(--spacing-md);orphans:2;text-align:center;text-decoration-color:initial;text-decoration-style:initial;text-decoration-thickness:initial;text-indent:0px;text-transform:none;white-space:normal;widows:2;word-spacing:0px;" bis_skin_checked="1">Nagelmodellage - Neues Set mit flüssigem Gel/ Pulver Gel</div>\n<div class="ServiceSection-module--section--16648b" style="-webkit-text-stroke-width:0px;background-color:rgb(255, 255, 255);box-sizing:border-box;color:rgb(7, 25, 72);font-family:TreatwellSansWeb, Verdana, Geneva, Arial, Helvetica, sans-serif;font-size:14px;font-style:normal;font-variant-caps:normal;font-variant-ligatures:normal;font-weight:400;letter-spacing:normal;margin-top:var(--spacing-xl);orphans:2;text-align:start;text-decoration-color:initial;text-decoration-style:initial;text-decoration-thickness:initial;text-indent:0px;text-transform:none;white-space:normal;widows:2;word-spacing:0px;" bis_skin_checked="1">\n    <h3>Über diesen Service</h3>\n    <div class="Text-module_body__2lxF8 ServiceSection-module--content--b540db" style="box-sizing:border-box;font-family:var(--font-family-treatwell) !important;font-size:var(--size-font-body) !important;font-weight:var(--font-style-normal) !important;line-height:var(--size-line-height-body) !important;margin-top:var(--spacing-xs);" bis_skin_checked="1">\n        <div style="box-sizing:border-box;" bis_skin_checked="1">\n            <p style="box-sizing:border-box;margin:0px;">Mit koreanischer Nageltechnik erstelle ich Gel-Nageldesigns ganz nach Ihren Wünschen und Bedürfnissen auf natürlichste und schönste Form.</p>\n            <ul>\n                <li>\n                    <p style="margin-left:var(--spacing-md);">Nägel reinigen: Nageloberfläche und Nagelhaut.</p>\n                </li>\n                <li style="box-sizing:border-box;">\n                    <p style="margin-left:var(--spacing-md);">Verlänger und verstärkung mit Pulver/ Flüssig Gel. (Farbe: Klar oder Make- up Rosé nach Wahl)</p>\n                </li>\n                <li style="box-sizing:border-box;">\n                    <p style="margin-left:var(--spacing-md);">Nagelformen.</p>\n                </li>\n                <li style="box-sizing:border-box;">\n                    <p style="margin-left:var(--spacing-md);">Polieren Nageloberfläche</p>\n                </li>\n            </ul>\n        </div>\n    </div>\n</div>\n<div class="ServiceSection-module--section--16648b" style="-webkit-text-stroke-width:0px;background-color:rgb(255, 255, 255);box-sizing:border-box;color:rgb(7, 25, 72);font-family:TreatwellSansWeb, Verdana, Geneva, Arial, Helvetica, sans-serif;font-size:14px;font-style:normal;font-variant-caps:normal;font-variant-ligatures:normal;font-weight:400;letter-spacing:normal;margin-top:var(--spacing-xl);orphans:2;text-align:start;text-decoration-color:initial;text-decoration-style:initial;text-decoration-thickness:initial;text-indent:0px;text-transform:none;white-space:normal;widows:2;word-spacing:0px;" bis_skin_checked="1">\n    <h3>Einschränkungen</h3>\n    <div class="Text-module_body__2lxF8 ServiceSection-module--content--b540db" style="box-sizing:border-box;font-family:var(--font-family-treatwell) !important;font-size:var(--size-font-body) !important;font-weight:var(--font-style-normal) !important;line-height:var(--size-line-height-body) !important;margin-top:var(--spacing-xs);" bis_skin_checked="1">\n        <div style="box-sizing:border-box;" bis_skin_checked="1">\n            <p style="box-sizing:border-box;margin:0px;"><em style="box-sizing:border-box;"><i><strong style="box-sizing:border-box;font-weight:bolder;">Bitte beachten Sie, dass vor Ort nur mit Bargeld gezahlt werden kann - eine Kartenzahlung ist nicht möglich.</strong></i></em></p>\n        </div>\n    </div>\n</div>',
            image: null,
            sortOrder: 0,
            createdAt: '2025-02-09 12:40:02',
            updatedAt: '2025-02-09 12:40:02',
            createdBy: '000000000000000000000000000000000000',
            serviceCatalogId: '000000000000000000000000000000000001',
            services: [
              {
                id: '8d3326fc-e6e9-11ef-8707-d85ed3fa0ec1',
                name: 'Extra Milchig Nature/ French',
                description: null,
                price: 65,
                durationInMinutes: 90,
                sortOrder: 2,
                createdAt: '2025-02-09 14:27:05',
                updatedAt: '2025-02-09 14:27:05',
                createdBy: '000000000000000000000000000000000000',
                serviceGroupId: '000000000000000000000000000000000011',
              },
            ],
          },
        ],
      },
    ],
    employee: {
      id: '40eb04e9-e6d2-11ef-8707-d85ed3fa0ec1',
      name: 'Henna',
      address: null,
      email: 'nonglananhub@gmail.com',
      phoneNumber: null,
      image: null,
      description: null,
      password: null,
      role: null,
      createdAt: '2025-02-09 11:40:19',
      updatedAt: '2025-02-09 11:40:19',
    },
  };
  constructor() {
    effect(() => {
      this.booking = this.clientBookingStore.backendBooking();
      console.log('the booking', this.booking);
      if (!this.booking) {
        this.router.navigate(['/']);
      }
    });
  }
}
