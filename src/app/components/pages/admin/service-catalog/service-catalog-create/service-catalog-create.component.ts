import { Component, inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AppModule } from '../../../../../app.module';
import { NotificationService } from '../../../../../services/notification.service';
import { StudioStore } from '../../../../../services/studio.store';
import { ServiceCatalog } from '../../../../../models/service-catalog.model';

@Component({
  selector: 'app-service-catalog-create',
  imports: [AppModule],
  templateUrl: './service-catalog-create.component.html',
  styleUrl: './service-catalog-create.component.scss',
})
export class ServiceCatalogCreateComponent implements OnInit {
  studioStore = inject(StudioStore);
  dialogRef = inject(MatDialogRef<ServiceCatalogCreateComponent>);
  notification = inject(NotificationService);
  dialogData = inject(MAT_DIALOG_DATA);

  serviceCatalog!: ServiceCatalog;
  name: string = '';

  ngOnInit(): void {
    if (this.dialogData?.serviceCatalog) {
      this.serviceCatalog = this.dialogData?.serviceCatalog;
      this.name = this.serviceCatalog.name;
    }
  }

  onClose() {
    const activeStudio = this.studioStore.getActive();
    if (!activeStudio) {
      this.notification.show('No studio was selected');
      this.dialogRef.close();
      return;
    }
    this.dialogRef.close({
      name: this.name,
      image: null,
      sortOrder: 0,
      studioId: activeStudio.id,
      id: this.serviceCatalog?.id ?? null,
    });
  }
}
