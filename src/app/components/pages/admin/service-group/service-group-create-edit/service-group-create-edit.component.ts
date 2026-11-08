import { Location } from '@angular/common';
import { Component, effect, inject, OnInit } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from '../../../../../../environments/environment';
import { readFileAsDataURL } from '../../../../../helper/file.helper';
import { ServiceGroup } from '../../../../../models/service-group.model';
import { NotificationService } from '../../../../../services/notification.service';
import { ServiceGroupService } from '../../../../../services/service-group.service';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TranslocoModule } from '@jsverse/transloco';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { StudioStore } from '../../../../../services/studio.store';
import { Studio } from '../../../../../models/studio.model';

@Component({
  selector: 'app-service-group-create-edit',
  imports: [
    MatIconModule,
    MatButtonModule,
    TranslocoModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  templateUrl: './service-group-create-edit.component.html',
  styleUrl: './service-group-create-edit.component.scss',
})
export class ServiceGroupCreateEditComponent implements OnInit {
  private readonly serviceGroupService = inject(ServiceGroupService);
  protected readonly location = inject(Location);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly notification = inject(NotificationService);
  private readonly studioStore = inject(StudioStore);

  studio!: Studio;
  form!: FormGroup;
  imageForm!: FormControl;
  serviceCatalogId: string = '';
  serviceGroupId: string = '';
  editMode = false;
  imagePreviewUrl!: string | ArrayBuffer | null;
  constructor() {
    effect(() => {
      const as = this.studioStore.getActive();
      if (as) this.studio = as;
    });
  }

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
      description: new FormControl(''),
      sortOrder: new FormControl(0),
      serviceCatalogId: new FormControl(this.serviceCatalogId),
    });
    this.imageForm = new FormControl(null);
  }

  async mapServiceGroup() {
    if (!this.studio) {
      this.notification.showGeneralError();
      return;
    }
    const serviceGroup: ServiceGroup = await this.serviceGroupService.getById(
      this.studio.id,
      this.serviceGroupId,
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
      try {
        this.imagePreviewUrl = await readFileAsDataURL(file);
      } catch (err) {
        this.notification.show(
          "Can't load image",
          '',
          10000,
          'vui-notification-error',
        );
        throw new Error(err as any);
      }
    }
  }

  async onSave() {
    try {
      if (!this.studio) {
        this.notification.showGeneralError();
        return;
      }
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
          this.studio.id,
          this.serviceGroupId,
          payload,
        );
      } else {
        result = await this.serviceGroupService.create(
          this.studio.id,
          formData,
        );
        if (result?.id) {
          const sgId = result?.id;
          const scId = result?.serviceCatalogId;
          this.router.navigateByUrl(
            `/admin/service-group/${scId}?sgId=${sgId}`,
          );
        } else this.location.back();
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
      if (!this.studio) {
        this.notification.showGeneralError();
        return;
      }
      const formData = new FormData();
      formData.append('image', this.imageForm.value);
      await this.serviceGroupService.changeImage(
        this.studio.id,
        this.serviceGroupId,
        formData,
      );
      this.imageForm.markAsPristine();
      this.notification.showSaved();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
