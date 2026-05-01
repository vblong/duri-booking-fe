import {
  AfterViewChecked,
  ChangeDetectorRef,
  Component,
  ElementRef,
  inject,
  Input,
  ViewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { environment } from '../../../../../../../../environments/environment';
import { Constants } from '../../../../../../../constants';
import {
  ClientServiceCatalog,
  ClientServiceGroup,
} from '../../../../../../../models/client-service.model';
import { ClientBookingStore } from '../../../../../../../services/client-booking.store';
import { InformationDialogComponent } from '../../../../../../ui/dialogs/information/information-dialog/information-dialog.component';
import { ServiceSelectionServiceComponent } from '../service-selection-service/service.component';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-service-selection-service-group',
  imports: [MatButtonModule, ServiceSelectionServiceComponent, TranslocoPipe],
  templateUrl: './service-group.component.html',
  styleUrl: './service-group.component.scss',
})
export class ServiceSelectionServiceGroupComponent implements AfterViewChecked {
  EXCERPT_LENGTH = 50;
  private readonly clientBookingStore = inject(ClientBookingStore);
  private readonly matDialog = inject(MatDialog);
  private readonly cdr = inject(ChangeDetectorRef);

  @ViewChild('excerptDescription')
  excerptDescription!: ElementRef<HTMLDivElement>;

  @Input() serviceCatalog: ClientServiceCatalog | null = null;
  @Input() serviceGroup: ClientServiceGroup | null = null;

  selectedServiceId: string | null = null;
  isDescriptionTruncated: boolean = false;

  get serviceGroupImage() {
    if (this.serviceGroup?.image) {
      return `${environment.apiUrl}uploads/${this.serviceGroup.image}`;
    }
    return Constants.PLACEHOLDER_IMAGE_URL;
  }

  get servicesChosen() {
    if (!this.serviceGroup) return 0;
    const sc =
      this.clientBookingStore
        .currentServiceCatalogs()
        .find((sc) => sc.id === this.serviceCatalog?.id) ?? null;
    const sg =
      sc?.serviceGroups?.find((sg) => sg.id === this.serviceGroup?.id) ?? null;
    return sg?.services?.filter((s) => s.selected)?.length ?? 0 > 0;
  }

  get minPrice() {
    return this.serviceGroup?.services.reduce(
      (val, curr) => Math.min(curr.price, val),
      99999999,
    );
  }

  get sortedServices() {
    if (!this.serviceGroup) return [];
    const sorted = this.serviceGroup.services.slice();
    sorted.sort((a, b) => a.sortOrder - b.sortOrder);
    return sorted;
  }

  get plainTextDescription() {
    if (!this.serviceGroup?.description) return '';
    const div = document.createElement('div');
    div.innerHTML = this.serviceGroup.description;
    return div.textContent || div.innerText || '';
  }

  public ngAfterViewChecked(): void {
    if (this.excerptDescription?.nativeElement) {
      const container = this.excerptDescription.nativeElement;
      this.isDescriptionTruncated =
        container.scrollHeight > container.clientHeight;
      this.cdr.detectChanges();
    }
  }

  onViewDescription() {
    this.matDialog.open(InformationDialogComponent, {
      data: {
        title: this.serviceGroup?.name,
        description: this.serviceGroup?.description,
        image: this.serviceGroup?.image,
      },
      width: '80vw',
    });
  }
}
