import { Component, inject } from '@angular/core';
import { BasePageComponent } from '../base-page/base-page.component';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { Router } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';

@Component({
  selector: 'app-not-found-page',
  imports: [
    TranslocoModule,
    BasePageComponent,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
  ],
  templateUrl: './not-found-page.component.html',
  styleUrl: './not-found-page.component.scss',
})
export class NotFoundPageComponent {
  protected readonly router = inject(Router);
}
