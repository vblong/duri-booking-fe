import { Component, effect, inject, OnInit } from '@angular/core';
import { AppModule } from '../../../../../app.module';
import { PaymentStudio } from '../../../../../models/payment-studio.model';
import { PaymentStudioService } from '../../../../../services/payment-studio.service';
import { ActivatedRoute, Router } from '@angular/router';
import { StudioStore } from '../../../../../services/studio.store';
import { Studio } from '../../../../../models/studio.model';
import { NotificationService } from '../../../../../services/notification.service';
import { StudioService } from '../../../../../services/studio.service';
import { PaymentType } from '../../../../../models/payment-type.model';
import { PaymentService } from '../../../../../services/payment.service';
import { TableColumn } from '../../../../../models/tableColumn.model';

@Component({
  selector: 'app-studio-payment-methods',
  imports: [AppModule],
  templateUrl: './studio-payment-methods.component.html',
  styleUrl: './studio-payment-methods.component.scss',
})
export class StudioPaymentMethodsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly studioService = inject(StudioService);
  private readonly studioStore = inject(StudioStore);
  private readonly paymentService = inject(PaymentService);
  private readonly paymentStudioService = inject(PaymentStudioService);
  private readonly notification = inject(NotificationService);

  paymentStudios: PaymentStudio[] = [];
  paymentTypes: PaymentType[] = [];

  studioId!: string;
  studio!: Studio;

  displayedColumns: TableColumn[] = [
    { property: 'name', columnLabel: 'Name', span: 6 },
    { property: 'active', columnLabel: 'Active', span: 6 },
  ];

  constructor() {
    effect(() => {
      const activeStudio = this.studioStore.getActive();
      if (activeStudio) {
        this.studio = activeStudio;
        this.studioId = activeStudio.id;
      } else this.loadStudio();

      if (this.studio) {
        this.loadPaymentStudio();
      }
    });
  }

  public ngOnInit(): void {
    this.loadPaymentTypes();
  }

  private async loadStudio() {
    this.studioId = this.route.parent?.snapshot?.params?.['id'];
    console.log('got the id?', this.studioId);
    if (!this.studioId) this.notification.showWarnResponse("Can't load studio");
    else {
      this.studio = await this.studioService.getStudioById(this.studioId);
      console.log('now i got ti', this.studio);
    }
  }

  private async loadPaymentStudio() {
    this.paymentStudios = await this.paymentStudioService.getByStudioId(
      this.studioId
    );
    console.log('got all assien', this.paymentStudios);
  }

  private async loadPaymentTypes() {
    this.paymentTypes = await this.paymentService.getAll();
  }

  public async onPaymentTypeToggled(paymentType: PaymentType) {
    let ps = this.paymentStudios.find(
      (e) => e.paymentTypeId === paymentType.id
    );
    try {
      if (!ps) {
        ps = await this.paymentStudioService.create(
          this.studio.id,
          paymentType.id
        );
        this.paymentStudios.push(ps);
      } else {
        ps.enable = !ps.enable;
        await this.paymentStudioService.update(ps);
      }
      this.notification.showSaved();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  public paymentTypeActivated(paymentType: PaymentType): boolean {
    const ps = this.paymentStudios.find(
      (e) => e.paymentTypeId === paymentType.id
    );
    if (!ps) return false;
    return ps.enable;
  }
}
