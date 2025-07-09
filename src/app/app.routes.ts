import { Routes } from '@angular/router';
import { ManagementComponent } from './components/pages/management/management.component';
import { AuthGuard } from './guards/auth.guard';
import { RegisterComponent } from './components/pages/register/register.component';
import { LoginComponent } from './components/pages/login/login.component';
import { ServiceComponent } from './components/pages/service/service.component';
import { BookingComponent } from './components/pages/admin/booking/booking.component';
import { CategoryComponent } from './components/pages/admin/category/category.component';
import { ClientBookingComponent } from './components/pages/client/client-booking/client-booking.component';
import { ConfirmComponent } from './components/pages/client/client-booking/components/confirm/confirm.component';
import { ClientBookingDetailsComponent } from './components/pages/client/client-booking-details/client-booking-details.component';
import { EditBookingComponent } from './components/pages/client/client-booking/components/confirm/edit-booking/edit-booking.component';
import { AdminComponent } from './components/pages/admin/admin.component';
import { StudioComponent } from './components/pages/admin/studio/studio.component';
import { ServiceCatalogComponent } from './components/pages/admin/service-catalog/service-catalog.component';
import { AdminResolver } from './components/pages/admin/admin.resolver';
import { NoStudioComponent } from './components/pages/admin/no-studio/no-studio.component';
import { ServiceGroupComponent } from './components/pages/admin/service-group/service-group.component';
import { ServiceGroupCreateEditComponent } from './components/pages/admin/service-group/service-group-create-edit/service-group-create-edit.component';
import { ServiceDetailsComponent } from './components/pages/admin/service/service-details/service-details.component';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'booking',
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
        component: ServiceGroupCreateEditComponent,
      },
    ],
    canActivate: [AuthGuard],
  },
  {
    path: 'booking',
    component: ClientBookingComponent,
    children: [
      {
        path: ':id',
        component: ClientBookingDetailsComponent,
        // children: [
        //   { path: '', pathMatch: 'full', redirectTo: 'details' },
        //   { path: 'details', component: ClientBookingDetailsComponent },
        // ],
      },
    ],
  },
  {
    path: 'category',
    component: CategoryComponent,
  },
  {
    path: 'service',
    component: ServiceComponent,
  },
  {
    path: 'management',
    component: ManagementComponent,
    canActivate: [AuthGuard],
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
    path: 'confirm/:id',

    children: [
      { path: '', component: ConfirmComponent },
      {
        path: 'edit',
        component: EditBookingComponent,
      },
    ],
  },
];
