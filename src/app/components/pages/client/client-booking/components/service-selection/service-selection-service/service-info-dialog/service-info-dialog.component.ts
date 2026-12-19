import { DIALOG_DATA } from '@angular/cdk/dialog';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoPipe } from '@jsverse/transloco';
import { environment } from '../../../../../../../../../environments/environment';
import { Constants } from '../../../../../../../../constants';
import {
  ClientService,
  ClientServiceCatalog,
  ClientServiceExtra,
} from '../../../../../../../../models/client-service.model';
import { TableColumn } from '../../../../../../../../models/tableColumn.model';
import { TimeFormatPipePipe } from '../../../../../../../../pipes/time-format-pipe.pipe';
import { ClientBookingStore } from '../../../../../../../../services/client-booking.store';
import { DeviceService } from '../../../../../../../../services/device.service';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-service-info-dialog',
  imports: [
    MatDialogModule,
    TranslocoPipe,
    MatChipsModule,
    MatButtonModule,
    FormsModule,
    MatIconModule,
    TimeFormatPipePipe,
  ],
  templateUrl: './service-info-dialog.component.html',
  styleUrl: './service-info-dialog.component.scss',
})
export class ServiceInfoDialogComponent implements OnInit {
  private readonly deviceService = inject(DeviceService);
  private readonly matDialog = inject(DIALOG_DATA);
  private readonly clientBookingStore = inject(ClientBookingStore);
  private readonly destroyRef = inject(DestroyRef);

  mobile = false;
  displayedColumns: TableColumn[] = [
    { columnLabel: 'Common.Name', property: 'name', span: 4 },
    { columnLabel: 'Common.Price', property: 'price', span: 4 },
    { columnLabel: 'Common.Duration', property: 'duration', span: 4 },
  ];
  rows: { name: string; price: number; duration: number }[] = [];

  service!: ClientService;
  selectedEmployeeId: string = '';
  allEmployees: { id: string; name: string }[] = [];

  get selectedPrice() {
    return this.allPrices.find((e) => this.selectedEmployeeId === e.eId);
  }

  get allPrices(): {
    eId: string;
    name: string;
    price: number;
    durationInMinutes: number;
    serviceExtras: ClientServiceExtra[];
  }[] {
    if (!this.service) return [];
    const results: {
      eId: string;
      name: string;
      price: number;
      durationInMinutes: number;
      serviceExtras: ClientServiceExtra[];
    }[] = [];

    for (let e of this.clientBookingStore.servicesV2()) {
      const foundService = this.retrieveService(
        e.serviceCatalogs,
        this.service.id,
      );
      if (!foundService || foundService.enabled === false) continue;
      results.push({
        eId: e.employee.id,
        name: foundService.name,
        price: foundService.price,
        durationInMinutes: foundService.durationInMinutes,
        serviceExtras: foundService.serviceExtras ?? [],
      });
    }
    return results;
  }

  get serviceImage() {
    if (this.service?.image) {
      return `${environment.apiUrl}uploads/${this.service.image}`;
    }
    return Constants.PLACEHOLDER_IMAGE_URL;
  }

  public ngOnInit(): void {
    this.deviceService.isMobile$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value: boolean) => (this.mobile = value));
    this.service = this.matDialog.service;
    this.initEmployees();
    this.initRows();
  }

  private initEmployees() {
    const selectableEmployeeIds = new Set(
      this.clientBookingStore.selectableEmployee().map((e) => e.id),
    );
    const servicesV2 = this.clientBookingStore.servicesV2();
    this.allEmployees = servicesV2
      .filter((e) => {
        if (!selectableEmployeeIds.has(e.employee.id)) return false;
        const foundService = this.retrieveService(
          e.serviceCatalogs,
          this.service.id,
        );
        return !!foundService && foundService.enabled !== false;
      })
      .map((e) => ({
        id: e.employee.id,
        name: e.employee.relationShip?.alias || e.employee.name,
      }));
    if (this.allEmployees.length)
      this.selectedEmployeeId = this.allEmployees[0].id;
  }

  private initRows() {
    this.rows = [];
    if (!this.selectedPrice) return;
    this.rows.push({
      name: this.selectedPrice?.name ?? '',
      price: this.selectedPrice?.price,
      duration: this.selectedPrice?.durationInMinutes,
    });

    for (let se of this.selectedPrice.serviceExtras) {
      this.rows.push({
        name: `+ ${se.name} (extras)`,
        price: se.price,
        duration: se.durationInMinutes,
      });
    }
  }

  private retrieveService(
    serviceCatalogs: ClientServiceCatalog[],
    serviceId: string,
  ) {
    for (let sc of serviceCatalogs) {
      for (let sg of sc.serviceGroups) {
        const s = sg.services.find((e) => e.id === serviceId);
        if (s) return s;
      }
    }
    return null;
  }

  protected employeeChanged(event: any, employeeId: string) {
    if (event.selected) {
      this.selectedEmployeeId = employeeId;
    } else {
      event.source.select();
    }
    this.initRows();
  }
}
