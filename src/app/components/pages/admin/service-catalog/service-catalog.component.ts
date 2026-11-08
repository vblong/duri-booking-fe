import { DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { Component, inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { ServiceCatalog } from '../../../../models/service-catalog.model';
import { NotificationService } from '../../../../services/notification.service';
import { ServiceCatalogService } from '../../../../services/service-catalog.service';
import { StudioStore } from '../../../../services/studio.store';
import { ConfirmationDialogComponent } from '../../../ui/dialogs/confirmation/confirmation-dialog.component';
import { ServiceCatalogCreateComponent } from './service-catalog-create/service-catalog-create.component';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { HasPermissionDirective } from '../../../../directives/has-permission.directive';
import { StudioPermission } from '../../../../guards/studio-role-permission.list';
@Component({
  selector: 'app-admin-service-catalog',
  imports: [
    MatIconModule,
    MatButtonModule,
    DragDropModule,
    TranslocoPipe,
    HasPermissionDirective,
  ],
  templateUrl: './service-catalog.component.html',
  styleUrl: './service-catalog.component.scss',
})
export class ServiceCatalogComponent implements OnInit {
  StudioPermission = StudioPermission;
  private readonly serviceCatalogService = inject(ServiceCatalogService);
  private readonly studioStore = inject(StudioStore);
  private readonly matDialog = inject(MatDialog);
  private readonly notification = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly transloco = inject(TranslocoService);

  reorderMode: boolean = false;
  serviceCatalogs: ServiceCatalog[] = [];
  public ngOnInit(): void {
    this.loadServiceCatalogs();
  }

  public async loadServiceCatalogs(): Promise<void> {
    const activeStudio = this.studioStore.getActive();
    if (!activeStudio) return;
    try {
      this.serviceCatalogs = await this.serviceCatalogService.getAll(
        activeStudio.id,
      );
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  onDetails(id: string) {
    const selectedSC = this.serviceCatalogs.find((sc) => sc.id === id);
    this.router.navigate(['/admin/service-group', id], {
      state: {
        serviceCatalog: selectedSC,
      },
    });
  }

  onDelete(id: string, event: any) {
    event.stopPropagation();
    const sc = this.serviceCatalogs.find((e) => e.id === id);
    if (!sc) {
      this.notification.showGeneralError();
      return;
    }
    const d = this.matDialog.open(ConfirmationDialogComponent, {
      data: {
        title: this.transloco.translate(
          'Administration.Service.ServiceCatalog.Delete',
          { name: sc.name },
        ),
        description: 'Administration.Service.ServiceCatalog.DeleteDescription',
      },
    });
    d.afterClosed().subscribe(async (result) => {
      if (result) {
        try {
          await this.serviceCatalogService.delete(sc.studioId, id);
          this.notification.showDeleted();
          this.loadServiceCatalogs();
        } catch (err) {
          this.notification.showHttpErrorResponse(err);
        }
      }
    });
  }

  onEdit(id: string, event: any) {
    event.stopPropagation();
    const d = this.matDialog.open(ServiceCatalogCreateComponent, {
      data: {
        serviceCatalog: this.serviceCatalogs.find((sc) => sc.id === id),
      },
    });
    d.afterClosed().subscribe(async (closeResult: ServiceCatalog) => {
      if (closeResult) {
        try {
          await this.serviceCatalogService.update(closeResult);
          this.notification.showSaved();
          this.loadServiceCatalogs();
        } catch (err) {
          this.notification.showHttpErrorResponse(err);
        }
      }
    });
  }

  onCreate() {
    const dialog = this.matDialog.open(ServiceCatalogCreateComponent);
    dialog.afterClosed().subscribe(async (result: any) => {
      if (!result) return;
      try {
        await this.serviceCatalogService.create(result);
        this.notification.showSaved();
        this.loadServiceCatalogs();
      } catch (err) {
        this.notification.showHttpErrorResponse(err);
      }
    });
  }

  public async drop(event: any) {
    moveItemInArray(
      this.serviceCatalogs,
      event.previousIndex,
      event.currentIndex,
    );
    this.serviceCatalogs = this.serviceCatalogs.map((sc, index: number) => ({
      ...sc,
      sortOrder: index,
    }));
    await Promise.all(
      this.serviceCatalogs.map((sc) => this.serviceCatalogService.update(sc)),
    );
    this.notification.showSaved();
  }
}
