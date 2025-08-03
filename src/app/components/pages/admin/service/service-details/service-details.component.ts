import { Component, inject, Input, OnInit } from '@angular/core';
import { AppModule } from '../../../../../app.module';
import { Location } from '@angular/common';
import { ServiceService } from '../../../../../services/service.service';
import { Service } from '../../../../../models/service.model';
import { ActivatedRoute } from '@angular/router';
import { NotificationService } from '../../../../../services/notification.service';
import { SYMBOL } from '../../../../../enum/symbol.enum';
import { TimeFormatPipePipe } from '../../../../../pipes/time-format-pipe.pipe';
import { getImageURLByFilename } from '../../../../../helper/file.helper';
import { MatDialog } from '@angular/material/dialog';
import { ServiceEditComponent } from '../../service/service-edit/service-edit.component';
import { ConfirmationDialogComponent } from '../../../../ui/dialogs/confirmation/confirmation-dialog.component';
import { ServiceExtraListComponent } from '../../service-extra/service-extra-list.component';

@Component({
  selector: 'app-service-details',
  imports: [AppModule, TimeFormatPipePipe, ServiceExtraListComponent],
  templateUrl: './service-details.component.html',
  styleUrl: './service-details.component.scss',
})
export class ServiceDetailsComponent implements OnInit {
  public readonly location = inject(Location);
  private readonly serviceService = inject(ServiceService);
  private readonly route = inject(ActivatedRoute);
  private readonly notification = inject(NotificationService);
  private readonly matDialog = inject(MatDialog);

  SYMBOL = SYMBOL;

  service!: Service;
  @Input({ required: true }) serviceId!: string;
  public ngOnInit(): void {
    if (!this.serviceId) {
      if (this.route.snapshot.params?.['id']) {
        this.serviceId = this.route.snapshot.params['id'];
      }
    }

    if (!this.serviceId) {
      this.notification.show('Service id must be provided');
      this.location.back();
      return;
    }
    this.loadService();
  }

  private async loadService(): Promise<void> {
    this.service = await this.serviceService.getByid(this.serviceId);
  }

  public getImageUrl(filename: string) {
    return getImageURLByFilename(filename);
  }

  public onEdit() {
    if (!this.service) {
      this.notification.show(
        'An error has occured',
        '',
        2000,
        'vui-notification-error'
      );
      return;
    }
    const dialog = this.matDialog.open(ServiceEditComponent, {
      data: {
        service: this.service,
      },
      width: '800px',
      height: '600px',
    });
    dialog.afterClosed().subscribe((result) => {
      if (result) {
        this.notification.showSaved();
        this.loadService();
      }
    });
  }

  public onDelete() {
    const d = this.matDialog.open(ConfirmationDialogComponent, {
      data: {
        title: 'Delete service',
        description:
          'All service extras will be deleted! Are you sure you want to delete? ',
      },
    });
    d.afterClosed().subscribe(async (result) => {
      if (result) {
        try {
          await this.serviceService.delete(this.serviceId);
          this.notification.showDeleted();
          this.location.back();
        } catch (err) {
          this.notification.showHttpErrorResponse(err);
        }
      }
    });
  }

  async onFileSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      const service = this.service;
      if (!service) {
        this.notification.show(
          'Service must be provided',
          '',
          2000,
          'vui-notification-warning'
        );
        return;
      }

      try {
        await this.changeImage(file);
        this.notification.showSaved();
        this.loadService();
      } catch (err) {
        this.notification.show(
          "Can't load image",
          '',
          10000,
          'vui-notification-error'
        );
        return Promise.reject(new Error(err as any));
      }
    }
  }

  private async changeImage(image: File): Promise<void> {
    try {
      const formData = new FormData();
      formData.append('image', image);
      await this.serviceService.changeImage(this.service.id, formData);
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
