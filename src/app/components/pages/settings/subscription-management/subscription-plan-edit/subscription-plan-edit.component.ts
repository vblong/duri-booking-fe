import { Component, inject, OnInit } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { SubscriptionPlan } from '../../../../../models/subscription-plan.model';
import { NotificationService } from '../../../../../services/notification.service';
import { SubscriptionPlanService } from '../../../../../services/subscription-plan.service';
import { MatCardModule } from '@angular/material/card';
import { AsyncPipe, CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatOptionModule } from '@angular/material/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { DeviceService } from '../../../../../services/device.service';

@Component({
  selector: 'app-subscription-plan-edit',
  imports: [
    MatDialogModule,
    MatCardModule,
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatOptionModule,
    TranslocoPipe,
    MatIconModule,
    MatCheckboxModule,
    MatButtonModule,
    MatSelectModule,
    AsyncPipe,
  ],
  templateUrl: './subscription-plan-edit.component.html',
  styleUrl: './subscription-plan-edit.component.scss',
})
export class SubscriptionPlanEditComponent implements OnInit {
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly notification = inject(NotificationService);
  private readonly subscriptionPlanService = inject(SubscriptionPlanService);
  private readonly deviceService = inject(DeviceService);

  mobile$ = this.deviceService.isMobile$;

  plan!: SubscriptionPlan;
  form!: FormGroup;
  featureForm!: FormGroup;
  createMode = false;

  public ngOnInit(): void {
    this.plan = this.dialogData?.plan;
    if (!this.plan) this.createMode = true;
    this.createForm();
    this.createFeatureForm();
  }

  private createForm() {
    this.form = new FormGroup({
      id: new FormControl(this.plan?.id ?? -1),
      name: new FormControl(this.plan?.name ?? '', [
        Validators.required,
        Validators.minLength(1),
      ]),
      code: new FormControl(this.plan?.code ?? '', [
        Validators.required,
        Validators.minLength(1),
      ]),
      price: new FormControl(this.plan?.price ?? 0, [
        Validators.required,
        Validators.min(0),
      ]),
      currency: new FormControl(this.plan?.currency ?? 'EUR', [
        Validators.required,
      ]),
      isActive: new FormControl(this.plan?.isActive ?? true, [
        Validators.required,
      ]),
      interval: new FormControl(this.plan?.interval ?? 'month', [
        Validators.required,
      ]),
      features: new FormControl(this.plan?.features ?? null),
    });
  }

  private createFeatureForm() {
    const savedFeatures = JSON.parse(this.plan?.features ?? '{}');
    this.featureForm = new FormGroup({
      maxLocation: new FormControl(savedFeatures?.maxLocation ?? 1),
      maxStudio: new FormControl(savedFeatures?.maxStudio ?? 1),
      maxEmployees: new FormControl(savedFeatures?.maxEmployees ?? 1),
      maxCustomTags: new FormControl(savedFeatures?.maxCustomTags ?? 0),
    });
  }

  public async onSave() {
    try {
      this.form
        .get('features')
        ?.patchValue(JSON.stringify(this.featureForm.value));
      if (this.createMode) {
        this.plan = await this.subscriptionPlanService.create(this.form.value);
        this.notification.showSaved();
        this.dialogRef.close();
        return;
      }
      this.plan = await this.subscriptionPlanService.update(
        this.plan.id,
        this.form.value,
      );
      this.form.markAsPristine();
      this.notification.showSaved();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
