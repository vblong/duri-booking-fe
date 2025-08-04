import { Location } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { AppModule } from '../../../../app.module';
import { ServiceGroup } from '../../../../models/service-group.model';
import { NotificationService } from '../../../../services/notification.service';
import { ServiceGroupService } from '../../../../services/service-group.service';
import { ServiceListComponent } from '../service/service-list/service-list.component';
import { ServiceGroupInfoComponent } from './service-group-info/service-group-info.component';
import { moveItemInArray } from '@angular/cdk/drag-drop';
import { ServiceCatalog } from '../../../../models/service-catalog.model';
import { ConfirmationDialogComponent } from '../../../ui/dialogs/confirmation/confirmation-dialog.component';

@Component({
  selector: 'app-service-group',
  imports: [AppModule, ServiceListComponent, ServiceGroupInfoComponent],
  templateUrl: './service-group.component.html',
  styleUrl: './service-group.component.scss',
})
export class ServiceGroupComponent implements OnInit {
  serviceGroupService = inject(ServiceGroupService);
  route = inject(ActivatedRoute);
  router = inject(Router);
  location = inject(Location);
  notification = inject(NotificationService);
  matDialog = inject(MatDialog);

  serviceCatalog!: ServiceCatalog;
  serviceCatalogId: string = '';
  serviceGroups: ServiceGroup[] = [];
  selectedServiceGroupId: string = '';
  get selectedServiceGroup(): ServiceGroup | null {
    return (
      this.serviceGroups.find((e) => e.id === this.selectedServiceGroupId) ??
      null
    );
  }
  displayedColumns = ['name', 'image', 'updatedAt', 'actions'];

  readonly panelOpenState = signal(false);

  public ngOnInit(): void {
    this.serviceCatalog = history?.state?.serviceCatalog ?? null;
    this.route.params.subscribe((params: any) => {
      if (params?.id) {
        this.serviceCatalogId = params?.id;
        this.loadServiceGroups();
      }
    });
  }

  async loadServiceGroups(): Promise<void> {
    if (!this.serviceCatalogId) return;
    try {
      this.serviceGroups = await this.serviceGroupService.getByServiceCatalogId(
        this.serviceCatalogId
      );
      if (this.serviceGroups.length)
        this.selectedServiceGroupId = this.serviceGroups[0].id;
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  onCreate() {
    this.router.navigateByUrl(
      `/admin/service-group-create?serviceCatalogId=${this.serviceCatalogId}`
    );
  }

  public drop(event: any) {
    moveItemInArray(
      this.serviceGroups,
      event.previousIndex,
      event.currentIndex
    );
    this.serviceGroups = this.serviceGroups.map((sc, index: number) => ({
      ...sc,
      sortOrder: index,
    }));
    this.serviceGroups.forEach(async (sc) => {
      await this.serviceGroupService.update(sc.id, sc);
    });
    this.notification.showSaved();
  }

  onDelete(id: string) {
    const d = this.matDialog.open(ConfirmationDialogComponent, {
      data: {
        title: 'Delete service group',
        description:
          'All services will be deleted, this action cannot be undone. Are you sure you want to delete? ',
      },
    });
    d.afterClosed().subscribe(async (result) => {
      if (result) {
        try {
          await this.serviceGroupService.delete(id);
          this.notification.showDeleted();
          this.loadServiceGroups();
        } catch (err) {
          this.notification.showHttpErrorResponse(err);
        }
      }
    });
  }
}
