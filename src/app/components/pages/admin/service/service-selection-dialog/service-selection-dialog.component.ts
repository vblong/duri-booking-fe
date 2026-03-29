import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AppModule } from '../../../../../app.module';
import { ClientServiceCatalog } from '../../../../../models/client-service.model';

@Component({
  selector: 'app-service-selection-dialog',
  imports: [AppModule],
  templateUrl: './service-selection-dialog.component.html',
  styleUrl: './service-selection-dialog.component.scss'
})
export class ServiceSelectionDialogComponent implements OnInit {
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef);

  @Input() serviceCatalogs: ClientServiceCatalog[] = [];
  @Output() selectedServiceCatalogs: EventEmitter<ClientServiceCatalog[]> = new EventEmitter();

  selectedServiceCatalogIds = new Set<string>();
  selectedServiceGroupIds = new Set<string>();
  selectedServiceIds = new Set<string>();
  selectedServiceExtraIds = new Set<string>();

  public ngOnInit(): void {
    this.serviceCatalogs = this.dialogData.serviceCatalogs;
    this.serviceCatalogs = this.sortBySortOrder(this.serviceCatalogs);
  }

  private sortBySortOrder(arr: any[]): any[] {
    const sorted = arr.slice().sort((a, b) => a.sortOrder - b.sortOrder);
    return sorted.map(item => {
      for (const key in item) {
        if (Array.isArray(item[key])) {
          item[key] = this.sortBySortOrder(item[key]);
        }
      }
      return item;
    });
  }

  public onSave() {
    this.selectedServiceCatalogs.emit(this.serviceCatalogs);
    this.dialogRef?.close({ result: this.serviceCatalogs });
  }

  public onClickCheckBox(event: any) {
    event.stopPropagation();
  }

  public onCheckService(sId: string, event: MatCheckboxChange) {
    // also deselect all children extra service when checked = false
    if (event.checked === false) {
      this.serviceCatalogs = this.serviceCatalogs.map((sc) => ({
        ...sc,
        serviceGroups: sc.serviceGroups.map((sg) => ({
          ...sg,
          services: sg.services.map((s) => ({
            ...s,
            serviceExtras: s.serviceExtras?.map((se) => ({
              ...se,
              selected: s.id === sId ? false : se.selected
            }))
          }))
        }))
      }))
    }
  }

  public onCheckServiceExtra(sId: string, event: MatCheckboxChange) {
    // also select parent service when checked = true
    if (event.checked) {
      this.serviceCatalogs = this.serviceCatalogs.map((sc) => ({
        ...sc,
        serviceGroups: sc.serviceGroups.map((sg) => ({
          ...sg,
          services: sg.services.map((s) => ({
            ...s,
            selected: s.id === sId ? true : s.selected
          }))
        }))
      }))
    }
  }

  public getNumSelected(scId: string) {
    const sc = this.serviceCatalogs.find(e => e.id === scId);
    const result = sc?.serviceGroups.reduce((aSG, c1) =>
      aSG + c1.services.reduce((aS, cS) => {
        if (!cS.selected) return aS;
        let res = aS + 1;
        const numSelectedSE = cS.serviceExtras?.reduce((aSE, cSE) => aSE + (cSE.selected ? 1 : 0), 0) ?? 0;
        return res + numSelectedSE;
      }, 0)
      , 0)
    return result
  }
}
