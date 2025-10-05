import {
  ChangeDetectorRef,
  Component,
  effect,
  inject,
  Input,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { AppModule } from '../../../../../../app.module';
import { ClientBookingStore } from '../../../../../../services/client-booking.store';
import { NotificationService } from '../../../../../../services/notification.service';
import { ServiceService } from '../../../../../../services/service.service';
import { ServiceDetailsDialogComponent } from './service-details-dialog/service-details-dialog.component';
import {
  ClientServiceCatalog,
  ClientServiceGroup,
} from '../../../../../../models/client-service.model';
import { ServiceSelectionServiceCatalogComponent } from './service-selection-service-catalog/service-catalog.component';
import { EmployeeSelectionComponent } from './employee-selection/employee-selection.component';

@Component({
  selector: 'app-service-selection',
  imports: [
    AppModule,
    ServiceSelectionServiceCatalogComponent,
    EmployeeSelectionComponent,
  ],
  templateUrl: './service-selection.component.html',
  styleUrl: './service-selection.component.scss',
})
export class ServiceSelectionComponent {
  dialog = inject(MatDialog);
  notification = inject(NotificationService);

  ALL_SERVICES: ClientServiceCatalog[] = [];

  @Input() studioId: string = '';

  serviceService = inject(ServiceService);
  clientBookingStore = inject(ClientBookingStore);
  cdr = inject(ChangeDetectorRef);

  expandedServiceCatalogId: string = '';
  expandedServiceGroupId: string = '';
  selectedServiceId: string[] = [];

  constructor() {
    effect(() => {
      this.ALL_SERVICES = this.clientBookingStore.services();
      console.log('ALL_SERVICES', this.ALL_SERVICES);
    });
  }

  getNumOfSelectedServices(serviceCatalogId: string) {
    const sc =
      this.clientBookingStore
        .services()
        .find((sc) => sc.id === serviceCatalogId) ?? null;
    const count = sc?.serviceGroups.reduce((result, serviceGroup) => {
      const numOfSelectedServices = serviceGroup.services.filter(
        (s) => s.selected
      ).length;
      return result + numOfSelectedServices;
    }, 0);
    return count ?? 0;
  }

  selectedInCategory(categoryId: string) {
    const category = this.ALL_SERVICES.find((e) => e.id === categoryId);
    let someSelected = false;
    category?.serviceGroups.forEach((serviceGroup: ClientServiceGroup) => {
      const some = serviceGroup.services.some((e) => e.selected);
      if (some) {
        someSelected = true;
      }
    });
    return someSelected;
  }

  selectedInGroup(categoryId: string, groupId: string) {
    const category = this.ALL_SERVICES.find((e) => e.id === categoryId);
    const group = category?.serviceGroups.find((f) => f.id === groupId);
    return group?.services.some((e) => e.selected);
  }

  onShowDetails(event: any, serviceCatalogId: string, serviceGroupId: string) {
    event.stopPropagation();
    const serviceGroup =
      this.ALL_SERVICES.find(
        (sc) => sc.id === serviceCatalogId
      )?.serviceGroups.find((sg) => sg.id === serviceGroupId) ?? null;
    if (serviceGroup)
      this.dialog.open(ServiceDetailsDialogComponent, {
        data: {
          content: serviceGroup.description,
        },
      });
  }
}
