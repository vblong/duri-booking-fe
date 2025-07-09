import { Component, inject, Input } from '@angular/core';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { AppModule } from '../../../../../../../app.module';
import { ClientBookingStore } from '../../../../../../../services/client-booking.store';
import { ServiceComponent } from '../service/service.component';
import {
  ClientServiceCatalog,
  ClientServiceGroup,
} from '../../../../../../../models/client-service.model';
import { Constants } from '../../../../../../../constants';
import { environment } from '../../../../../../../../environments/environment';

@Component({
  selector: 'app-service-group',
  imports: [AppModule],
  templateUrl: './service-group.component.html',
  styleUrl: './service-group.component.scss',
})
export class ServiceGroupComponent {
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

  openBottomSheet(): void {
    this.bottomSheet.open(ServiceComponent, {
      panelClass: 'full-height-bottom-sheet',
      data: {
        serviceGroup: this.serviceGroup,
      },
    });
  }
}
