import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-store-unauthorized',
  imports: [TranslocoPipe],
  templateUrl: './store-unauthorized.component.html',
  styleUrl: './store-unauthorized.component.scss',
})
export class StoreUnauthorizedComponent {}
