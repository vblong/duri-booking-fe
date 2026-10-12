import { Component, inject, OnInit } from '@angular/core';
import { AppModule } from '../../../../../app.module';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { NavigationItem } from '../../../../../models/navigation-item.model';
import { VerticalNavigationComponent } from '../../../../ui/vertical-navigation/vertical-navigation.component';
import { StudioEmployeeRole } from '../../../../../models/studio-employee.model';

@Component({
  selector: 'app-studio-details',
  imports: [AppModule, VerticalNavigationComponent],
  templateUrl: './studio-details.component.html',
  styleUrl: './studio-details.component.scss',
})
export class StudioDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  public readonly location = inject(Location);
  showFiller = false;
  studioId!: string;

  navItems: NavigationItem[] = [];
  ngOnInit(): void {
    this.studioId = this.route.snapshot.params?.['id'] ?? '';
    if (this.studioId) {
      this.createNavItems();
      this.loadStudio();
      this.loadPaymentStudio();
    }
  }

  private createNavItems() {
    this.navItems = [
      {
        icon: 'storefront',
        iconType: 'material',
        label: 'Studio info',
        link: `/settings/studio/${this.studioId}/info`,
        active: false,
        expandChildren: false,
        scope: [StudioEmployeeRole.owner, StudioEmployeeRole.manager],
        studioPermissions: [],
      },
      {
        icon: 'payments',
        iconType: 'material',
        label: 'Payment methods',
        link: `/settings/studio/${this.studioId}/payment-methods`,
        active: false,
        expandChildren: false,
        scope: [StudioEmployeeRole.owner, StudioEmployeeRole.manager],
        studioPermissions: [],
      },
    ];
  }
  private loadStudio() { }

  private loadPaymentStudio() { }

  goBack() {
    this.router.navigate(['/settings/studio']);
  }
}
