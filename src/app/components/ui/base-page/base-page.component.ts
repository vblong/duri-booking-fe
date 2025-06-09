import { Component } from '@angular/core';
import { HeaderComponent } from '../header/header.component';
import { ToolbarComponent } from '../toolbar/toolbar.component';

@Component({
  selector: 'app-base-page',
  imports: [HeaderComponent, ToolbarComponent],
  templateUrl: './base-page.component.html',
  styleUrl: './base-page.component.scss',
})
export class BasePageComponent {}
