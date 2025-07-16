import { Component, effect, inject, Input, OnInit } from '@angular/core';
import { AppModule } from '../../../../../../../app.module';

import { environment } from '../../../../../../../../environments/environment';
import { Constants } from '../../../../../../../constants';
import {
  ClientService,
  ClientServiceGroup,
} from '../../../../../../../models/client-service.model';
import { TimeFormatPipePipe } from '../../../../../../../pipes/time-format-pipe.pipe';
import { ClientBookingStore } from '../../../../../../../services/client-booking.store';
import { SYMBOL } from '../../../../../../../enum/symbol.enum';

@Component({
  selector: 'app-service-selection-service',
  imports: [AppModule, TimeFormatPipePipe],
  templateUrl: './service.component.html',
  styleUrl: './service.component.scss',
})
export class ServiceSelectionServiceComponent {
  SYMBOL = SYMBOL;

  @Input() serviceGroup: ClientServiceGroup | null = null;
  @Input() service: ClientService | null = null;
  // _bottomSheetRef =
  //   inject<MatBottomSheetRef<ServiceSelectionServiceComponent>>(
  //     MatBottomSheetRef
  //   );
  // sheetData = inject(MAT_BOTTOM_SHEET_DATA);
  sheetData: any = {};
  clientBookingStore = inject(ClientBookingStore);

  get serviceGroupImage() {
    if (this.serviceGroup?.image) {
      return `${environment.apiUrl}uploads/${this.serviceGroup.image}`;
    }
    return Constants.PLACEHOLDER_IMAGE_URL;
  }

  get canAdd() {
    return this.serviceGroup?.services.some((service) => service?.selected);
  }

  get selectedService() {
    return this.serviceGroup?.services.find((e) => e.selected) ?? null;
  }

  get selectedServicePrice() {
    const selectedServiceCatalogs = this.clientBookingStore.services();

    const serviceCatalog = selectedServiceCatalogs?.filter(
      (sc) =>
        sc.serviceGroups.filter(
          (sg) =>
            sg.services.filter((s) => s.id === this?.selectedService?.id)
              ?.length
        )?.length
    )?.length;
    if (serviceCatalog) return 0;
    return this.selectedService?.price ?? 0;
  }

  get selectedServiceDuration() {
    const selectedServiceCatalogs = this.clientBookingStore.services();

    const serviceCatalog = selectedServiceCatalogs?.filter(
      (sc) =>
        sc.serviceGroups.filter(
          (sg) =>
            sg.services.filter((s) => s.id === this?.selectedService?.id)
              ?.length
        )?.length
    )?.length;
    if (serviceCatalog) return 0;
    return this.selectedService?.durationInMinutes ?? 0;
  }

  get totalPrice() {
    return this.clientBookingStore.totalPrice();
  }

  get totalDuration() {
    return this.clientBookingStore.totalDuration();
  }

  constructor() {
    effect(() => {
      if (this.sheetData?.serviceGroup && this.clientBookingStore.services()) {
        if (this.clientBookingStore.services()) {
          const sc = this.clientBookingStore
            .services()
            .find(
              (sc) => sc.id === this.sheetData?.serviceGroup?.serviceCatalogId
            );
          this.serviceGroup =
            sc?.serviceGroups?.find(
              (sg) => sg.id === this.sheetData?.serviceGroup.id
            ) ?? null;
        }
      }
    });
  }

  onServiceSelected(event: any) {
    if (this.serviceGroup) {
      this.clientBookingStore.toggleService(
        this.serviceGroup.id,
        event?.source.value
      );
    }
  }

  onSelectService(serviceId: string) {
    if (this.serviceGroup) {
      this.clientBookingStore.toggleService(this.serviceGroup.id, serviceId);
    }
  }
}
