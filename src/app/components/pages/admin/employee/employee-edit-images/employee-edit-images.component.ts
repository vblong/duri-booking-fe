import { Component, effect, inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoPipe } from '@jsverse/transloco';
import { SYMBOL } from '../../../../../enum/symbol.enum';
import { Studio } from '../../../../../models/studio.model';
import { NotificationService } from '../../../../../services/notification.service';
import {
  StudioEmployeeService,
  UserRelationship,
} from '../../../../../services/studio-employee.service';
import { StudioStore } from '../../../../../services/studio.store';
import { FileSizePipe } from '../../../../../pipes/file-size.pipe';
import { StudioEmployeeImage } from '../../../../../models/studio-employee.model';
import { ImageUrlPipe } from '../../../../../pipes/image-url.pipe';
import { DeviceService } from '../../../../../services/device.service';
import { AsyncPipe } from '@angular/common';
import { ImageViewerComponent } from '../../../../ui/image-viewer/image-viewer.component';
import { DeleteConfirmationDialogComponent } from '../../../../ui/dialogs/delete-confirmation-dialog/delete-confirmation-dialog.component';
import { HasPermissionDirective } from '../../../../../directives/has-permission.directive';
import { StudioPermission } from '../../../../../guards/studio-role-permission.list';

interface FileUpload {
  file: File;
  status: 'waiting' | 'uploading' | 'done' | 'failed';
}

@Component({
  selector: 'app-employee-edit-images',
  imports: [
    MatDialogModule,
    TranslocoPipe,
    MatButtonModule,
    MatIconModule,
    FileSizePipe,
    ImageUrlPipe,
    AsyncPipe,
    HasPermissionDirective,
  ],
  templateUrl: './employee-edit-images.component.html',
  styleUrl: './employee-edit-images.component.scss',
})
export class EmployeeEditImagesComponent implements OnInit {
  StudioPermission = StudioPermission;
  SYMBOL = SYMBOL;

  private readonly dialog = inject(MatDialog);
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly studioEmployeeService = inject(StudioEmployeeService);
  private readonly studioStore = inject(StudioStore);
  private readonly noti = inject(NotificationService);
  private readonly deviceService = inject(DeviceService);

  mobile$ = this.deviceService.isMobile$;

  employee!: UserRelationship;
  employeeImages: StudioEmployeeImage[] = [];
  studio!: Studio;
  selectedFiles: FileUpload[] = [];

  get employeeName() {
    if (this.employee?.relationShip?.alias?.length)
      return this.employee.relationShip.alias;
    return this.employee.name;
  }

  get canUpload() {
    return this.selectedFiles.some((f) => f.status === 'waiting');
  }

  constructor() {
    effect(() => {
      const as = this.studioStore.getActive();
      if (!as) return;
      this.studio = as;
      this.loadData();
    });
  }

  public ngOnInit(): void {
    if (!this.dialogData?.employee) return;
    this.employee = this.dialogData?.employee;
  }

  private async loadData() {
    if (!this.employee) {
      this.noti.showGeneralError();
      return;
    }

    this.employeeImages = await this.studioEmployeeService.loadEmployeeImages(
      this.studio.id,
      this.employee.relationShip.id,
    );
  }

  public async onFileSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    this.selectedFiles = Array.from(input?.files ?? []).map((f) => ({
      file: f,
      status: 'waiting',
    }));
  }

  public onRemoveSelectedFile(index: number) {
    this.selectedFiles.splice(index, 1);
  }

  public async onUpload() {
    for (const f of this.selectedFiles) {
      try {
        f.status = 'uploading';
        const eImage = await this.studioEmployeeService.uploadEmployeeImage(
          this.studio.id,
          this.employee.relationShip.id,
          f.file,
        );
        f.status = 'done';
        this.employeeImages.push(eImage);
      } catch {
        f.status = 'failed';
      }
    }
  }

  public onOpenImage(index: number): void {
    const imageFiles: string[] = this.employeeImages.map((e) => e.image);
    this.dialog.open(ImageViewerComponent, {
      data: { images: imageFiles, index },
      panelClass: 'image-dialog',
      maxWidth: '95vw',
      maxHeight: '95vh',
    });
  }

  public onDeleteImage(file: StudioEmployeeImage) {
    const d = this.dialog.open(DeleteConfirmationDialogComponent);
    d.afterClosed().subscribe(async (result) => {
      try {
        if (result) {
          await this.studioEmployeeService.deleteEmployeeImage(
            this.studio.id,
            file.studioEmployeeId,
            file.id,
          );
          this.noti.showDeleted();
          this.employeeImages = this.employeeImages.filter(
            (e) => e.id !== file.id,
          );
          this.selectedFiles = [];
        }
      } catch (err) {
        this.noti.showHttpErrorResponse(err);
      }
    });
  }
}
