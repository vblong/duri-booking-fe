import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';

import { VerticalNavigationComponent } from './vertical-navigation.component';
import { NavigationItem } from '../../../models/navigation-item.model';
import { StudioEmployeeRole } from '../../../models/studio-employee.model';
import { StudioEmployeeStore } from '../../../services/studio-employee.store';
import { StudioRolePermissionService } from '../../../services/studio-role-permission.service';

function createNavItem(
  label: string,
  studioPermissions: string[] = [],
  children?: NavigationItem[],
): NavigationItem {
  return {
    label,
    icon: 'home',
    iconType: 'material',
    link: `/admin/${label}`,
    active: false,
    studioPermissions,
    expandChildren: false,
    children,
  };
}

describe('VerticalNavigationComponent', () => {
  let component: VerticalNavigationComponent;
  let fixture: ComponentFixture<VerticalNavigationComponent>;
  const grantedPermissions = new Set<string>();

  beforeEach(async () => {
    grantedPermissions.clear();

    await TestBed.configureTestingModule({
      imports: [
        VerticalNavigationComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideRouter([]),
        {
          provide: StudioEmployeeStore,
          useValue: { currentRole: signal(StudioEmployeeRole.observer) },
        },
        {
          provide: StudioRolePermissionService,
          useValue: {
            hasPermission: (permission: string) =>
              Promise.resolve(grantedPermissions.has(permission)),
          },
        },
      ],
    }).compileComponents();
  });

  async function render(navItems: NavigationItem[]) {
    fixture = TestBed.createComponent(VerticalNavigationComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('navItems', navItems);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  it('should create', async () => {
    await render([]);
    expect(component).toBeTruthy();
  });

  it('should hide the chevron when all children are filtered out', async () => {
    await render([
      createNavItem('denied-parent', [], [createNavItem('denied-child', ['secret'])]),
    ]);

    const rows = fixture.nativeElement.querySelectorAll('.nav-item-container');
    expect(rows.length).toBe(1);
    expect(rows[0].querySelector('.right button')).toBeNull();
  });

  it('should show the chevron when at least one child is visible', async () => {
    grantedPermissions.add('allowed');
    await render([
      createNavItem(
        'parent',
        [],
        [createNavItem('denied-child', ['secret']), createNavItem('allowed-child', ['allowed'])],
      ),
    ]);

    const rows = fixture.nativeElement.querySelectorAll('.nav-item-container');
    expect(rows.length).toBe(1);
    expect(rows[0].querySelector('.right button')).not.toBeNull();
  });
});
