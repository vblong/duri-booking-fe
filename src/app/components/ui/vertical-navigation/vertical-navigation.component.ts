import { Component, effect, inject, Input, OnInit } from '@angular/core';
import { AppModule } from '../../../app.module';
import { NavigationItem } from '../../../models/navigation-item.model';
import { StudioEmployeeStore } from '../../../services/studio-employee.store';
import { StudioEmployeeRole } from '../../../models/studio-employee.model';

@Component({
  selector: 'app-vertical-navigation',
  imports: [AppModule],
  templateUrl: './vertical-navigation.component.html',
  styleUrl: './vertical-navigation.component.scss',
})
export class VerticalNavigationComponent {
  private readonly studioEmployeeStore = inject(StudioEmployeeStore);

  @Input() navItems: NavigationItem[] = [];
  filteredNavItems: NavigationItem[] = [];

  constructor() {
    effect(() => {
      const currentRole = this.studioEmployeeStore.currentRole();
      if (currentRole) {
        this.filterNavItems(currentRole);
      }
    });
  }

  private filterNavItems(role: string) {
    this.filteredNavItems = this.navItems.filter((e) => {
      if (e.scope) {
        return e.scope.includes(
          StudioEmployeeRole[role as keyof typeof StudioEmployeeRole]
        );
      }
      return true;
    });
  }

  public rightButtonClicked(event: any, item: NavigationItem) {
    event.preventDefault();
    event.stopPropagation();
    item?.rightButton?.click();
  }
}
