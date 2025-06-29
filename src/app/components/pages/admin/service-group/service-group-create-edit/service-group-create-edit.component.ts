import { Component, inject, OnInit } from '@angular/core';
import { AppModule } from '../../../../../app.module';
import { Location } from '@angular/common';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ServiceGroupService } from '../../../../../services/service-group.service';
import { ActivatedRoute, Router } from '@angular/router';
import { readFileAsDataURL } from '../../../../../helper/file.helper';
import { NotificationService } from '../../../../../services/notification.service';
import { ServiceGroup } from '../../../../../models/service-group.model';
import { environment } from '../../../../../../environments/environment';

@Component({
  selector: 'app-service-group-create-edit',
  imports: [AppModule],
  templateUrl: './service-group-create-edit.component.html',
  styleUrl: './service-group-create-edit.component.scss',
})
export class ServiceGroupCreateEditComponent implements OnInit {
  serviceGroupService = inject(ServiceGroupService);
  location = inject(Location);
  route = inject(ActivatedRoute);
  router = inject(Router);
  notification = inject(NotificationService);

  form!: FormGroup;
  imageForm!: FormControl;
  serviceCatalogId: string = '';
  serviceGroupId: string = '';
  editMode = false;
  imagePreviewUrl!: string | ArrayBuffer | null;

  public ngOnInit(): void {
    this.serviceCatalogId =
      this.route.snapshot?.queryParams['serviceCatalogId'] ?? '';
    this.serviceGroupId =
      this.route.snapshot?.queryParams['serviceGroupId'] ?? '';
    if (this.serviceCatalogId === '') {
      this.router.navigate(['/admin']);
      this.notification.show('Service Catalog not provided');
      return;
    }
    this.editMode = this.serviceGroupId.length > 0;
    if (this.serviceCatalogId) this.createForm();
    if (this.serviceGroupId) this.mapServiceGroup();
  }

  createForm() {
    this.form = new FormGroup({
      name: new FormControl('', [Validators.required]),
      description: new FormControl('', [Validators.required]),
      sortOrder: new FormControl(0),
      serviceCatalogId: new FormControl(this.serviceCatalogId),
    });
    this.imageForm = new FormControl(null);
  }

  async mapServiceGroup() {
    const serviceGroup: ServiceGroup = await this.serviceGroupService.getById(
      this.serviceGroupId
    );
    this.form.patchValue(serviceGroup);
    if (serviceGroup?.image)
      this.imagePreviewUrl = `${environment.apiUrl}uploads/${serviceGroup.image}`;
  }

  async onFileSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      this.imageForm.patchValue(file);
      this.imageForm?.updateValueAndValidity();
      this.imageForm?.markAsDirty();
      console.log('now', this.imageForm.value);
      try {
        this.imagePreviewUrl = await readFileAsDataURL(file);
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
      formData.append('image', this.imageForm.value);

      let result;

      if (this.editMode) {
        const payload = this.form.value;
        delete payload['image'];
        result = await this.serviceGroupService.update(
          this.serviceGroupId,
          payload
        );
      } else {
        this.location.back();
        result = await this.serviceGroupService.create(formData);
      }
      if (result) {
        this.notification.showSaved();
      }
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  async onSaveImage() {
    try {
      const formData = new FormData();
      formData.append('image', this.imageForm.value);
      await this.serviceGroupService.changeImage(this.serviceGroupId, formData);
      this.imageForm.markAsPristine();
      this.notification.showSaved();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
