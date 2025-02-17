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

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'booking',
  },
  {
    path: 'admin',
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'booking' },
      {
        path: 'booking',
        component: BookingComponent,
        canActivate: [AuthGuard],
      },
    ],
  },
  {
    path: 'booking',
    children: [
      {
        path: '',
        component: ClientBookingComponent,
      },
      {
        path: ':id',
        children: [
          { path: '', pathMatch: 'full', redirectTo: 'details' },
          { path: 'details', component: ClientBookingDetailsComponent },
        ],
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
