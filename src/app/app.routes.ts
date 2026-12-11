import { Routes } from '@angular/router';
import { AdminResolver } from './components/pages/admin/admin.resolver';
import { ClientBookingDetailsComponent } from './components/pages/client/client-booking-details/client-booking-details.component';
import { ClientBookingComponent } from './components/pages/client/client-booking/client-booking.component';
import { ClientBookingResolver } from './components/pages/client/client-booking/client-booking.resolver';
import { ConfirmComponent } from './components/pages/client/client-booking/components/confirm/confirm.component';
import { LoginComponent } from './components/pages/login/login.component';
import { RegisterComponent } from './components/pages/register/register.component';
import { AdminGuard } from './guards/admin.guard';
import { AuthGuard } from './guards/auth.guard';
import { AnonymOrSameLoggedInGuard } from './guards/anonymous.guard';
import { ClientStoreOverviewComponent } from './components/pages/client/client-store-overview/client-store-overview.component';
import { ClientStoreComponent } from './components/pages/client/client-store/client-store.component';
import { studioRoleGuard } from './guards/studio-role.guard';
import { StudioPermission } from './guards/studio-role-permission.list';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/pages/landing-page/landing-page.component').then(
        (m) => m.LandingPageComponent,
      ),
  },
  {
    path: 'info',
    children: [
      {
        path: 'data-privacy',
        loadComponent: () =>
          import('./components/pages/data-privacy/data-privacy.component').then(
            (m) => m.DataPrivacyComponent,
          ),
      },
    ],
  },
  {
    path: 'admin',
    loadComponent: () =>
      import('./components/pages/admin/admin.component').then(
        (m) => m.AdminComponent,
      ),
    resolve: { studios: AdminResolver },
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'booking' },
      {
        path: 'no-studio',
        loadComponent: () =>
          import('./components/pages/admin/no-studio/no-studio.component').then(
            (m) => m.NoStudioComponent,
          ),
      },
      {
        path: 'store-unauthorized',
        loadComponent: () =>
          import('./components/pages/admin/store-unauthorized/store-unauthorized.component').then(
            (m) => m.StoreUnauthorizedComponent,
          ),
      },
      {
        path: 'studio',
        loadComponent: () =>
          import('./components/pages/admin/studio/studio.component').then(
            (m) => m.StudioComponent,
          ),
        canActivate: [studioRoleGuard(StudioPermission.STUDIO_READ)],
      },
      {
        path: 'booking',
        loadComponent: () =>
          import('./components/pages/admin/booking/booking.component').then(
            (m) => m.BookingComponent,
          ),
        canActivate: [studioRoleGuard(StudioPermission.BOOKING_READ)],
      },
      {
        path: 'service-catalog',
        loadComponent: () =>
          import('./components/pages/admin/service-catalog/service-catalog.component').then(
            (m) => m.ServiceCatalogComponent,
          ),
        canActivate: [studioRoleGuard(StudioPermission.SERVICE_READ)],
      },
      {
        path: 'service-group/:id',
        loadComponent: () =>
          import('./components/pages/admin/service-group/service-group.component').then(
            (m) => m.ServiceGroupComponent,
          ),
        canActivate: [studioRoleGuard(StudioPermission.SERVICE_READ)],
        children: [
          {
            path: 'edit',
            loadComponent: () =>
              import('./components/pages/admin/service-group/service-group-create-edit/service-group-create-edit.component').then(
                (m) => m.ServiceGroupCreateEditComponent,
              ),
            canActivate: [studioRoleGuard(StudioPermission.SERVICE_MANAGE)],
          },
        ],
      },
      {
        path: 'service-details/:id',
        loadComponent: () =>
          import('./components/pages/admin/service/service-details/service-details.component').then(
            (m) => m.ServiceDetailsComponent,
          ),
        canActivate: [studioRoleGuard(StudioPermission.SERVICE_READ)],
      },
      {
        path: 'service-group-create',
        loadComponent: () =>
          import('./components/pages/admin/service-group/service-group-create-edit/service-group-create-edit.component').then(
            (m) => m.ServiceGroupCreateEditComponent,
          ),
        canActivate: [studioRoleGuard(StudioPermission.SERVICE_MANAGE)],
      },
      {
        path: 'employees',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./components/pages/admin/employee/employee.component').then(
                (m) => m.EmployeeComponent,
              ),
            canActivate: [studioRoleGuard(StudioPermission.EMPLOYEE_INFO_READ)],
          },
          {
            path: 'role-permission',

            children: [
              {
                path: '',
                loadComponent: () =>
                  import('./components/pages/admin/employee/role-permission/role-permission.component').then(
                    (m) => m.RolePermissionComponent,
                  ),
                canActivate: [
                  studioRoleGuard(
                    StudioPermission.EMPLOYEE_ROLE_PERMISSION_READ,
                  ),
                ],
              },
              {
                path: ':id',
                loadComponent: () =>
                  import('./components/pages/admin/employee/role-permission/role-details/role-details.component').then(
                    (m) => m.RoleDetailsComponent,
                  ),
                canActivate: [
                  studioRoleGuard(
                    StudioPermission.EMPLOYEE_ROLE_PERMISSION_MANAGE,
                  ),
                ],
              },
            ],
          },
        ],
      },
      {
        path: 'customers',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./components/pages/admin/customers/customers-list.component').then(
                (m) => m.CustomersListComponent,
              ),
            canActivate: [
              studioRoleGuard(StudioPermission.CUSTOMER_BASIC_READ),
            ],
          },
          {
            path: 'tags',
            loadComponent: () =>
              import('./components/pages/admin/customers/customer-tag-list/customer-tag-list.component').then(
                (m) => m.CustomerTagListComponent,
              ),
            canActivate: [studioRoleGuard(StudioPermission.CUSTOMER_TAG_READ)],
          },
        ],
      },
      {
        path: 'resource',
        loadComponent: () =>
          import('./components/pages/admin/resource/resource.component').then(
            (m) => m.ResourceComponent,
          ),
        canActivate: [studioRoleGuard(StudioPermission.RESOURCE_READ)],
      },
      {
        path: 'analytics',

        children: [
          {
            path: '',
            loadComponent: () =>
              import('./components/pages/admin/analytics/analytics.component').then(
                (m) => m.AnalyticsComponent,
              ),
            canActivate: [studioRoleGuard(StudioPermission.ANALYTICS_READ)],
          },
          {
            path: 'export',
            loadComponent: () =>
              import('./components/pages/admin/analytics/export-revenue/export-revenue.component').then(
                (m) => m.ExportRevenueComponent,
              ),
            canActivate: [studioRoleGuard(StudioPermission.ANALYTICS_EXPORT)],
          },
        ],
      },
    ],
    canActivate: [AuthGuard],
  },
  {
    path: 'new-store',
    loadComponent: () =>
      import('./components/pages/admin/new-store/new-store.component').then(
        (m) => m.NewStoreComponent,
      ),
  },
  {
    path: 'user-profile',
    loadComponent: () =>
      import('./components/pages/user-profile/user-profile.component').then(
        (m) => m.UserProfileComponent,
      ),
    canActivate: [AuthGuard],
    children: [
      {
        path: '',
        redirectTo: 'info',
        pathMatch: 'prefix',
      },
      {
        path: 'info',
        loadComponent: () =>
          import('./components/pages/user-profile/user-info/user-info.component').then(
            (m) => m.UserInfoComponent,
          ),
      },
      {
        path: 'bookings',
        loadComponent: () =>
          import('./components/pages/user-profile/my-bookings/my-bookings.component').then(
            (m) => m.MyBookingsComponent,
          ),
      },
      {
        path: 'change-password',
        loadComponent: () =>
          import('./components/pages/user-profile/user-change-password/user-change-password.component').then(
            (m) => m.UserChangePasswordComponent,
          ),
      },
      {
        path: 'subscription',
        loadComponent: () =>
          import('./components/pages/user-profile/user-subscription/user-subscription.component').then(
            (m) => m.UserSubscriptionComponent,
          ),
        children: [
          { path: '', pathMatch: 'full', redirectTo: 'active-plan' },
          {
            path: 'active-plan',
            loadComponent: () =>
              import('./components/pages/user-profile/user-subscription/active-plan/active-plan.component').then(
                (m) => m.ActivePlanComponent,
              ),
          },
          {
            path: 'choose-a-plan',
            loadComponent: () =>
              import('./components/pages/user-profile/user-subscription/change-plan/change-plan.component').then(
                (m) => m.ChangePlanComponent,
              ),
          },
          {
            path: 'checkout-plan',
            loadComponent: () =>
              import('./components/pages/user-profile/user-subscription/subscribe-plan/subscribe-plan.component').then(
                (m) => m.SubscribePlanComponent,
              ),
          },
        ],
      },
      {
        path: 'notifications',
        loadComponent: () =>
          import('./components/pages/user-profile/user-notifications/user-notifications.component').then(
            (m) => m.UserNotificationsComponent,
          ),
      },
    ],
  },
  {
    path: 'settings',
    loadComponent: () =>
      import('./components/pages/settings/settings.component').then(
        (m) => m.SettingsComponent,
      ),
    canActivate: [AuthGuard, AdminGuard],
    children: [
      {
        path: '',
        redirectTo: 'studio',
        pathMatch: 'full',
      },
      {
        path: 'studio',
        loadComponent: () =>
          import('./components/pages/settings/studio-management/studio-management.component').then(
            (m) => m.StudioManagementComponent,
          ),
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./components/pages/settings/studio-management/studio-list/studio-list.component').then(
                (m) => m.StudioListComponent,
              ),
          },
          {
            path: ':id',
            loadComponent: () =>
              import('./components/pages/settings/studio-management/studio-details/studio-details.component').then(
                (m) => m.StudioDetailsComponent,
              ),
            children: [
              { path: '', redirectTo: 'info', pathMatch: 'prefix' },
              {
                path: 'info',
                loadComponent: () =>
                  import('./components/pages/settings/studio-management-studio-details/studio-info/studio-info.component').then(
                    (m) => m.StudioInfoComponent,
                  ),
              },
              {
                path: 'payment-methods',
                loadComponent: () =>
                  import('./components/pages/settings/studio-management-studio-details/studio-payment-methods/studio-payment-methods.component').then(
                    (m) => m.StudioPaymentMethodsComponent,
                  ),
              },
            ],
          },
        ],
      },
      {
        path: 'payment',
        loadComponent: () =>
          import('./components/pages/settings/payment-setting/payment-setting.component').then(
            (m) => m.PaymentSettingComponent,
          ),
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./components/pages/settings/users-management/users-management.component').then(
            (m) => m.UsersManagementComponent,
          ),
      },
      {
        path: 'role',
        loadComponent: () =>
          import('./components/pages/settings/role-management/role-management.component').then(
            (m) => m.RoleManagementComponent,
          ),
      },
      {
        path: 'support',
        loadComponent: () =>
          import('./components/pages/settings/support-access/support-access-management.component').then(
            (m) => m.SupportAccessManagementComponent,
          ),
      },
      {
        path: 'subscription',
        loadComponent: () =>
          import('./components/pages/settings/subscription-management/subscription-management.component').then(
            (m) => m.SubscriptionManagementComponent,
          ),
      },
    ],
  },
  {
    path: 'place/:studioSlug',
    component: ClientStoreComponent,
    resolve: { studio: ClientBookingResolver },
    children: [
      {
        path: '',
        redirectTo: 'booking',
        pathMatch: 'prefix',
      },
      {
        path: 'booking',
        component: ClientBookingComponent,
      },
      {
        path: 'about',
        component: ClientStoreOverviewComponent,
      },
    ],
  },
  {
    path: 'booking',
    component: ClientBookingComponent,
    children: [
      {
        path: ':id',
        component: ClientBookingDetailsComponent,
        children: [
          { path: '', pathMatch: 'full', redirectTo: 'details' },
          { path: 'details', component: ClientBookingDetailsComponent },
        ],
        resolve: { studio: ClientBookingResolver },
      },
    ],
  },
  {
    path: 'login',
    component: LoginComponent,
  },
  {
    path: 'register',
    component: RegisterComponent,
  },
  {
    path: 'reset-password',
    canActivate: [AnonymOrSameLoggedInGuard],
    loadComponent: () =>
      import('./components/pages/auth/forget-password/forget-password.component').then(
        (m) => m.ForgetPasswordComponent,
      ),
  },
  {
    path: 'verify-email',
    loadComponent: () =>
      import('./components/pages/auth/verify-email/verify-email.component').then(
        (m) => m.VerifyEmailComponent,
      ),
  },
  {
    path: 'invitation',
    loadComponent: () =>
      import('./components/pages/auth/studio-invitation/studio-invitation.component').then(
        (m) => m.StudioInvitationComponent,
      ),
  },
  {
    path: 'confirm/:id',
    children: [{ path: '', component: ConfirmComponent }],
  },
  {
    path: '**',
    loadComponent: () =>
      import('./components/ui/not-found-page/not-found-page.component').then(
        (m) => m.NotFoundPageComponent,
      ),
  },
];
