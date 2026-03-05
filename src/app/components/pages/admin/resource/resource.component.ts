import { Component, effect, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { TranslocoService } from '@jsverse/transloco';
import { AppModule } from '../../../../app.module';
import { Resource } from '../../../../models/resource.model';
import { Studio } from '../../../../models/studio.model';
import { TableColumn } from '../../../../models/tableColumn.model';
import { NotificationService } from '../../../../services/notification.service';
import { ResourceService } from '../../../../services/resource.service';
import { StudioStore } from '../../../../services/studio.store';
import { ConfirmationDialogComponent } from '../../../ui/dialogs/confirmation/confirmation-dialog.component';
import { ResourceCreateEditComponent } from './resource-create-edit/resource-create-edit.component';

@Component({
  selector: 'app-resource',
  imports: [AppModule],
  templateUrl: './resource.component.html',
  styleUrl: './resource.component.scss',
})
export class ResourceComponent {
  private readonly resourceService = inject(ResourceService);
  private readonly studioStore = inject(StudioStore);
  private readonly matDialog = inject(MatDialog);
  private readonly notification = inject(NotificationService);
  private readonly translocoService = inject(TranslocoService);

  displayedColumns: TableColumn[] = [
    {
      columnLabel: "Common.Name",
      property: 'name',
      span: 6,
    },
    {
      columnLabel: "Administration.Resource.Quantity",
      property: 'quantity',
      span: 5,
    },
    { columnLabel: '', property: 'actions', span: 1 },
  ]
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
    d.afterClosed().subscribe(() => this.loadData())
  }

  public onEdit() {
    if (this.selectedResource) {
      const d = this.matDialog.open(ResourceCreateEditComponent, {
        data: {
          resource: this.selectedResource,
          studio: this.studio,
        },
      });
      d.afterClosed().subscribe(() => this.loadData())
    }
  }

  public onDelete() {
    const d = this.matDialog.open(ConfirmationDialogComponent, {
      data: {
        title: this.translocoService.translate('Administration.Resource.Delete', { name: this.selectedResource?.name }),
        description: this.translocoService.translate('Administration.Resource.DeleteDescription')
      }
    })
    d.afterClosed().subscribe(async (result: boolean) => {
      if (result) {
        try {
          await this.resourceService.delete(this.studio.id, this.selectedResourceId)
          this.loadData()
        }
        catch (err: any) {
          this.notification.showHttpErrorResponse(err);
        }
      }
    });
  }
}
