import { Component, effect, inject, OnInit } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { Resource } from '../../../../../../models/resource.model';
import { ServiceResource } from '../../../../../../models/service-resource.model';
import { Service } from '../../../../../../models/service.model';
import { Studio } from '../../../../../../models/studio.model';
import { TableColumn } from '../../../../../../models/tableColumn.model';
import { NotificationService } from '../../../../../../services/notification.service';
import { ResourceService } from '../../../../../../services/resource.service';
import { ServiceResourceService } from '../../../../../../services/service-resource.service';
import { StudioStore } from '../../../../../../services/studio.store';
import { ConfirmationDialogComponent } from '../../../../../ui/dialogs/confirmation/confirmation-dialog.component';

@Component({
  selector: 'app-service-edit-resource',
  imports: [
    TranslocoPipe,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    FormsModule,
    ReactiveFormsModule,
    MatIconModule,
  ],
  templateUrl: './service-edit-resource.component.html',
  styleUrl: './service-edit-resource.component.scss',
})
export class ServiceEditResourceComponent implements OnInit {
  private readonly resourceService = inject(ResourceService);
  private readonly serviceResourceService = inject(ServiceResourceService);
  private readonly studioStore = inject(StudioStore);
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly notification = inject(NotificationService);
  private readonly matDialog = inject(MatDialog);
  private readonly transloco = inject(TranslocoService);

  service!: Service;
  resources: Resource[] = [];
  serviceResource: ServiceResource[] = [];
  studio!: Studio;
  newMode: boolean = false;

  newResourceId: number = -1;
  newResourceQuantity: number = 1;
  newResourceHint: boolean = false;

  formGroupDict: { [key: number]: FormGroup } = {};

  displayedColumns: TableColumn[] = [
    { columnLabel: 'Common.Name', property: 'name', span: 5 },
    {
      columnLabel: 'Administration.Resource.Quantity',
      property: 'quantity',
      span: 5,
    },
    { columnLabel: '', property: 'actions', span: 2 },
  ];

  editingSrId: number = -1;
  editingSrQuantity: number = 1;

  changes: { [key: number]: number } = {};

  get newResourceAvailable() {
    const selectedResource = this.resources.find(
      (e) => e.id === this.newResourceId,
    );
    return selectedResource?.quantity || -1;
  }

  get addableResources() {
    const existingIds = new Set(this.serviceResource.map((e) => e.resourceId));
    return this.resources.filter((e) => !existingIds.has(e.id));
  }

  constructor() {
    effect(() => {
      const as = this.studioStore.getActive();
      if (as) {
        this.studio = as;
        this.loadResources();
        this.service = this?.dialogData?.service;
        if (this.studio && this.service) {
          this.loadServiceResources();
        }
      }
    });
  }

  public ngOnInit(): void {
    this.service = this?.dialogData?.service;
    this.createForm();
  }

  private createForm() {
    for (let res of this.resources) {
      this.formGroupDict[res.id] = new FormGroup({
        studioId: new FormControl(this.studio.id, [Validators.required]),
        serviceId: new FormControl(this.service.id, [Validators.required]),
        resourceId: new FormControl(res.id, [Validators.required]),
        quantity: new FormControl(0, [Validators.required]),
      });
    }
  }

  public setChanges(key: number, quantity: number) {
    this.changes[key] = quantity;
  }

  private async loadResources() {
    this.resources = await this.resourceService.getByStudio(this.studio.id);
    this.createForm();
  }

  private async loadServiceResources() {
    this.serviceResource = await this.serviceResourceService.getByStudioService(
      this.studio.id,
      this.service.id,
    );
  }

  public getResource(id: number) {
    return this.resources.find((e) => e.id === id);
  }

  public async onSave() {
    try {
      await this.serviceResourceService.update(
        this.editingSrId,
        this.studio.id,
        this.editingSrQuantity,
      );
      this.editingSrId = -1;
      this.editingSrQuantity = 1;
      this.notification.showSaved();
      await this.loadServiceResources();
    } catch (err: any) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  public onDelete(srId: number) {
    try {
      const theSr = this.serviceResource.find((e) => e.id === srId);
      const resource = this.resources.find((e) => e.id === theSr?.resourceId);
      const d = this.matDialog.open(ConfirmationDialogComponent, {
        data: {
          title: this.transloco.translate(
            'Administration.Service.Delete.Resource.Title',
            { name: resource?.name },
          ),
        },
      });
      d.afterClosed().subscribe(async (result: boolean) => {
        if (result) {
          try {
            await this.serviceResourceService.delete(srId, this.studio.id);
            this.notification.showDeleted();
            await this.loadServiceResources();
          } catch (err: any) {
            this.notification.showHttpErrorResponse(err);
          }
        }
      });
    } catch (err: any) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  public async onCreate() {
    try {
      await this.serviceResourceService.create(
        this.studio.id,
        this.service.id,
        this.newResourceId,
        this.newResourceQuantity,
      );
      this.newResourceId = -1;
      this.newResourceQuantity = 1;
      await this.loadServiceResources();
      this.newMode = false;
      this.notification.showSaved();
    } catch (err: any) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  public getMaxAvailableQuantity(resourceId: number) {
    const resource = this.resources.find((e) => e.id === resourceId);
    return resource?.quantity || 0;
  }
}
