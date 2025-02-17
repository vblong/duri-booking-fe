import { Component, Input } from '@angular/core';
import { AppModule } from '../../../app.module';

@Component({
  selector: 'app-toolbar',
  imports: [AppModule],
  templateUrl: './toolbar.component.html',
  styleUrl: './toolbar.component.scss',
})
export class ToolbarComponent {
  @Input() isLoggedIn = false;
}
