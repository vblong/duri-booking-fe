import { Component, effect, inject, Input, OnInit } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { QuillModule } from 'ngx-quill';
import { environment } from '../../../../../../environments/environment';
import { ServiceGroup } from '../../../../../models/service-group.model';
import { ImageService } from '../../../../../services/image.service';
import { NotificationService } from '../../../../../services/notification.service';
import { ServiceGroupService } from '../../../../../services/service-group.service';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TranslocoPipe } from '@jsverse/transloco';
import { StudioStore } from '../../../../../services/studio.store';
import { Studio } from '../../../../../models/studio.model';
import { HasPermissionDirective } from '../../../../../directives/has-permission.directive';
import { StudioPermission } from '../../../../../guards/studio-role-permission.list';
import { StudioRolePermissionService } from '../../../../../services/studio-role-permission.service';

@Component({
  selector: 'app-service-group-info',
  imports: [
    QuillModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    TranslocoPipe,
    HasPermissionDirective,
  ],
  templateUrl: './service-group-info.component.html',
  styleUrl: './service-group-info.component.scss',
})
export class ServiceGroupInfoComponent implements OnInit {
  StudioPermission = StudioPermission;
  private readonly serviceGroupService = inject(ServiceGroupService);
  private readonly notification = inject(NotificationService);
  private readonly imageService = inject(ImageService);
  private readonly studioStore = inject(StudioStore);
  private readonly studioRolePermissionService = inject(
    StudioRolePermissionService,
  );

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
  studio!: Studio;

  constructor() {
    effect(() => {
      const as = this.studioStore.getActive();
      if (as) this.studio = as;
    });
  }

  public ngOnInit(): void {
    if (this.serviceCatalogId) this.createForm();
  }

  private async createForm() {
    this.form = new FormGroup({
      name: new FormControl('', [Validators.required]),
      description: new FormControl(''),
      sortOrder: new FormControl(0),
      serviceCatalogId: new FormControl(this.serviceCatalogId),
    });

    if (
      !(await this.studioRolePermissionService.hasPermission(
        StudioPermission.SERVICE_MANAGE,
      ))
    ) {
      this.form.disable();
    }
  }

  private async mapServiceGroup() {
    if (!this.studio) {
      const as = this.studioStore.getActive();
      if (as) this.studio = as;
    }
    const serviceGroup: ServiceGroup = await this.serviceGroupService.getById(
      this.studio.id,
      this.serviceGroupId,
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
      const compressedFile = await this.imageService.resizeImage(file);
      await this.saveImage(serviceGroupId, compressedFile);
    }
  }

  private async saveImage(serviceGroupId: string, image: File) {
    try {
      if (!this.studio) {
        this.notification.showGeneralError();
        return;
      }
      const formData = new FormData();
      formData.append('image', image);
      await this.serviceGroupService.changeImage(
        this.studio.id,
        serviceGroupId,
        formData,
      );
      this.notification.showSaved();
      await this.mapServiceGroup();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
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

      let result;

      const payload = this.form.value;
      result = await this.serviceGroupService.update(
        this.studio.id,
        this.serviceGroupId,
        payload,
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
