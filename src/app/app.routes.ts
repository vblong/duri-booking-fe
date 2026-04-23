import { Routes } from '@angular/router';
import { AdminComponent } from './components/pages/admin/admin.component';
import { AdminResolver } from './components/pages/admin/admin.resolver';
import { BookingComponent } from './components/pages/admin/booking/booking.component';
import { EmployeeComponent } from './components/pages/admin/employee/employee.component';
import { NoStudioComponent } from './components/pages/admin/no-studio/no-studio.component';
import { ServiceCatalogComponent } from './components/pages/admin/service-catalog/service-catalog.component';
import { ServiceGroupCreateEditComponent } from './components/pages/admin/service-group/service-group-create-edit/service-group-create-edit.component';
import { ServiceGroupComponent } from './components/pages/admin/service-group/service-group.component';
import { ServiceDetailsComponent } from './components/pages/admin/service/service-details/service-details.component';
import { StudioComponent } from './components/pages/admin/studio/studio.component';
import { ClientBookingDetailsComponent } from './components/pages/client/client-booking-details/client-booking-details.component';
import { ClientBookingComponent } from './components/pages/client/client-booking/client-booking.component';
import { ClientBookingResolver } from './components/pages/client/client-booking/client-booking.resolver';
import { ConfirmComponent } from './components/pages/client/client-booking/components/confirm/confirm.component';
import { LoginComponent } from './components/pages/login/login.component';
import { RegisterComponent } from './components/pages/register/register.component';
import { PaymentSettingComponent } from './components/pages/settings/payment-setting/payment-setting.component';
import { SettingsComponent } from './components/pages/settings/settings.component';
import { StudioInfoComponent } from './components/pages/settings/studio-management-studio-details/studio-info/studio-info.component';
import { StudioPaymentMethodsComponent } from './components/pages/settings/studio-management-studio-details/studio-payment-methods/studio-payment-methods.component';
import { StudioDetailsComponent } from './components/pages/settings/studio-management/studio-details/studio-details.component';
import { StudioListComponent } from './components/pages/settings/studio-management/studio-list/studio-list.component';
import { StudioManagementComponent } from './components/pages/settings/studio-management/studio-management.component';
import { UsersManagementComponent } from './components/pages/settings/users-management/users-management.component';
import { UserChangePasswordComponent } from './components/pages/user-profile/user-change-password/user-change-password.component';
import { UserInfoComponent } from './components/pages/user-profile/user-info/user-info.component';
import { UserProfileComponent } from './components/pages/user-profile/user-profile.component';
import { AdminGuard } from './guards/admin.guard';
import { AuthGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/pages/landing-page/landing-page.component').then(
        (m) => m.LandingPageComponent,
      ),
  },
  {
    path: 'admin',
    component: AdminComponent,
    resolve: { studios: AdminResolver },
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'booking' },
      { path: 'no-studio', component: NoStudioComponent },
      { path: 'studio', component: StudioComponent },
      {
        path: 'booking',
        component: BookingComponent,
      },
      {
        path: 'service-catalog',
        component: ServiceCatalogComponent,
      },
      {
        path: 'service-group/:id',
        component: ServiceGroupComponent,
        children: [
          { path: 'edit', component: ServiceGroupCreateEditComponent },
        ],
      },
      {
        path: 'service-details/:id',
        component: ServiceDetailsComponent,
      },
      {
        path: 'service-group-create',
        loadComponent: () =>
          import('./components/pages/admin/service-group/service-group-create-edit/service-group-create-edit.component').then(
            (m) => m.ServiceGroupCreateEditComponent,
          ),
      },
      {
        path: 'employees',
        loadComponent: () =>
          import('./components/pages/admin/employee/employee.component').then(
            (m) => m.EmployeeComponent,
          ),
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
          },
          {
            path: 'tags',
            loadComponent: () =>
              import('./components/pages/admin/customers/customer-tag-list/customer-tag-list.component').then(
                (m) => m.CustomerTagListComponent,
              ),
          },
        ],
      },
      {
        path: 'resource',
        loadComponent: () =>
          import('./components/pages/admin/resource/resource.component').then(
            (m) => m.ResourceComponent,
          ),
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
    component: UserProfileComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: '',
        redirectTo: 'info',
        pathMatch: 'prefix',
      },
      {
        path: 'info',
        component: UserInfoComponent,
      },
      {
        path: 'change-password',
        component: UserChangePasswordComponent,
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
    component: SettingsComponent,
    canActivate: [AuthGuard, AdminGuard],
    children: [
      {
        path: '',
        redirectTo: 'studio',
        pathMatch: 'full',
      },
      {
        path: 'studio',
        component: StudioManagementComponent,
        children: [
          { path: '', component: StudioListComponent },
          {
            path: ':id',
            component: StudioDetailsComponent,
            children: [
              { path: '', redirectTo: 'info', pathMatch: 'prefix' },
              {
                path: 'info',
                component: StudioInfoComponent,
              },
              {
                path: 'payment-methods',
                component: StudioPaymentMethodsComponent,
              },
            ],
          },
        ],
      },
      {
        path: 'payment',
        component: PaymentSettingComponent,
      },
      {
        path: 'users',
        component: UsersManagementComponent,
      },
      {
        path: 'role',
        loadComponent: () =>
          import('./components/pages/settings/role-management/role-management.component').then(
            (m) => m.RoleManagementComponent,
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
    component: ClientBookingComponent,
    resolve: { studio: ClientBookingResolver },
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
];
