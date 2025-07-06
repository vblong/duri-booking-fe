import { Location } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { AppModule } from '../../../../app.module';
import { ServiceGroupService } from '../../../../services/service-group.service';
import { ActivatedRoute, Router } from '@angular/router';
import { NotificationService } from '../../../../services/notification.service';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmationDialogComponent } from '../../../ui/dialogs/confirmation/confirmation-dialog.component';
import { ServiceGroup } from '../../../../models/service-group.model';
import { environment } from '../../../../../environments/environment';
import { ServiceListComponent } from '../service/service-list/service-list.component';

@Component({
  selector: 'app-service-group',
  imports: [AppModule, ServiceListComponent],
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

  serviceCatalogId: string = '';
  serviceGroups: ServiceGroup[] = [];
  displayedColumns = ['name', 'image', 'updatedAt', 'actions'];

  readonly panelOpenState = signal(false);

  public ngOnInit(): void {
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
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  getServiceGroupImageUrl(id: string): string {
    const img = this.serviceGroups.find((e) => e.id === id)?.image;
    if (!img) return '';
    return `${environment.apiUrl}uploads/${img}`;
  }

  async onFileSelected(event: Event, serviceGroupId: string): Promise<void> {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      await this.saveImage(serviceGroupId, file);
    }
  }

  private async saveImage(serviceGroupId: string, image: File) {
    try {
      const formData = new FormData();
      formData.append('image', image);
      await this.serviceGroupService.changeImage(serviceGroupId, formData);
      this.notification.showSaved();
      this.loadServiceGroups();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  onReadMore(serviceGroupId: string) {
    const content = document.getElementById(`content-${serviceGroupId}`);
    const toggleBtn = document.getElementById(
      `collapsed-button-${serviceGroupId}`
    );
    if (!content) return;
    content.classList.toggle('collapsed');
    if (!toggleBtn) return;
    toggleBtn.innerText = content.classList.contains('collapsed')
      ? 'See more'
      : 'See less';
  }

  onCreate() {
    this.router.navigateByUrl(
      `/admin/service-group-create?serviceCatalogId=${this.serviceCatalogId}`
    );
  }

  onEdit(id: string) {
    this.router.navigateByUrl(
      `/admin/service-group-create?serviceCatalogId=${this.serviceCatalogId}&serviceGroupId=${id}`
    );
  }

  onDetails(id: string) {}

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
