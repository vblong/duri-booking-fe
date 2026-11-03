import {
  Component,
  DestroyRef,
  effect,
  inject,
  Input,
  OnInit,
} from '@angular/core';
import { AppModule } from '../../../app.module';
import { NavigationItem } from '../../../models/navigation-item.model';
import { StudioEmployeeRole } from '../../../models/studio-employee.model';
import { StudioEmployeeStore } from '../../../services/studio-employee.store';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { StudioRolePermissionService } from '../../../services/studio-role-permission.service';

@Component({
  selector: 'app-vertical-navigation',
  imports: [AppModule],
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
  filteredNavItems: NavigationItem[] = [];

  get marginLeft() {
    return `${this.level * 15 + 10}px`;
  }

  constructor() {
    effect(() => {
      const currentRole = this.studioEmployeeStore.currentRole();
      if (currentRole) {
        this.filterNavItems(currentRole);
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
    const items = this.navItems;
    const visibility = await Promise.all(
      items.map(async (e) => {
        // TODO Role Permission release:
        // Remove the 1st if block below
        // if (
        //   e?.scope?.includes(
        //     StudioEmployeeRole[role as keyof typeof StudioEmployeeRole],
        //   ) === false
        // ) {
        //   return false;
        // }
        if (!e.studioPermissions.length) return true;
        const validities = await Promise.all(
          e.studioPermissions.map((f) =>
            this.studioPermissionService.hasPermission(f),
          ),
        );
        return validities.some((f) => f);
      }),
    );
    this.filteredNavItems = items.filter((_, i) => visibility[i]);
    this.openAll();
    this.collapseUnrelated();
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
