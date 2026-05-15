import { Component, inject, OnInit } from '@angular/core';
import { AppModule } from '../../../../app.module';
import { NotificationService } from '../../../../services/notification.service';
import { SubscriptionPlanService } from '../../../../services/subscription-plan.service';
import { TableColumn } from '../../../../models/tableColumn.model';
import { SubscriptionPlan } from '../../../../models/subscription-plan.model';
import { SYMBOL } from '../../../../enum/symbol.enum';
import { MatDialog } from '@angular/material/dialog';
import { SubscriptionPlanEditComponent } from './subscription-plan-edit/subscription-plan-edit.component';
import { ConfirmationDialogComponent } from '../../../ui/dialogs/confirmation/confirmation-dialog.component';

@Component({
  selector: 'app-subscription-management',
  imports: [AppModule],
  templateUrl: './subscription-management.component.html',
  styleUrl: './subscription-management.component.scss',
})
export class SubscriptionManagementComponent implements OnInit {
  SYMBOL = SYMBOL;

  private readonly notification = inject(NotificationService);
  private readonly subscriptionPlanService = inject(SubscriptionPlanService);
  private readonly matDialog = inject(MatDialog);

  tableColumns: TableColumn[] = [
    { property: 'name', columnLabel: 'Name', span: 3 },
    { property: 'price', columnLabel: 'Price', span: 3 },
    { property: 'interval', columnLabel: 'Interval', span: 3 },
    { property: 'isActive', columnLabel: 'Active', span: 1 },
    { property: 'actions', columnLabel: '', span: 2 },
  ];

  planId: number = -1;
  plans: SubscriptionPlan[] = [];

  get selectedPlan() {
    return this.plans.find((e) => e.id === this.planId);
  }

  public ngOnInit(): void {
    this.loadPlans();
  }

  private async loadPlans() {
    this.plans = await this.subscriptionPlanService.getAll();
  }

  public async onAdd() {
    const dialog = this.matDialog.open(SubscriptionPlanEditComponent, {
      width: '80vw',
    });
    dialog.afterClosed().subscribe(() => this.loadPlans());
  }

  public async onEdit() {
    const dialog = this.matDialog.open(SubscriptionPlanEditComponent, {
      data: {
        plan: this.selectedPlan,
      },
    });
    dialog.afterClosed().subscribe(() => this.loadPlans());
  }

  public async onDelete() {
    const d = this.matDialog.open(ConfirmationDialogComponent, {
      data: {
        title: 'Delete plan',
        description: 'Are you sure?',
      },
    });
    d.afterClosed().subscribe(async (e) => {
      if (e) {
        const plan = this.selectedPlan;
        if (plan) {
          try {
            await this.subscriptionPlanService.delete(plan.id);
            this.notification.showDeleted();
            this.loadPlans();
          } catch (err: any) {
            this.notification.showHttpErrorResponse(err);
          }
        }
      }
    });
  }
}
