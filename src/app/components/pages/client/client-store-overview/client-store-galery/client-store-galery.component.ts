import { Component, effect, inject, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoPipe } from '@jsverse/transloco';
import { StudioEmployeeImage } from '../../../../../models/studio-employee.model';
import { Studio } from '../../../../../models/studio.model';
import { ImageUrlPipe } from '../../../../../pipes/image-url.pipe';
import {
  StudioEmployeeService,
  UserRelationship,
} from '../../../../../services/studio-employee.service';
import { ImageViewerComponent } from '../../../../ui/image-viewer/image-viewer.component';

@Component({
  selector: 'app-client-store-galery',
  imports: [
    MatIconModule,
    ImageUrlPipe,
    TranslocoPipe,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './client-store-galery.component.html',
  styleUrl: './client-store-galery.component.scss',
})
export class ClientStoreGaleryComponent {
  private readonly studioEmployeeService = inject(StudioEmployeeService);
  private readonly dialog = inject(MatDialog);

  studio = input.required<Studio>();
  employees = input.required<UserRelationship[]>();
  employeeImages: StudioEmployeeImage[] = [];
  collapsed = true;

  constructor() {
    effect(() => {
      if (this.employees()?.length) this.loadEmployeeImages();
    });
  }

  private async loadEmployeeImages() {
    this.employeeImages = [];
    for (const e of this.employees()) {
      const images: StudioEmployeeImage[] =
        await this.studioEmployeeService.getEmployeeImage(
          this.studio().id,
          e.relationShip.id,
        );
      this.employeeImages.push(...images);
    }
  }

  protected employeeName(relationShipId: string) {
    const em = this.employees().find(
      (e) => e.relationShip.id === relationShipId,
    );
    if (em?.relationShip?.alias?.length) return em?.relationShip?.alias;
    return em?.name;
  }

  public onOpenImage(index: number): void {
    const imageFiles = this.employeeImages.map((e) => e.image);
    this.dialog.open(ImageViewerComponent, {
      data: { images: imageFiles, index },
      panelClass: 'image-dialog',
      maxWidth: '95vw',
      maxHeight: '95vh',
    });
  }
}
