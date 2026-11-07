import {
  Component,
  DestroyRef,
  effect,
  inject,
  Input,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { filter } from 'rxjs';
import { NavigationItem } from '../../../models/navigation-item.model';
import { StudioEmployeeStore } from '../../../services/studio-employee.store';
import { StudioRolePermissionService } from '../../../services/studio-role-permission.service';

@Component({
  selector: 'app-vertical-navigation',
  imports: [RouterModule, MatIconModule, MatButtonModule, TranslocoModule],
  templateUrl: './vertical-navigation.component.html',
  styleUrl: './vertical-navigation.component.scss',
})
export class VerticalNavigationComponent implements OnInit {
  private readonly studioEmployeeStore = inject(StudioEmployeeStore);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly studioPermissionService = inject(
    StudioRolePermissionService,
  );

  @Input() navItems: NavigationItem[] = [];
  @Input() level: number = 0;
  // Set when navItems were already filtered by the parent navigation
  @Input() prefiltered: boolean = false;
  filteredNavItems: NavigationItem[] = [];

  get visibleItems(): NavigationItem[] {
    return this.prefiltered ? this.navItems : this.filteredNavItems;
  }

  get marginLeft() {
    return `${this.level * 15 + 10}px`;
  }

  constructor() {
    effect(() => {
      const currentEmployee = this.studioEmployeeStore.currentEmployee();
      if (!this.prefiltered) {
        void this.filterNavItems(currentEmployee?.relationShip.role ?? '');
      }
    });
  }

  public ngOnInit(): void {
    this.router.events
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        filter((event) => event instanceof NavigationEnd),
      )
      .subscribe(() => {
        this.collapseUnrelated();
      });
  }

  openAll(items = this.filteredNavItems) {
    for (const item of items) {
      item.expandChildren = true;

      if (item.children) {
        this.collapseUnrelated(item.children);
      }
    }
  }

  collapseUnrelated(
    items = this.filteredNavItems,
    currentUrl = this.router.url,
  ) {
    for (const item of items) {
      const isInBranch = currentUrl.startsWith(item.link);

      item.expandChildren = isInBranch;

      if (item.children) {
        this.collapseUnrelated(item.children, currentUrl);
      }
    }
  }

  private async filterNavItems(role: string) {
    this.filteredNavItems = await this.filterVisible(this.navItems, role);
    this.openAll();
    this.collapseUnrelated();
  }

  private async filterVisible(
    items: NavigationItem[],
    role: string,
  ): Promise<NavigationItem[]> {
    const visibility = await Promise.all(
      items.map(async (e) => {
        if (!e.studioPermissions.length) return true;
        const validities = await Promise.all(
          e.studioPermissions.map((f) =>
            this.studioPermissionService.hasPermission(f),
          ),
        );
        return validities.some((f) => f);
      }),
    );
    const visible = items.filter((_, i) => visibility[i]);

    await Promise.all(
      visible.map(async (item) => {
        item.visibleChildren = item.children
          ? await this.filterVisible(item.children, role)
          : undefined;
      }),
    );
    return visible;
  }

  public rightButtonClicked(event: any, item: NavigationItem) {
    event.preventDefault();
    event.stopPropagation();
    item?.rightButton?.click();
  }

  protected onNavItemClicked(event: MouseEvent, item: NavigationItem) {
    event.stopPropagation();
    item.expandChildren = !item.expandChildren;
  }
}
