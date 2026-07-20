import { Component, inject, input, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoPipe } from '@jsverse/transloco';
import { StudioEmployeeImage } from '../../../../../models/studio-employee.model';
import { Studio } from '../../../../../models/studio.model';
import { ImageUrlPipe } from '../../../../../pipes/image-url.pipe';
import { DeviceService } from '../../../../../services/device.service';
import {
  StudioEmployeeService,
  UserRelationship,
} from '../../../../../services/studio-employee.service';
import { ImageViewerComponent } from '../../../../ui/image-viewer/image-viewer.component';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-client-store-team-overview',
  imports: [
    MatIconModule,
    ImageUrlPipe,
    TranslocoPipe,
    MatButtonModule,
    MatIconModule,
  ],

  templateUrl: './client-store-team-overview.component.html',
  styleUrl: './client-store-team-overview.component.scss',
})
export class ClientStoreTeamOverviewComponent implements OnInit {
  private readonly studioEmployeeService = inject(StudioEmployeeService);
  private readonly dialog = inject(MatDialog);

  studio = input.required<Studio>();
  employees: UserRelationship[] = [];
  employeeImages: StudioEmployeeImage[] = [];
  collapsed = true;

  public ngOnInit(): void {
    if (this.studio()) {
      this.loadEmployees();
    }
  }

  private async loadEmployees() {
    this.employees = await this.studioEmployeeService.getByStudioId(
      this.studio().id,
    );
    this.loadEmployeeImages();
  }

  private async loadEmployeeImages() {
    this.employeeImages = [];
    for (const e of this.employees) {
      const images: StudioEmployeeImage[] =
        await this.studioEmployeeService.getEmployeeImage(
          this.studio().id,
          e.relationShip.id,
        );
      this.employeeImages.push(...images);
    }
  }

  protected employeeName(relationShipId: string) {
    const em = this.employees.find((e) => e.relationShip.id === relationShipId);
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
