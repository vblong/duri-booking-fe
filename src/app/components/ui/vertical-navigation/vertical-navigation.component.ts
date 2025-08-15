import { Component, Input } from '@angular/core';
import { AppModule } from '../../../app.module';
import { NavigationItem } from '../../../models/navigation-item.model';

@Component({
  selector: 'app-vertical-navigation',
  imports: [AppModule],
  templateUrl: './vertical-navigation.component.html',
  styleUrl: './vertical-navigation.component.scss',
})
export class VerticalNavigationComponent {
  @Input() navItems: NavigationItem[] = [];
}
