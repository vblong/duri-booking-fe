import { Component, effect, inject } from '@angular/core';
import {
  MAT_BOTTOM_SHEET_DATA,
  MatBottomSheetRef,
} from '@angular/material/bottom-sheet';
import { AppModule } from '../../../../../../../app.module';

import { TimeFormatPipePipe } from '../../../../../../../pipes/time-format-pipe.pipe';
import { ClientBookingStore } from '../../../../../../../services/client-booking.store';
import { ClientServiceGroup } from '../../../../../../../models/client-service.model';
import { environment } from '../../../../../../../../environments/environment';
import { Constants } from '../../../../../../../constants';

@Component({
  selector: 'app-service',
  imports: [AppModule, TimeFormatPipePipe],
  templateUrl: './service.component.html',
  styleUrl: './service.component.scss',
})
export class ServiceComponent {
  _bottomSheetRef =
    inject<MatBottomSheetRef<ServiceComponent>>(MatBottomSheetRef);
  sheetData = inject(MAT_BOTTOM_SHEET_DATA);
  clientBookingStore = inject(ClientBookingStore);

  serviceGroup: ClientServiceGroup | null = null;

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
}
