import { COMMA, ENTER } from '@angular/cdk/keycodes';
import {
  ChangeDetectorRef,
  Component,
  effect,
  inject,
  Input,
  OnInit,
} from '@angular/core';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { AppModule } from '../../../../../../app.module';
import { SYMBOL } from '../../../../../../enum/symbol.enum';
import {
  CustomerProfile,
  CustomerTag,
} from '../../../../../../models/customer.model';
import { Service } from '../../../../../../models/service.model';
import { CustomerTagMapService } from '../../../../../../services/customer-tag-map.service';
import { NotificationService } from '../../../../../../services/notification.service';
import { ServiceService } from '../../../../../../services/service.service';
import { UserRelationship } from '../../../../../../services/studio-employee.service';
import { StudioEmployeeStore } from '../../../../../../services/studio-employee.store';

@Component({
  selector: 'app-customer-profile-details',
  imports: [AppModule, MatAutocompleteModule],
  templateUrl: './customer-profile-details.component.html',
  styleUrl: './customer-profile-details.component.scss',
})
export class CustomerProfileDetailsComponent implements OnInit {
  SYMBOL = SYMBOL;
  readonly separatorKeysCodes: number[] = [ENTER, COMMA];
  private readonly studioEmployeeStore = inject(StudioEmployeeStore);
  private readonly customerTagMapService = inject(CustomerTagMapService);
  private readonly noti = inject(NotificationService);
  private readonly serviceService = inject(ServiceService);
  private readonly cdr = inject(ChangeDetectorRef);

  @Input() profile!: CustomerProfile;
  @Input() customerTags: CustomerTag[] = [];
  @Input() allTags: CustomerTag[] = [];

  tagSearchTerm: string = '';
  employees: UserRelationship[] = [];
  favService!: Service;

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
    return this.allTags.filter(
      (e) => !selectedIds.has(e.id) && e.name?.toLowerCase().includes(lc),
    );
  }

  protected async loadFavService() {
    if (this.profile.favServiceId) {
      const service = await this.serviceService.getByid(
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
        this.profile.customerId,
        tagId,
      );
      this.customerTags = this.customerTags.filter((t) => t.id !== tagId);
      this.tagSearchTerm = '';
      this.cdr.detectChanges();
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
      await this.customerTagMapService.addTag(this.profile.customerId, tagId);
      this.customerTags.push(tag);
      this.tagSearchTerm = '';
      this.cdr.detectChanges();
    } catch (err: any) {
      this.noti.showHttpErrorResponse(err);
    }
  }
}
