import { Component, inject, Input } from '@angular/core';
import { AppModule } from '../../../../../../../app.module';

import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { environment } from '../../../../../../../../environments/environment';
import { Constants } from '../../../../../../../constants';
import { SYMBOL } from '../../../../../../../enum/symbol.enum';
import {
  ClientService,
  ClientServiceGroup,
} from '../../../../../../../models/client-service.model';
import { TimeFormatPipePipe } from '../../../../../../../pipes/time-format-pipe.pipe';
import { ClientBookingStore } from '../../../../../../../services/client-booking.store';
import { ServiceSelectionServiceExtraComponent } from '../service-selection-service-extra/service-selection-service-extra.component';
import { InformationDialogComponent } from '../../../../../../ui/dialogs/information/information-dialog/information-dialog.component';
import { MatDialog } from '@angular/material/dialog';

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

  matBottomSheet = inject(MatBottomSheet);
  clientBookingStore = inject(ClientBookingStore);
  matDialog = inject(MatDialog);

  get serviceImage() {
    if (this.service?.image) {
      return `${environment.apiUrl}uploads/${this.service.image}`;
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
    const selectedServiceCatalogs =
      this.clientBookingStore.currentServiceCatalogs();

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
    const selectedServiceCatalogs =
      this.clientBookingStore.currentServiceCatalogs();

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

  onSelectService() {
    if (!this.service || !this.serviceGroup) return;
    if (this.service.serviceExtras?.length) {
      this.onEditServices();
    } else {
      this.clientBookingStore.toggleService(
        this.serviceGroup.id,
        this.service.id,
        [],
        true
      );
    }
  }

  onEditServices(): void {
    if (!this.service || !this.serviceGroup) return;
    this.matBottomSheet.open(ServiceSelectionServiceExtraComponent, {
      panelClass: 'full-height-bottom-sheet',
      data: {
        service: this.service,
        serviceGroup: this.serviceGroup,
      },
    });
  }

  onDeselectService(): void {
    if (!this.service || !this.serviceGroup) return;
    this.clientBookingStore.toggleService(
      this.serviceGroup.id,
      this.service.id,
      [],
      false
    );
  }

  onViewDescription() {
    if (this.service?.description?.length)
      this.matDialog.open(InformationDialogComponent, {
        data: {
          title: this.service?.name,
          description: this.service?.description,
          image: this.service?.image,
        },
      });
  }
}
