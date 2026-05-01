import { Component, effect, inject } from '@angular/core';
import {
  MAT_BOTTOM_SHEET_DATA,
  MatBottomSheetRef,
} from '@angular/material/bottom-sheet';
import { SYMBOL } from '../../../../../../../enum/symbol.enum';
import { getImageURLByFilename } from '../../../../../../../helper/file.helper';
import {
  ClientService,
  ClientServiceExtra,
  ClientServiceGroup,
} from '../../../../../../../models/client-service.model';
import { TimeFormatPipePipe } from '../../../../../../../pipes/time-format-pipe.pipe';
import { ClientBookingStore } from '../../../../../../../services/client-booking.store';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-service-selection-service-extra',
  imports: [
    TranslocoPipe,
    MatCheckboxModule,
    MatIconModule,
    MatButtonModule,
    TimeFormatPipePipe,
  ],
  templateUrl: './service-selection-service-extra.component.html',
  styleUrl: './service-selection-service-extra.component.scss',
})
export class ServiceSelectionServiceExtraComponent {
  SYMBOL = SYMBOL;

  private readonly _bottomSheetRef =
    inject<MatBottomSheetRef<ServiceSelectionServiceExtraComponent>>(
      MatBottomSheetRef,
    );
  clientBookingStore = inject(ClientBookingStore);
  sheetData = inject(MAT_BOTTOM_SHEET_DATA);

  get service(): ClientService {
    return this.sheetData.service;
  }
  get serviceGroup(): ClientServiceGroup {
    return this.sheetData.serviceGroup;
  }
  get serviceExtras(): ClientServiceExtra[] {
    if (!this.service?.serviceExtras) return [];
    const sorted = this.service.serviceExtras?.slice();
    sorted.sort((a, b) => a.sortOrder - b.sortOrder);
    return sorted;
  }
  get serviceImage(): string {
    if (this.service.image) return getImageURLByFilename(this.service.image);
    return '';
  }

  selectedServiceExtraIds: Set<string> = new Set();
  totalPrice: number = 0;
  updateMode: boolean = false;

  constructor() {
    this.totalPrice += this.service.price;
    effect(() => {
      const storeSelectedServices =
        this.clientBookingStore.selectedServiceCatalogs();
      storeSelectedServices.forEach((sc) => {
        sc.serviceGroups.forEach((sg) => {
          sg.services.forEach((s) => {
            if (s.id !== this.service.id) return;
            if (s.selected) this.updateMode = true;
            s.serviceExtras?.forEach((se) => {
              if (se.selected) {
                this.selectedServiceExtraIds.add(se.id);
                this.totalPrice += se.price;
                this.updateMode = true;
              }
            });
          });
        });
      });
    });
  }

  isServiceExtraSelected(id: string) {
    return this.selectedServiceExtraIds.has(id);
  }

  onToggleServiceExtra(id: string) {
    const serviceExtraPrice =
      this.serviceExtras.find((e) => e.id === id)?.price ?? 0;
    if (this.selectedServiceExtraIds.has(id)) {
      this.selectedServiceExtraIds.delete(id);
      this.totalPrice -= serviceExtraPrice;
    } else {
      this.selectedServiceExtraIds.add(id);
      this.totalPrice += serviceExtraPrice;
    }
  }

  onRemove() {
    this.clientBookingStore.toggleService(
      this.serviceGroup.id,
      this.service.id,
      Array.from(this.selectedServiceExtraIds),
      false,
    );
    this._bottomSheetRef.dismiss();
  }
  onSave() {
    this.clientBookingStore.toggleService(
      this.serviceGroup.id,
      this.service.id,
      Array.from(this.selectedServiceExtraIds),
      true,
    );
    this._bottomSheetRef.dismiss();
  }

  onUpdate() {
    this.clientBookingStore.updateSelectedServiceExtra(
      this.service.id,
      Array.from(this.selectedServiceExtraIds),
    );
    this._bottomSheetRef.dismiss();
  }
}
