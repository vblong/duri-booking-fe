import { COMMA, ENTER } from '@angular/cdk/keycodes';
import {
  ChangeDetectorRef,
  Component,
  effect,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { AppModule } from '../../../../../../app.module';
import { SYMBOL } from '../../../../../../enum/symbol.enum';
import {
  CustomerProfile,
  CustomerTag,
  CustomerTagMap,
  CustomerTagType,
} from '../../../../../../models/customer.model';
import { Service } from '../../../../../../models/service.model';
import { CustomerTagMapService } from '../../../../../../services/customer-tag-map.service';
import { NotificationService } from '../../../../../../services/notification.service';
import { ServiceService } from '../../../../../../services/service.service';
import { UserRelationship } from '../../../../../../services/studio-employee.service';
import { StudioEmployeeStore } from '../../../../../../services/studio-employee.store';
import { DeviceService } from '../../../../../../services/device.service';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { Studio } from '../../../../../../models/studio.model';
import { StudioStore } from '../../../../../../services/studio.store';
import { AsyncPipe, CommonModule } from '@angular/common';
import { HasPermissionDirective } from '../../../../../../directives/has-permission.directive';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { StudioPermission } from '../../../../../../guards/studio-role-permission.list';

@Component({
  selector: 'app-customer-profile-details',
  imports: [
    MatAutocompleteModule,
    AsyncPipe,
    TranslocoPipe,
    HasPermissionDirective,
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    FormsModule,
    MatChipsModule,
    MatIconModule,
  ],
  templateUrl: './customer-profile-details.component.html',
  styleUrl: './customer-profile-details.component.scss',
})
export class CustomerProfileDetailsComponent implements OnInit {
  SYMBOL = SYMBOL;
  StudioPermission = StudioPermission;
  readonly separatorKeysCodes: number[] = [ENTER, COMMA];
  private readonly studioEmployeeStore = inject(StudioEmployeeStore);
  private readonly customerTagMapService = inject(CustomerTagMapService);
  private readonly noti = inject(NotificationService);
  private readonly serviceService = inject(ServiceService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly deviceService = inject(DeviceService);
  private readonly transloco = inject(TranslocoService);
  private readonly studioStore = inject(StudioStore);

  @Input() profile!: CustomerProfile;
  @Input() customerTags: CustomerTag[] = [];
  @Input() allTags: CustomerTag[] = [];

  @Output() tagUpdated: EventEmitter<CustomerTagMap[]> = new EventEmitter();

  studio!: Studio;
  tagSearchTerm: string = '';
  employees: UserRelationship[] = [];
  favService!: Service;
  mobile$ = this.deviceService.isMobile$;

  get favEmployeeName() {
    const ur = this.employees.find((e) => e.id === this.profile.favEmployeeId);
    if (!ur) return '';
    return ur.relationShip.alias || ur.name;
  }

  get selectableTags(): CustomerTag[] {
    const selectedIds = new Set(this.customerTags.map((t) => t.id));
    const lc = this.tagSearchTerm?.length
      ? this.tagSearchTerm.toLowerCase()
      : '';
    const res = this.allTags.filter(
      (e) => !selectedIds.has(e.id) && e.name?.toLowerCase().includes(lc),
    );
    return res;
  }

  protected async loadFavService() {
    if (this.profile.favServiceId) {
      const service = await this.serviceService.getById(
        this.studio.id,
        this.profile.favServiceId,
      );
      if (service) this.favService = service;
      this.cdr.detectChanges();
    }
  }

  constructor() {
    effect(() => {
      this.employees = this.studioEmployeeStore.employees() ?? [];
    });

    effect(() => {
      const as = this.studioStore.getActive();
      if (as) this.studio = as;
    });
  }

  public ngOnInit(): void {
    if (this.profile) {
      this.cdr.detectChanges();
      this.loadFavService();
      this.cdr.detectChanges();
    }
  }

  protected async onRemoveTag(tagId: number) {
    try {
      const tag = this.allTags.find((t) => t.id === tagId);
      if (!tag) {
        this.noti.showGeneralError();
        return;
      }
      await this.customerTagMapService.removeTag(
        this.studio.id,
        this.profile.customerId,
        tagId,
      );
      this.customerTags = this.customerTags.filter((t) => t.id !== tagId);
      this.tagSearchTerm = '';
      this.cdr.detectChanges();
      this.emitChanges();
    } catch (err: any) {
      this.noti.showHttpErrorResponse(err);
    }
  }

  protected async onTagChanged(tagId: number) {
    try {
      const tag = this.allTags.find((t) => t.id === tagId);
      if (!tag) {
        this.noti.showGeneralError();
        return;
      }
      await this.customerTagMapService.addTag(
        this.studio.id,
        this.profile.customerId,
        tagId,
      );
      this.customerTags.push(tag);
      this.tagSearchTerm = '';
      this.cdr.detectChanges();
      this.emitChanges();
    } catch (err: any) {
      this.noti.showHttpErrorResponse(err);
    }
  }

  protected getTagName(tagId: number) {
    const tag = this.allTags.find((t) => t.id === tagId);
    const tagName = tag?.name ?? '';
    if (!tagName?.length) return '';
    if (tag?.type === CustomerTagType.CUSTOM) return tagName;
    return this.transloco.translate(
      `Administration.Customer.Tags.${tagName}.Label`,
    );
  }

  private emitChanges() {
    this.tagUpdated.emit(
      this.customerTags.map((t: CustomerTag) => ({
        tagId: t.id,
        customerId: this.profile.customerId,
        createdAt: new Date(),
        updatedAt: new Date(),
      })),
    );
  }
}
