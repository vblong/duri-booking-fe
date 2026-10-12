import { Component, effect, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { Resource } from '../../../../models/resource.model';
import { Studio } from '../../../../models/studio.model';
import { TableColumn } from '../../../../models/tableColumn.model';
import { NotificationService } from '../../../../services/notification.service';
import { ResourceService } from '../../../../services/resource.service';
import { StudioStore } from '../../../../services/studio.store';
import { ConfirmationDialogComponent } from '../../../ui/dialogs/confirmation/confirmation-dialog.component';
import { ResourceCreateEditComponent } from './resource-create-edit/resource-create-edit.component';
import { HasPermissionDirective } from '../../../../directives/has-permission.directive';
import { StudioPermission } from '../../../../guards/studio-role-permission.list';

@Component({
  selector: 'app-resource',
  imports: [
    TranslocoModule,
    MatMenuModule,
    MatIconModule,
    MatButtonModule,
    HasPermissionDirective,
  ],
  templateUrl: './resource.component.html',
  styleUrl: './resource.component.scss',
})
export class ResourceComponent {
  StudioPermission = StudioPermission;
  private readonly resourceService = inject(ResourceService);
  private readonly studioStore = inject(StudioStore);
  private readonly matDialog = inject(MatDialog);
  private readonly notification = inject(NotificationService);
  private readonly translocoService = inject(TranslocoService);

  displayedColumns: TableColumn[] = [
    {
      columnLabel: 'Common.Name',
      property: 'name',
      span: 6,
    },
    {
      columnLabel: 'Administration.Resource.Quantity',
      property: 'quantity',
      span: 5,
    },
    { columnLabel: '', property: 'actions', span: 1 },
  ];
  studio!: Studio;
  resources: Resource[] = [];
  selectedResourceId: number = -1;

  get selectedResource() {
    return this.resources.find((e) => e.id === this.selectedResourceId);
  }

  constructor() {
    effect(() => {
      const as = this.studioStore.getActive();
      if (as) {
        this.studio = as;
        this.loadData();
      }
    });
  }

  private async loadData() {
    this.resources = await this.resourceService.getByStudio(this.studio.id);
  }

  public onCreate() {
    const d = this.matDialog.open(ResourceCreateEditComponent);
    d.afterClosed().subscribe(() => this.loadData());
  }

  public onEdit() {
    if (this.selectedResource) {
      const d = this.matDialog.open(ResourceCreateEditComponent, {
        data: {
          resource: this.selectedResource,
          studio: this.studio,
        },
      });
      d.afterClosed().subscribe(() => this.loadData());
    }
  }

  public onDelete() {
    const d = this.matDialog.open(ConfirmationDialogComponent, {
      data: {
        title: this.translocoService.translate(
          'Administration.Resource.Delete',
          { name: this.selectedResource?.name },
        ),
        description: this.translocoService.translate(
          'Administration.Resource.DeleteDescription',
        ),
      },
    });
    d.afterClosed().subscribe(async (result: boolean) => {
      if (result) {
        try {
          await this.resourceService.delete(
            this.studio.id,
            this.selectedResourceId,
          );
          this.loadData();
        } catch (err: any) {
          this.notification.showHttpErrorResponse(err);
        }
      }
    });
  }
}
