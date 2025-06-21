import { Component, inject, Input } from '@angular/core';
import { AppModule } from '../../../app.module';
import { Router } from '@angular/router';

export interface NavigationItem {
  label: string;
  icon: string;
  iconType: 'material' | 'custom';
  link: string;
}

@Component({
  selector: 'app-toolbar',
  imports: [AppModule],
  templateUrl: './toolbar.component.html',
  styleUrl: './toolbar.component.scss',
})
export class ToolbarComponent {
  router = inject(Router);

  @Input() isLoggedIn = false;

  navItems: NavigationItem[] = [
    {
      icon: 'storefront',
      iconType: 'material',
      label: 'Studio setting',
      link: '/admin/studio',
    },
    {
      icon: 'event',
      iconType: 'material',
      label: 'Bookings',
      link: '/admin/booking',
    },
    {
      icon: 'nail',
      iconType: 'custom',
      label: 'Services',
      link: '/admin/service-catalog',
    },
    {
      icon: 'badge',
      iconType: 'material',
      label: 'Employee',
      link: '/admin/employees',
    },
    { icon: 'home', iconType: 'material', label: 'Client booking', link: '/' },
  ];

  goTo(link: string) {
    this.router.navigateByUrl(link);
  }
}
