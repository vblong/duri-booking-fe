import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-landing-page-footer',
  imports: [TranslocoPipe],
  templateUrl: './landing-page-footer.component.html',
  styleUrl: './landing-page-footer.component.scss',
})
export class LandingPageFooterComponent { }
