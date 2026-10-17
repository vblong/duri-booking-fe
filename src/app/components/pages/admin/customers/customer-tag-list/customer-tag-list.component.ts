import { Component, DestroyRef, effect, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatDialog } from '@angular/material/dialog';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import {
  CustomerTag,
  CustomerTagType,
} from '../../../../../models/customer.model';
import { Paginable } from '../../../../../models/Pagination.model';
import { Studio } from '../../../../../models/studio.model';
import { SubscriptionUser } from '../../../../../models/subscription-user.model';
import { TableColumn } from '../../../../../models/tableColumn.model';
import { CustomerTagService } from '../../../../../services/customer-tag.service';
import { DeviceService } from '../../../../../services/device.service';
import { NotificationService } from '../../../../../services/notification.service';
import { StudioStore } from '../../../../../services/studio.store';
import { SubscriptionUserService } from '../../../../../services/subscription-user.service';
import { ConfirmationDialogComponent } from '../../../../ui/dialogs/confirmation/confirmation-dialog.component';
import { CustomerTagCreateEditComponent } from '../customer-tag-create-edit/customer-tag-create-edit.component';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { StudioPermission } from '../../../../../guards/studio-role-permission.list';
import { HasPermissionDirective } from '../../../../../directives/has-permission.directive';

@Component({
  selector: 'app-customer-tag-list',
  imports: [
    MatIconModule,
    TranslocoPipe,
    MatChipsModule,
    MatTooltipModule,
    MatMenuModule,
    MatButtonModule,
    HasPermissionDirective,
  ],
  templateUrl: './customer-tag-list.component.html',
  styleUrl: './customer-tag-list.component.scss',
})
export class CustomerTagListComponent implements OnInit {
  StudioPermission = StudioPermission;
  private readonly studioStore = inject(StudioStore);
  private readonly customerTagService = inject(CustomerTagService);
  private readonly deviceService = inject(DeviceService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly matDialog = inject(MatDialog);
  private readonly transloco = inject(TranslocoService);
  private readonly noti = inject(NotificationService);
  private readonly subscriptionUser = inject(SubscriptionUserService);

  mobile$ = this.deviceService.isMobile$;

  studio!: Studio;
  customerTags: CustomerTag[] = [];
  paginable: Paginable = new Paginable();
  displayedColumns: TableColumn[] = [];
  selectedTagId: number = -1;
  plan!: SubscriptionUser;
  maxTags: number = 0;
  translationsLoaded: boolean = false;

  get lackSubscription(): boolean {
    if (!this.plan) return true;
    const features = JSON.parse(this.plan.plan?.features ?? '{}');
    this.maxTags = Number.parseInt(features?.maxCustomTags ?? 0);
    return this.customTagsLength >= this.maxTags;
  }

  get customTagsLength() {
    return (
      this.customerTags.filter((t) => t.type === CustomerTagType.CUSTOM)
        .length ?? 0
    );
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

  public ngOnInit(): void {
    this.transloco.selectTranslation().subscribe(() => {
      this.translationsLoaded = true;
    });

    this.mobile$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((isMobile: boolean) => this.buildTableHeaders(isMobile));

    this.loadPlan();
  }

  private async loadPlan() {
    const allPlans = await this.subscriptionUser.getMyPlans();
    if (allPlans.length) {
      this.plan = allPlans[0];
    }
  }

  private async buildTableHeaders(isMobile: boolean) {
    this.displayedColumns = [
      { property: 'name', columnLabel: 'Common.Name', span: isMobile ? 5 : 3 },
      {
        property: 'description',
        columnLabel: 'Common.Description',
        span: isMobile ? 0 : 6,
      },
      { property: 'type', columnLabel: 'Common.Type', span: isMobile ? 5 : 2 },
      { property: 'actions', columnLabel: '', span: isMobile ? 2 : 1 },
    ];
  }

  private async loadData() {
    this.customerTags = await this.customerTagService.getFromByStudio(
      this.studio.id,
    );
    const sorted = this.customerTags.slice();
    sorted.sort((a, b) => (a.type === CustomerTagType.SYSTEM ? -1 : 1));
    this.customerTags = sorted;
  }

  protected onCreateTag() {
    const d = this.matDialog.open(CustomerTagCreateEditComponent, {
      data: {
        studio: this.studio,
      },
    });
    d.afterClosed().subscribe(() => this.loadData());
  }

  protected onEditTag() {
    const d = this.matDialog.open(CustomerTagCreateEditComponent, {
      data: {
        tag: this.customerTags.find((t) => t.id === this.selectedTagId),
        studio: this.studio,
      },
    });
    d.afterClosed().subscribe(() => this.loadData());
  }

  protected onDeleteTag() {
    const tag = this.customerTags.find((e) => e.id === this.selectedTagId);
    const d = this.matDialog.open(ConfirmationDialogComponent, {
      data: {
        title: this.transloco.translate(
          'Administration.Customer.Tags.DeleteTag',
          { name: tag?.name },
        ),
        description: 'Administration.Customer.Tags.DeleteTagDescription',
      },
    });
    d.afterClosed().subscribe(async (result: boolean) => {
      if (result) {
        try {
          await this.customerTagService.delete(
            this.studio.id,
            this.selectedTagId,
          );
          this.noti.showDeleted();
          this.loadData();
        } catch (err: any) {
          this.noti.showHttpErrorResponse(err);
        }
      }
    });
  }

  protected getTagTooltip(tagId: number) {
    const tag = this.customerTags.find((ct) => ct.id === tagId);
    if (tag?.type === 'system') {
      return this.transloco.translate(
        `Administration.Customer.Tags.${tag.name}.Description`,
      );
    }
    return '';
  }
}
