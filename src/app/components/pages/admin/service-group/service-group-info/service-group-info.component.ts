import { Component, inject, Input, OnInit } from '@angular/core';
import { AppModule } from '../../../../../app.module';
import { ServiceGroup } from '../../../../../models/service-group.model';
import { environment } from '../../../../../../environments/environment';
import { ServiceGroupService } from '../../../../../services/service-group.service';
import { NotificationService } from '../../../../../services/notification.service';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmationDialogComponent } from '../../../../ui/dialogs/confirmation/confirmation-dialog.component';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { QuillModule } from 'ngx-quill';
import { defer, firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-service-group-info',
  imports: [AppModule, QuillModule],
  templateUrl: './service-group-info.component.html',
  styleUrl: './service-group-info.component.scss',
})
export class ServiceGroupInfoComponent implements OnInit {
  private readonly serviceGroupService = inject(ServiceGroupService);
  private readonly notification = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly matDialog = inject(MatDialog);

  private _serviceGroupId!: string;
  @Input({ required: true }) set serviceGroupId(input: string) {
    this._serviceGroupId = input;
    this.mapServiceGroup();
  }
  get serviceGroupId() {
    return this._serviceGroupId;
  }
  @Input({ required: true }) serviceGroup!: ServiceGroup;
  @Input({ required: true }) serviceCatalogId!: string;

  previewMode: boolean = false;
  form!: FormGroup;

  public ngOnInit(): void {
    if (this.serviceCatalogId) this.createForm();
  }

  private createForm() {
    this.form = new FormGroup({
      name: new FormControl('', [Validators.required]),
      description: new FormControl('', [Validators.required]),
      sortOrder: new FormControl(0),
      serviceCatalogId: new FormControl(this.serviceCatalogId),
    });
  }

  private async mapServiceGroup() {
    const serviceGroup: ServiceGroup = await this.serviceGroupService.getById(
      this.serviceGroupId
    );
    this.serviceGroup = serviceGroup;
    this.form.patchValue(serviceGroup);
  }

  get serviceGroupImageUrl(): string {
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
      this.mapServiceGroup();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  async onSave() {
    try {
      const formData = new FormData();
      Object.entries(this.form.value).forEach(([key, value]) => {
        if (value instanceof File) {
          formData.append(key, value);
        } else {
          formData.append(key, (value as any) ?? '');
        }
      });

      let result;

      const payload = this.form.value;
      result = await this.serviceGroupService.update(
        this.serviceGroupId,
        payload
      );
      if (result) {
        this.notification.showSaved();
        this.form.markAsPristine();
      }
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
