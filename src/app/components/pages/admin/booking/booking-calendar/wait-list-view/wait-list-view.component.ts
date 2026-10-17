import { Component, DestroyRef, effect, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { AppModule } from '../../../../../../app.module';
import { SYMBOL } from '../../../../../../enum/symbol.enum';
import { formatDate } from '../../../../../../helper/datetime.helper';
import { Studio } from '../../../../../../models/studio.model';
import {
  WaitList,
  WaitListStatus,
} from '../../../../../../models/wait-list.model';
import { TimeFormatPipePipe } from '../../../../../../pipes/time-format-pipe.pipe';
import { DeviceService } from '../../../../../../services/device.service';
import { NotificationService } from '../../../../../../services/notification.service';
import { StudioStore } from '../../../../../../services/studio.store';
import { WaitListService } from '../../../../../../services/wait-list.service';
import { DeleteConfirmationDialogComponent } from '../../../../../ui/dialogs/delete-confirmation-dialog/delete-confirmation-dialog.component';
import { JoinWaitListComponent } from '../../../../client/client-booking/components/time-selection/join-wait-list/join-wait-list.component';
import { HasPermissionDirective } from '../../../../../../directives/has-permission.directive';
import { StudioPermission } from '../../../../../../guards/studio-role-permission.list';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-wait-list-view',
  imports: [
    HasPermissionDirective,
    TimeFormatPipePipe,
    TranslocoPipe,
    MatDialogModule,
    MatExpansionModule,
    MatIconModule,
    MatIconModule,
    MatButtonModule,
  ],
  templateUrl: './wait-list-view.component.html',
  styleUrl: './wait-list-view.component.scss',
})
export class WaitListViewComponent implements OnInit {
  StudioPermission = StudioPermission;
  SYMBOL = SYMBOL;
  WLStatus = WaitListStatus;
  private readonly waitListService = inject(WaitListService);
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly matDialog = inject(MatDialog);
  private readonly matDialogRef = inject(MatDialogRef);
  private readonly deviceService = inject(DeviceService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly noti = inject(NotificationService);
  private readonly studioStore = inject(StudioStore);

  studio!: Studio;
  mobile: boolean = false;
  date!: Date;
  waitList: WaitList[] = [];

  get formattedSelectedDate() {
    if (!this.date) return '';
    return formatDate(this.date, 'dd.MM.yyyy');
  }

  constructor() {
    effect(() => {
      const as = this.studioStore.getActive();
      if (as) this.studio = as;
    });
  }

  public ngOnInit(): void {
    this.waitList = this.dialogData?.waitList;
    this.date = this.dialogData?.date;
    const sorted = this.waitList.slice();
    sorted.sort((a, b) => (a.preferredTimeFrom > b.preferredTimeFrom ? 1 : -1));
    this.waitList = sorted;

    this.deviceService.isMobile$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value: boolean) => (this.mobile = value));
  }

  protected getTimePart(input: string) {
    if (input.length < 2) return 'day';
    const startHour = Number.parseInt(input.slice(0, 2));
    return startHour < 12 ? SYMBOL.MORNING : SYMBOL.NIGHT;
  }

  protected getFormattedPreferredTime(input: string, num: number = 5) {
    if (input.length < num) return input;
    return input.slice(0, num);
  }

  protected getWaitListPriceDuration(id: number) {
    const wl = this.waitList.find((e) => e.id === id);
    if (!wl) return { price: 0, duration: 0 };
    const price = wl.services?.services?.reduce((acc, curr) => {
      const sePrice = curr.serviceExtras?.reduce((a1, c1) => a1 + c1.price, 0);
      return acc + curr.price + (sePrice ?? 0);
    }, 0);
    const duration = wl.services?.services?.reduce((acc, curr) => {
      const seDuration = curr.serviceExtras?.reduce(
        (a1, c1) => a1 + c1.durationInMinutes,
        0,
      );
      return acc + curr.durationInMinutes + (seDuration ?? 0);
    }, 0);
    return { price, duration };
  }

  protected async changeStatus(id: number, status: WaitListStatus) {
    try {
      const entry = this.waitList.find((e) => e.id === id);
      if (!entry) {
        this.noti.showGeneralError();
        return;
      }
      await this.waitListService.changeStatus(id, entry.studioId, status);
      this.noti.showSaved();
      this.waitList = this.waitList.map((e) => ({
        ...e,
        status: e.id === id ? status : e.status,
      }));
    } catch (err: any) {
      this.noti.showHttpErrorResponse(err);
    }
  }

  protected onDeleteWaitlistEntry(id: number) {
    try {
      const d = this.matDialog.open(DeleteConfirmationDialogComponent);
      d.afterClosed().subscribe(async (result) => {
        if (result) {
          const entry = this.waitList.find((e) => e.id === id);
          if (!entry) {
            this.noti.showGeneralError();
            return;
          }
          await this.waitListService.delete(id, entry.studioId);
          this.noti.showDeleted();
          this.matDialogRef.close();
        }
      });
    } catch (err: any) {
      this.noti.showHttpErrorResponse(err);
    }
  }

  public onAddToWaitList() {
    const d = this.matDialog.open(JoinWaitListComponent, {
      width: '80vw',
      data: {
        admin: true,
      },
    });
    d.afterClosed().subscribe(() => this.loadWaitList());
  }

  private async loadWaitList() {
    if (!this.studio) return;
    const dateFrom = new Date(this.date);
    dateFrom.setHours(12, 0, 0, 0);
    const dateTo = new Date(this.date);
    dateTo.setHours(12, 0, 0, 0);
    this.waitList = await this.waitListService.getByStudio(this.studio?.id, {
      studioId: this.studio?.id,
      dateFrom,
      dateTo,
      includeFlexible: true,
      statuses: [
        WaitListStatus.BOOKED,
        WaitListStatus.CONTACTED,
        WaitListStatus.WAITING,
      ],
    });
  }
}
