import { DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { Location } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { ServiceCatalog } from '../../../../models/service-catalog.model';
import { ServiceGroup } from '../../../../models/service-group.model';
import { NotificationService } from '../../../../services/notification.service';
import { ServiceGroupService } from '../../../../services/service-group.service';
import { ConfirmationDialogComponent } from '../../../ui/dialogs/confirmation/confirmation-dialog.component';
import { ServiceListComponent } from '../service/service-list/service-list.component';
import { ServiceGroupInfoComponent } from './service-group-info/service-group-info.component';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatButtonModule } from '@angular/material/button';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { AppModule } from '../../../../app.module';
import { MatExpansionModule } from '@angular/material/expansion';
import { DeviceService } from '../../../../services/device.service';

@Component({
  selector: 'app-service-group',
  imports: [
    MatIconModule,
    ServiceListComponent,
    ServiceGroupInfoComponent,
    MatTabsModule,
    MatButtonModule,
    DragDropModule,
    TranslocoPipe,
    MatExpansionModule,
    AppModule,
  ],
  templateUrl: './service-group.component.html',
  styleUrl: './service-group.component.scss',
})
export class ServiceGroupComponent implements OnInit {
  private readonly serviceGroupService = inject(ServiceGroupService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  protected readonly location = inject(Location);
  private readonly notification = inject(NotificationService);
  private readonly matDialog = inject(MatDialog);
  private readonly deviceService = inject(DeviceService);
  private readonly transloco = inject(TranslocoService);

  mobile$ = this.deviceService.isMobile$;
  reorderMode: boolean = false;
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
    if (this.route.snapshot.queryParams?.['sgId']?.length) {
      this.selectedServiceGroupId = this.route.snapshot.queryParams?.['sgId'];
    }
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
        this.serviceCatalogId,
      );
      if (this.serviceGroups.length) {
        const foundInitial =
          this.selectedServiceGroupId?.length &&
          this.serviceGroups.some((e) => e.id === this.selectedServiceGroupId);
        if (!foundInitial) {
          this.selectedServiceGroupId = this.serviceGroups[0].id;
          this.updateSelectedSGIdToRoute();
        }
      }
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  onCreate() {
    this.router.navigateByUrl(
      `/admin/service-group-create?serviceCatalogId=${this.serviceCatalogId}`,
    );
  }

  public drop(event: any) {
    moveItemInArray(
      this.serviceGroups,
      event.previousIndex,
      event.currentIndex,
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
    const sg = this.serviceGroups.find((e) => e.id === id);
    if (!sg) {
      this.notification.showGeneralError();
      return;
    }
    const d = this.matDialog.open(ConfirmationDialogComponent, {
      data: {
        title: this.transloco.translate(
          'Administration.Service.ServiceGroup.Delete',
          { name: sg.name },
        ),
        description: 'Administration.Service.ServiceGroup.DeleteDescription',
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

  protected selectServiceGroup(id: string) {
    this.selectedServiceGroupId = id;
    this.updateSelectedSGIdToRoute();
  }

  private async updateSelectedSGIdToRoute() {
    return this.router.navigate([], {
      queryParams: { sgId: this.selectedServiceGroupId },
    });
  }

  protected goBack() {
    this.router.navigate(['/admin/service-catalog']);
  }
}
