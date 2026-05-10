import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-why',
  imports: [TranslocoPipe],
  templateUrl: './why.component.html',
  styleUrl: './why.component.scss',
})
export class WhyComponent { }
