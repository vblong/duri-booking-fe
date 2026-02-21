import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class GeneralOperationService {
  private readonly http = inject(HttpClient);
  sendContact(input: { name: string; contact: string; message: string }) {
    return lastValueFrom(this.http.post('general/contact', input));
  }
}
