import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { AppModule } from '../../../../app.module';
import { SubscriptionUserService } from '../../../../services/subscription-user.service';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { User } from '../../../../models/user.model';
import {
  SubscriptionUser,
  SubscriptionUserProvider,
  SubscriptionUserStatus,
} from '../../../../models/subscription-user.model';
import { NotificationService } from '../../../../services/notification.service';
import { SubscriptionPlanService } from '../../../../services/subscription-plan.service';
import { SubscriptionPlan } from '../../../../models/subscription-plan.model';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  MAT_DATE_LOCALE,
  provideNativeDateAdapter,
} from '@angular/material/core';
import { Clipboard } from '@angular/cdk/clipboard';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-manage-plan',
  imports: [
    TranslocoPipe,
    MatDialogModule,
    MatFormFieldModule,
    MatSelectModule,
    FormsModule,
    ReactiveFormsModule,
    MatIconModule,
    MatDatepickerModule,
    MatInputModule,
    MatButtonModule,
  ],
  providers: [
    provideNativeDateAdapter(),
    { provide: MAT_DATE_LOCALE, useValue: 'de-DE' },
  ],
  templateUrl: './manage-plan.component.html',
  styleUrl: './manage-plan.component.scss',
})
export class ManagePlanComponent implements OnInit {
  SubscriptionUserStatus = SubscriptionUserStatus;
  SubscriptionUserProvider = SubscriptionUserProvider;

  private readonly suService = inject(SubscriptionUserService);
  private readonly planService = inject(SubscriptionPlanService);
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly notification = inject(NotificationService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly clipboard = inject(Clipboard);

  paymentLink!: string;
  trialPeriodDays: number = 30;
  form!: FormGroup;
  user!: User;
  allPlans: SubscriptionPlan[] = [];
  userPlan!: SubscriptionUser;
  selectedPlanId: number = -1;

  get suStatusesDropdown() {
    const keys = Object.keys(SubscriptionUserStatus);
    const values = Object.values(SubscriptionUserStatus);
    return keys.map((e, i) => ({ label: e, value: values[i] }));
  }

  get suProviderDropdown() {
    const keys = Object.keys(SubscriptionUserProvider);
    const values = Object.values(SubscriptionUserProvider);
    return keys.map((e, i) => ({ label: e, value: values[i] }));
  }

  public ngOnInit(): void {
    this.user = this.dialogData;
    if (!this.user) {
      this.notification.showError('Error extracting user');
      return;
    }
    this.loadPlans();
    this.loadUserPlans();
  }

  private async loadPlans() {
    this.allPlans = await this.planService.getAll();
    this.cdr.detectChanges();
  }

  private async loadUserPlans() {
    try {
      const allUPlans = await this.suService.getByUserId(this.user.id);
      if (allUPlans.length) {
        this.userPlan = allUPlans[0];
        this.selectedPlanId = this.userPlan.planId;

        this.createForm();
        this.cdr.detectChanges();
      }
    } catch (err: any) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  public async onAddPlan() {
    try {
      await this.suService.create({
        userId: this.user.id,
        planId: this.selectedPlanId,
        status: SubscriptionUserStatus.ACTIVE,
        provider: SubscriptionUserProvider.MANUAL,
        providerCustomerId: '',
        providerSubId: '',
        currentPeriodEnd: new Date(),
        pendingPlanId: this.selectedPlanId,
      });
      this.notification.showSaved();
      this.loadUserPlans();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  public async onCreatePaymentLink() {
    try {
      const planId = this.form?.value?.planId ?? this.selectedPlanId;
      const selectedPlan = this.allPlans.find((e) => e.id === planId);
      if (selectedPlan) {
        const rawTrialDays = Number(this.trialPeriodDays);
        const trialPeriodDays = Number.isFinite(rawTrialDays)
          ? Math.min(180, Math.max(0, Math.round(rawTrialDays)))
          : 30;
        const result: any = await this.suService.createPaymentLink(
          this.user.id,
          selectedPlan?.code,
          trialPeriodDays,
        );
        this.paymentLink = result?.url ?? null;
      } else {
        this.notification.showGeneralError();
      }
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  protected onCopyPaymentLink() {
    if (this.paymentLink.length) {
      this.clipboard.copy(this.paymentLink);
      this.notification.show('Common.Copied');
    }
  }

  private createForm() {
    this.form = new FormGroup({
      planId: new FormControl(this.userPlan.planId, [Validators.required]),
      status: new FormControl(
        this.userPlan.status ?? SubscriptionUserStatus.TRIALING,
        [Validators.required],
      ),
      provider: new FormControl(
        this.userPlan.provider ?? SubscriptionUserProvider.MANUAL,
        [Validators.required],
      ),
      providerCustomerId: new FormControl(
        this.userPlan.providerCustomerId ?? '',
      ),
      providerSubId: new FormControl(this.userPlan.providerSubId ?? ''),
      currentPeriodEnd: new FormControl(
        this.userPlan.currentPeriodEnd ?? new Date(),
      ),
      pendingPlanId: new FormControl(this.userPlan.pendingPlanId, [
        Validators.required,
      ]),
    });
  }

  public async onUpdate() {
    try {
      this.userPlan = await this.suService.update(
        this.userPlan.id,
        this.form.value,
      );
      this.notification.showSaved();
      this.form.markAsPristine();
    } catch (err: any) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
