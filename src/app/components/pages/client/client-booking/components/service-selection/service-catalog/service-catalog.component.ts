import { Component, Input } from '@angular/core';
import { AppModule } from '../../../../../../../app.module';

import { ServiceGroupComponent } from '../service-group/service-group.component';
import { ClientServiceCatalog } from '../../../../../../../models/client-service.model';

@Component({
  selector: 'app-service-catalog',
  imports: [AppModule, ServiceGroupComponent],
  templateUrl: './service-catalog.component.html',
  styleUrl: './service-catalog.component.scss',
})
export class ServiceCatalogComponent {
  @Input() serviceCatalog: ClientServiceCatalog | null = null;
}
