import { Component, inject, Input } from '@angular/core';
import { AppModule } from '../../../../../app.module';
import { ServiceGroup } from '../../../../../models/service-group.model';
import { environment } from '../../../../../../environments/environment';
import { ServiceGroupService } from '../../../../../services/service-group.service';
import { NotificationService } from '../../../../../services/notification.service';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmationDialogComponent } from '../../../../ui/dialogs/confirmation/confirmation-dialog.component';

@Component({
  selector: 'app-service-group-info',
  imports: [AppModule],
  templateUrl: './service-group-info.component.html',
  styleUrl: './service-group-info.component.scss',
})
export class ServiceGroupInfoComponent {
  private readonly serviceGroupService = inject(ServiceGroupService);
  private readonly notification = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly matDialog = inject(MatDialog);

  @Input({ required: true }) serviceGroup!: ServiceGroup;
  @Input({ required: true }) serviceCatalogId!: string;

  getServiceGroupImageUrl(): string {
    const img = this.serviceGroup?.image;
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
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  onEdit(id: string) {
    this.router.navigateByUrl(
      `/admin/service-group-create?serviceCatalogId=${this.serviceCatalogId}&serviceGroupId=${id}`
    );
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
        } catch (err) {
          this.notification.showHttpErrorResponse(err);
        }
      }
    });
  }
}
