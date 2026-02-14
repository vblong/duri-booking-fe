import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class BillingService {
  private readonly http = inject(HttpClient);

  checkout(priceId: string) {
    return lastValueFrom(
      this.http.post<{ url: string }>('billing/checkout', { priceId }),
    );
  }
}
