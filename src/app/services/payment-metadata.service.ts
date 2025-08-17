import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { PaymentMetadata } from '../models/payment-metadata.model';

@Injectable({
  providedIn: 'root',
})
export class PaymentMetadataService {
  private readonly http = inject(HttpClient);

  getAll(): Promise<PaymentMetadata[]> {
    return lastValueFrom(this.http.get<PaymentMetadata[]>(`payment-metadata`));
  }

  create(input: any) {
    return lastValueFrom(
      this.http.post<PaymentMetadata>('payment-metadata', input)
    );
  }

  getByPaymentTypeId(paymentTypeId: number): Promise<PaymentMetadata[]> {
    return lastValueFrom(
      this.http.get<PaymentMetadata[]>(
        `payment-metadata/payment-type/${paymentTypeId}`
      )
    );
  }

  update(metadata: PaymentMetadata): Promise<PaymentMetadata> {
    return lastValueFrom(
      this.http.put<PaymentMetadata>(
        `payment-metadata/${metadata.id}`,
        metadata
      )
    );
  }

  delete(id: number) {
    return lastValueFrom(this.http.delete(`payment-metadata/${id}`));
  }
}
