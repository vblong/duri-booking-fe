import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { PaymentType } from '../models/payment-type.model';

@Injectable({
  providedIn: 'root',
})
export class PaymentService {
  private readonly http = inject(HttpClient);

  getAll(): Promise<PaymentType[]> {
    return lastValueFrom(this.http.get<PaymentType[]>(`payment-type`));
  }

  create(name: string): Promise<PaymentType> {
    return lastValueFrom(this.http.post<PaymentType>('payment-type', { name }));
  }

  update(id: number, name: string): Promise<PaymentType> {
    return lastValueFrom(
      this.http.put<PaymentType>(`payment-type/${id}`, { name })
    );
  }

  delete(id: number) {
    return lastValueFrom(this.http.delete(`payment-type/${id}`));
  }
}
