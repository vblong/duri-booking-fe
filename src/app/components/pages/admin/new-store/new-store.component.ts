import { Component, inject, OnInit } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { lastValueFrom } from 'rxjs';
import { Studio } from '../../../../models/studio.model';
import {
  SubscriptionUser,
  SubscriptionUserStatus,
} from '../../../../models/subscription-user.model';
import { NotificationService } from '../../../../services/notification.service';
import { StudioEmployeeService } from '../../../../services/studio-employee.service';
import { StudioService } from '../../../../services/studio.service';
import { SubscriptionUserService } from '../../../../services/subscription-user.service';
import { BasePageComponent } from '../../../ui/base-page/base-page.component';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-new-store',
  imports: [
    BasePageComponent,
    MatCardModule,
    RouterModule,
    MatIconModule,
    MatButtonModule,
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    TranslocoPipe,
  ],
  templateUrl: './new-store.component.html',
  styleUrl: './new-store.component.scss',
})
export class NewStoreComponent implements OnInit {
  private readonly studioService = inject(StudioService);
  protected readonly router = inject(Router);
  private readonly notification = inject(NotificationService);
  private readonly subscriptionUser = inject(SubscriptionUserService);
  private readonly studioEmployeeService = inject(StudioEmployeeService);

  form!: FormGroup;
  plan!: SubscriptionUser;
  allStudios: Studio[] = [];
  maxStudio: number = 0;

  get lackSubscription(): boolean {
    if (!this.plan) return true;
    const features = JSON.parse(this.plan.plan?.features ?? '{}');
    this.maxStudio = Number.parseInt(features?.maxStudio ?? 0);
    return this.allStudios.length >= this.maxStudio;
  }

  public ngOnInit(): void {
    this.loadStudios();
    this.loadPlan();
    this.createForm();
  }

  private async loadStudios() {
    this.allStudios = await lastValueFrom(this.studioService.getMyStudios());
    this.allStudios = this.allStudios.filter(
      (e) => e.relationship?.role === 'owner',
    );
  }

  private async loadPlan() {
    const allPlans = (await this.subscriptionUser.getMyPlans()).filter((p) =>
      [SubscriptionUserStatus.ACTIVE, SubscriptionUserStatus.TRIALING].includes(
        p.status,
      ),
    );
    if (allPlans.length) {
      this.plan = allPlans[0];
    }
  }

  private createForm() {
    this.form = new FormGroup({
      name: new FormControl(null, [Validators.required]),
      description: new FormControl(null),
      street: new FormControl(null),
      streetNumber: new FormControl(null),
      city: new FormControl(null),
      postalCode: new FormControl(null),
      email: new FormControl(null, [Validators.email, Validators.required]),
      phone: new FormControl(null, [Validators.required]),
    });
  }

  async onSave() {
    try {
      const studio = await this.studioService.create(this.form.value);
      this.router.navigate(['/admin']);
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
