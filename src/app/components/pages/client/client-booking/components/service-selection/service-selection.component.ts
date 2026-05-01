import { NgIf } from '@angular/common';
import { Component, effect, inject, Input } from '@angular/core';
import { MatBadgeModule } from '@angular/material/badge';
import { MatDialog } from '@angular/material/dialog';
import { MatTabsModule } from '@angular/material/tabs';
import { TranslocoPipe } from '@jsverse/transloco';
import {
  ClientServiceCatalog,
  ClientServiceGroup,
} from '../../../../../../models/client-service.model';
import { ClientBookingStore } from '../../../../../../services/client-booking.store';
import { EmployeeSelectionComponent } from './employee-selection/employee-selection.component';
import { ServiceDetailsDialogComponent } from './service-details-dialog/service-details-dialog.component';
import { ServiceSelectionServiceCatalogComponent } from './service-selection-service-catalog/service-catalog.component';

@Component({
  selector: 'app-service-selection',
  imports: [
    MatTabsModule,
    MatBadgeModule,
    TranslocoPipe,
    NgIf,
    ServiceSelectionServiceCatalogComponent,
    EmployeeSelectionComponent,
  ],
  templateUrl: './service-selection.component.html',
  styleUrl: './service-selection.component.scss',
})
export class ServiceSelectionComponent {
  private readonly dialog = inject(MatDialog);
  private readonly clientBookingStore = inject(ClientBookingStore);

  ALL_SERVICES: ClientServiceCatalog[] = [];

  @Input() studioId: string = '';

  expandedServiceCatalogId: string = '';
  expandedServiceGroupId: string = '';
  selectedServiceId: string[] = [];

  constructor() {
    effect(() => {
      this.ALL_SERVICES = this.clientBookingStore.currentServiceCatalogs();
    });
  }

  getNumOfSelectedServices(serviceCatalogId: string) {
    const sc =
      this.clientBookingStore
        .currentServiceCatalogs()
        .find((sc) => sc.id === serviceCatalogId) ?? null;
    const count = sc?.serviceGroups.reduce((result, serviceGroup) => {
      const numOfSelectedServices = serviceGroup.services.filter(
        (s) => s.selected,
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
        (sc) => sc.id === serviceCatalogId,
      )?.serviceGroups.find((sg) => sg.id === serviceGroupId) ?? null;
    if (serviceGroup)
      this.dialog.open(ServiceDetailsDialogComponent, {
        data: {
          content: serviceGroup.description,
        },
      });
  }
}
