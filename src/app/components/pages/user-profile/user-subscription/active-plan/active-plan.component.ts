import { Component, inject, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { SYMBOL } from '../../../../../enum/symbol.enum';
import {
  SubscriptionUser,
  SubscriptionUserStatus,
} from '../../../../../models/subscription-user.model';
import { NotificationService } from '../../../../../services/notification.service';
import { SubscriptionUserService } from '../../../../../services/subscription-user.service';
import { ConfirmationDialogComponent } from '../../../../ui/dialogs/confirmation/confirmation-dialog.component';
import { MatCardModule } from '@angular/material/card';
import { TranslocoPipe } from '@jsverse/transloco';
import { DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { InvoicesComponent } from '../invoices/invoices.component';

@Component({
  selector: 'app-active-plan',
  imports: [
    MatCardModule,
    TranslocoPipe,
    DatePipe,
    MatIconModule,
    MatButtonModule,
    InvoicesComponent,
  ],
  templateUrl: './active-plan.component.html',
  styleUrl: './active-plan.component.scss',
})
export class ActivePlanComponent implements OnInit {
  SubscriptionUserStatus = SubscriptionUserStatus;
  SYMBOL = SYMBOL;
  private readonly matDialog = inject(MatDialog);
  private readonly noti = inject(NotificationService);
  private readonly subscriptionUserService = inject(SubscriptionUserService);
  protected readonly router = inject(Router);

  allSubs: SubscriptionUser[] = [];

  get noPlan(): boolean {
    return this.allSubs.length === 0;
  }

  public ngOnInit(): void {
    this.loadMyPlans();
  }

  private async loadMyPlans() {
    this.allSubs = await this.subscriptionUserService.getMyPlans();
  }

  protected onCancel(subId: number) {
    const d = this.matDialog.open(ConfirmationDialogComponent, {
      data: {
        title: 'Profile.Billing.CancelTitle',
        description: 'Profile.Billing.CancelDescription',
      },
    });
    d.afterClosed().subscribe(async (result: boolean) => {
      if (result) {
        try {
          await this.subscriptionUserService.cancel(subId);
          this.noti.showSaved();
          document.location.reload();
        } catch (err) {
          this.noti.showHttpErrorResponse(err);
        }
      }
    });
  }
}
