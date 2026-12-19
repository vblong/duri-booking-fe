import { Component, effect, inject, input } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { TranslocoPipe } from '@jsverse/transloco';
import { StudioEmployeeImage } from '../../../../../models/studio-employee.model';
import { Studio } from '../../../../../models/studio.model';
import { ImageUrlPipe } from '../../../../../pipes/image-url.pipe';
import {
  StudioEmployeeService,
  UserRelationship,
} from '../../../../../services/studio-employee.service';
import { ImageViewerComponent } from '../../../../ui/image-viewer/image-viewer.component';

const COLLAPSED_IMAGE_LIMIT = 8;

@Component({
  selector: 'app-client-store-galery',
  imports: [ImageUrlPipe, TranslocoPipe],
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
  loading = false;

  get visibleEmployeeImages(): StudioEmployeeImage[] {
    return this.collapsed
      ? this.employeeImages.slice(0, COLLAPSED_IMAGE_LIMIT)
      : this.employeeImages;
  }

  get hasMoreImages(): boolean {
    return this.employeeImages.length > COLLAPSED_IMAGE_LIMIT;
  }

  get hiddenImageCount(): number {
    return Math.max(0, this.employeeImages.length - COLLAPSED_IMAGE_LIMIT);
  }

  constructor() {
    effect(() => {
      if (this.employees()?.length) this.loadEmployeeImages();
    });
  }

  private async loadEmployeeImages() {
    this.loading = true;
    this.employeeImages = [];
    try {
      const images: StudioEmployeeImage[] = [];
      for (const e of this.employees()) {
        const employeeImages: StudioEmployeeImage[] =
          await this.studioEmployeeService.getEmployeeImage(
            this.studio().id,
            e.relationShip.id,
          );
        images.push(...employeeImages);
      }
      this.employeeImages = images;
    } finally {
      this.loading = false;
    }
  }

  protected employeeName(relationShipId: string): string {
    const em = this.employees().find(
      (e) => e.relationShip.id === relationShipId,
    );
    if (em?.relationShip.alias?.length) return em.relationShip.alias;
    return em?.name ?? '';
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
