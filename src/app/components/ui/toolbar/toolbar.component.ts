import { Component, effect, inject, Input, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import { AppModule } from '../../../app.module';
import { Studio } from '../../../models/studio.model';
import { StudioStore } from '../../../services/studio.store';
import { NavigationItem } from '../../../models/navigation-item.model';
import { VerticalNavigationComponent } from '../vertical-navigation/vertical-navigation.component';

@Component({
  selector: 'app-toolbar',
  imports: [AppModule, VerticalNavigationComponent],
  templateUrl: './toolbar.component.html',
  styleUrl: './toolbar.component.scss',
})
export class ToolbarComponent implements OnInit {
  router = inject(Router);
  studioStore = inject(StudioStore);

  studios: Studio[] = [];
  studio!: Studio | null;
  studioControl = new FormControl('');

  @Input() isLoggedIn = false;

  navItems: NavigationItem[] = [
    {
      icon: 'storefront',
      iconType: 'material',
      label: 'Studio setting',
      link: '/admin/studio',
      active: false,
    },
    {
      icon: 'event',
      iconType: 'material',
      label: 'Bookings',
      link: '/admin/booking',
      active: false,
    },
    {
      icon: 'nail',
      iconType: 'custom',
      label: 'Services',
      link: '/admin/service-catalog',
      active: false,
    },
    {
      icon: 'badge',
      iconType: 'material',
      label: 'Employee',
      link: '/admin/employees',
      active: false,
    },
    {
      icon: 'home',
      iconType: 'material',
      label: 'Client booking',
      link: '/booking',
      active: false,
    },
  ];

  constructor() {
    effect(() => {
      this.studios = this.studioStore.studios() ?? [];
    });
  }

  ngOnInit(): void {
    this.loadActiveStudio();
    this.studioControl.valueChanges.subscribe((id: any) => {
      this.studioStore.updateActive(id);
      this.loadActiveStudio();
    });
  }

  loadActiveStudio() {
    const activeStudio = this.studioStore.getActive();
    if (activeStudio) {
      this.studio = activeStudio;
      this.studioControl.patchValue(activeStudio.name, { emitEvent: false });
    }
  }

  compareFn(c1: Studio, c2: Studio): boolean {
    return c1 && c2 ? c1.id === c2.id : c1 === c2;
  }
}
