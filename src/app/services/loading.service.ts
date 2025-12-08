import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class LoadingService {
  private requests = 0;
  public isLoading$ = new BehaviorSubject<boolean>(false);

  show() {
    this.requests++;
    this.isLoading$.next(true);
  }

  hide() {
    this.requests = Math.max(this.requests - 1, 0);
    if (this.requests === 0) {
      this.isLoading$.next(false);
    }
  }
}
