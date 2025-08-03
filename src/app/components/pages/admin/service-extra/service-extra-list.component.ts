import { Component, inject, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppModule } from '../../../../app.module';
import { ServiceExtra } from '../../../../models/service-extra.model';
import { Service } from '../../../../models/service.model';
import { ServiceExtraService } from '../../../../services/service-extra.service';
import { MatDialog } from '@angular/material/dialog';
import { ServiceExtraCreateComponent } from './service-extra-create/service-extra-create.component';
import { NotificationService } from '../../../../services/notification.service';
import { SYMBOL } from '../../../../enum/symbol.enum';
import { TimeFormatPipePipe } from '../../../../pipes/time-format-pipe.pipe';
import { ConfirmationDialogComponent } from '../../../ui/dialogs/confirmation/confirmation-dialog.component';
import { ServiceExtraEditComponent } from './service-extra-edit/service-extra-edit.component';
import { TableColumn } from '../../../../models/tableColumn.model';
import { moveItemInArray } from '@angular/cdk/drag-drop';

@Component({
  selector: 'app-admin-service-extra-list',
  imports: [AppModule, TimeFormatPipePipe],
  standalone: true,
  templateUrl: './service-extra-list.component.html',
  styleUrl: './service-extra-list.component.scss',
})
export class ServiceExtraListComponent {
  private readonly serviceExtraService = inject(ServiceExtraService);
  private readonly router = inject(Router);
  private readonly matDialog = inject(MatDialog);
  private readonly notification = inject(NotificationService);

  SYMBOL = SYMBOL;

  _service!: Service;
  @Input() set service(param: Service) {
    this._service = param;
    if (this.service) this.loadServiceExtras();
  }
  get service() {
    return this._service;
  }

  displayedColumns: TableColumn[] = [
    { property: 'name', columnLabel: 'Name', span: 3 },
    { property: 'price', columnLabel: 'Price', span: 1 },
    { property: 'durationInMinutes', columnLabel: 'Duration', span: 2 },
    { property: 'active', columnLabel: 'Enable', span: 1 },
    { property: 'internal', columnLabel: 'Internal', span: 1 },
    { property: 'actions', columnLabel: '', span: 3 },
  ];

  serviceExtras: ServiceExtra[] = [];

  private async loadServiceExtras() {
    this.serviceExtras =
      await this.serviceExtraService.getServiceExtraByServiceId(
        this.service.id
      );
  }

  public onCreate() {
    const dialog = this.matDialog.open(ServiceExtraCreateComponent, {
      data: {
        serviceId: this.service.id,
      },
      width: '800px',
      height: '600px',
    });
    dialog.afterClosed().subscribe((result) => {
      if (result) {
        this.notification.showSaved();
        this.loadServiceExtras();
      }
    });
  }

  public onEdit(id: string) {
    const serviceExtra = this.serviceExtras.find((e) => e.id === id);
    if (!serviceExtra) {
      this.notification.show(
        'An error occured',
        '',
        2000,
        'vui-notification-warning'
      );
      return;
    }
    const dialog = this.matDialog.open(ServiceExtraEditComponent, {
      data: {
        serviceExtra: serviceExtra,
      },
      width: '800px',
      height: '600px',
    });
    dialog.afterClosed().subscribe((result) => {
      if (result) {
        this.notification.showSaved();
        this.loadServiceExtras();
      }
    });
  }

  public onDelete(id: string) {
    const d = this.matDialog.open(ConfirmationDialogComponent, {
      data: {
        title: 'Delete service extra',
        description: 'Are you sure you want to delete? ',
      },
    });
    d.afterClosed().subscribe(async (result) => {
      if (result) {
        try {
          await this.serviceExtraService.delete(id);
          this.notification.showDeleted();
          this.loadServiceExtras();
        } catch (err) {
          this.notification.showHttpErrorResponse(err);
        }
      }
    });
  }

  public async drop(event: any) {
    try {
      moveItemInArray(
        this.serviceExtras,
        event.previousIndex,
        event.currentIndex
      );
      this.serviceExtras = this.serviceExtras.map((sc, index: number) => ({
        ...sc,
        sortOrder: index,
      }));
      await Promise.all(
        this.serviceExtras.map((s) => this.serviceExtraService.update(s))
      );
      this.notification.showSaved();
      this.loadServiceExtras();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
