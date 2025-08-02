import { Component, Input } from '@angular/core';
import { AppModule } from '../../../../../../../app.module';

import { ClientServiceCatalog } from '../../../../../../../models/client-service.model';
import { ServiceSelectionServiceGroupComponent } from '../service-selection-service-group/service-group.component';

@Component({
  selector: 'app-service-selection-service-catalog',
  imports: [AppModule, ServiceSelectionServiceGroupComponent],
  templateUrl: './service-catalog.component.html',
  styleUrl: './service-catalog.component.scss',
})
export class ServiceSelectionServiceCatalogComponent {
  private _serviceCatalog: ClientServiceCatalog | null = null;
  @Input() set serviceCatalog(input: ClientServiceCatalog | null) {
    if (!input) return;
    this._serviceCatalog = input;
    const sortedSg = input.serviceGroups.slice();
    sortedSg.sort((a, b) => a.sortOrder - b.sortOrder);
    this._serviceCatalog = {
      ...input,
      serviceGroups: sortedSg,
    };
  }
  get serviceCatalog(): ClientServiceCatalog | null {
    return this._serviceCatalog;
  }
}
