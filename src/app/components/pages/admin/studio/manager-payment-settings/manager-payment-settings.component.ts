import { Component, inject } from '@angular/core';
import { AppModule } from '../../../../../app.module';
import { PaymentStudioService } from '../../../../../services/payment-studio.service';

@Component({
  selector: 'app-manager-payment-settings',
  imports: [AppModule],
  templateUrl: './manager-payment-settings.component.html',
  styleUrl: './manager-payment-settings.component.scss',
})
export class ManagerPaymentSettingsComponent {
  private readonly paymentStudioService = inject(PaymentStudioService);
}
