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
  @Input() serviceCatalog: ClientServiceCatalog | null = null;
}
