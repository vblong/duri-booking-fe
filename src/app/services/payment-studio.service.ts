import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { PaymentStudio } from '../models/payment-studio.model';

@Injectable({
  providedIn: 'root',
})
export class PaymentStudioService {
  private readonly http = inject(HttpClient);

  getAll() {
    return lastValueFrom(this.http.get<PaymentStudio[]>('payment-studio'));
  }

  getByStudioId(studioId: string) {
    return lastValueFrom(
      this.http.get<PaymentStudio[]>(`payment-studio/${studioId}`)
    );
  }

  create(studioId: string, paymentTypeId: number) {
    const payload = {
      studioId: studioId,
      paymentTypeId: paymentTypeId,
      enable: true,
      metadata: '{}',
    };
    return lastValueFrom(
      this.http.post<PaymentStudio>('payment-studio', payload)
    );
  }

  update(paymentStudio: PaymentStudio) {
    return lastValueFrom(
      this.http.put<PaymentStudio>('payment-studio', paymentStudio)
    );
  }
}
