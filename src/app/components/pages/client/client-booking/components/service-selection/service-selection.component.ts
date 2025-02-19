import {
  ChangeDetectorRef,
  Component,
  effect,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import { AppModule } from '../../../../../../app.module';
import {
  ServiceGroup,
  ServiceCatalog,
  Service,
} from '../../../../../../models/client-service.model';
import { ServiceService } from '../../../../../../services/service.service';
import { MatDialog } from '@angular/material/dialog';
import { ServiceDetailsDialogComponent } from './service-details-dialog/service-details-dialog.component';
import { ClientBookingStore } from '../../../../../../services/client-booking.store';
import { NotificationService } from '../../../../../../services/notification.service';
import { TimeFormatPipePipe } from '../../../../../../pipes/time-format-pipe.pipe';

@Component({
  selector: 'app-service-selection',
  imports: [AppModule, TimeFormatPipePipe],
  templateUrl: './service-selection.component.html',
  styleUrl: './service-selection.component.scss',
})
export class ServiceSelectionComponent implements OnInit {
  dialog = inject(MatDialog);
  notification = inject(NotificationService);

  SERVICES: ServiceCatalog[] = [];

  @Input() studioId: string = '000000000000000000000000000000000000'; // Henna nagelstudio

  @Output() servicesSelected = new EventEmitter();

  serviceService = inject(ServiceService);
  clientBookingStore = inject(ClientBookingStore);
  cdr = inject(ChangeDetectorRef);

  expandedServiceCatalogId: string = '';
  expandedServiceGroupId: string = '';
  selectedServiceId: string[] = [];

  constructor() {
    effect(() => {
      this.selectedServiceId = [];
      const savedServiceCatalogs = this.clientBookingStore.services();
      savedServiceCatalogs.forEach((serviceCatalog) => {
        serviceCatalog.serviceGroups.forEach((serviceGroup) => {
          this.selectedServiceId.push(
            ...serviceGroup.services.map((service) => service.id)
          );
        });
      });
    });
  }

  ngOnInit(): void {
    this.serviceService
      .getAllClientServicesByStudioId(this.studioId)
      .subscribe((result: ServiceCatalog[]) => {
        this.SERVICES = result;
        if (this.SERVICES?.length) this.init();
      });
  }

  init() {
    const firstCatalog = this.SERVICES[0];
    const firstServiceGroup = firstCatalog.serviceGroups[0];
    this.expandedServiceCatalogId = firstCatalog.id;
    this.expandedServiceGroupId = firstServiceGroup.id;
    this.SERVICES = this.SERVICES.map((serviceCatalog) => {
      return {
        ...serviceCatalog,
        serviceGroups: serviceCatalog.serviceGroups.map(
          (serviceGroup: ServiceGroup) => {
            return {
              ...serviceGroup,
              services: serviceGroup.services.map((service: Service) => {
                return {
                  ...service,
                  selected: this.selectedServiceId.includes(service.id)
                    ? true
                    : service.selected,
                };
              }),
            };
          }
        ),
      };
    });
  }

  selectedInCategory(categoryId: string) {
    const category = this.SERVICES.find((e) => e.id === categoryId);
    let someSelected = false;
    category?.serviceGroups.forEach((serviceGroup: ServiceGroup) => {
      const some = serviceGroup.services.some((e) => e.selected);
      if (some) {
        someSelected = true;
      }
    });
    return someSelected;
  }

  selectedInGroup(categoryId: string, groupId: string) {
    const category = this.SERVICES.find((e) => e.id === categoryId);
    const group = category?.serviceGroups.find((f) => f.id === groupId);
    return group?.services.some((e) => e.selected);
  }

  onServiceSelected(catalogId: string, groupId: string, serviceId: string) {
    this.expandedServiceCatalogId = catalogId;
    this.expandedServiceGroupId = groupId;

    this.SERVICES = this.SERVICES.map((serviceCatalog) => {
      return {
        ...serviceCatalog,
        serviceGroups: serviceCatalog.serviceGroups.map((serviceGroup) => {
          return {
            ...serviceGroup,
            services: serviceGroup.services.map((service) => {
              let selected = service.selected;
              if (serviceGroup.id === groupId) {
                selected = service.id === serviceId;
              }

              return {
                ...service,
                selected: selected,
              };
            }),
          };
        }),
      };
    });
    this.emitState();
  }

  onServiceDeselected(catalogId: string, groupId: string, serviceId: string) {
    this.SERVICES = this.SERVICES.map((serviceCatalog) => {
      return {
        ...serviceCatalog,
        serviceGroups: serviceCatalog.serviceGroups.map((serviceGroup) => {
          return {
            ...serviceGroup,
            services: serviceGroup.services.map((service) => {
              let selected = service.selected;
              if (serviceGroup.id === groupId && service.id === serviceId) {
                selected = false;
              }
              return {
                ...service,
                selected: selected,
              };
            }),
          };
        }),
      };
    });
    this.emitState();
  }

  emitState() {
    this.servicesSelected.emit(this.SERVICES);
  }

  onShowDetails(event: any, serviceCatalogId: string, serviceGroupId: string) {
    event.stopPropagation();
    const serviceGroup =
      this.SERVICES.find(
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
