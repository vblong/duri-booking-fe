import { Component, inject, Input } from '@angular/core';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { environment } from '../../../../../../../../environments/environment';
import { AppModule } from '../../../../../../../app.module';
import { Constants } from '../../../../../../../constants';
import {
  ClientServiceCatalog,
  ClientServiceGroup,
} from '../../../../../../../models/client-service.model';
import { ClientBookingStore } from '../../../../../../../services/client-booking.store';
import { ServiceSelectionServiceComponent } from '../service-selection-service/service.component';

@Component({
  selector: 'app-service-selection-service-group',
  imports: [AppModule, ServiceSelectionServiceComponent],
  templateUrl: './service-group.component.html',
  styleUrl: './service-group.component.scss',
})
export class ServiceSelectionServiceGroupComponent {
  EXCERPT_LENGTH = 50;
  bottomSheet = inject(MatBottomSheet);
  clientBookingStore = inject(ClientBookingStore);

  @Input() serviceCatalog: ClientServiceCatalog | null = null;
  @Input() serviceGroup: ClientServiceGroup | null = null;

  selectedServiceId: string | null = null;

  get serviceGroupImage() {
    if (this.serviceGroup?.image) {
      return `${environment.apiUrl}uploads/${this.serviceGroup.image}`;
    }
    return Constants.PLACEHOLDER_IMAGE_URL;
  }

  get servicesChosen() {
    if (!this.serviceGroup) return 0;
    const sc =
      this.clientBookingStore
        .services()
        .find((sc) => sc.id === this.serviceCatalog?.id) ?? null;
    const sg =
      sc?.serviceGroups?.find((sg) => sg.id === this.serviceGroup?.id) ?? null;
    return sg?.services?.filter((s) => s.selected)?.length ?? 0 > 0;
  }

  get minPrice() {
    return this.serviceGroup?.services.reduce(
      (val, curr) => (curr.price < val ? curr.price : val),
      99999999
    );
  }

  get excerptDescription() {
    if (!this.serviceGroup?.description) return '';
    return this.serviceGroup?.description.length > this.EXCERPT_LENGTH
      ? this.serviceGroup?.description.substring(0, this.EXCERPT_LENGTH) + '...'
      : this.serviceGroup?.description;
  }

  // openBottomSheet(): void {
  //   this.bottomSheet.open(ServiceSelectionServiceComponent, {
  //     panelClass: 'full-height-bottom-sheet',
  //     data: {
  //       serviceGroup: this.serviceGroup,
  //     },
  //   });
  // }
}
