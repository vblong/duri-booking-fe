import { Component, Input } from '@angular/core';
import { AppModule } from '../../../../../../../app.module';
import { ServiceCatalog } from '../../../../../../../models/client-service.model';
import { ServiceGroupComponent } from '../service-group/service-group.component';

@Component({
  selector: 'app-service-catalog',
  imports: [AppModule, ServiceGroupComponent],
  templateUrl: './service-catalog.component.html',
  styleUrl: './service-catalog.component.scss',
})
export class ServiceCatalogComponent {
  @Input() serviceCatalog: ServiceCatalog | null = null;
}
