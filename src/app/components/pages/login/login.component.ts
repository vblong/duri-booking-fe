import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AppModule } from '../../../app.module';
import { AuthService } from '../../../services/auth.service';
import { NotificationService } from '../../../services/notification.service';
import { HeaderComponent } from '../../ui/header/header.component';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-login',
  imports: [AppModule, HeaderComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent implements OnInit {
  loginForm;
  router = inject(Router);
  authService = inject(AuthService);
  notification = inject(NotificationService);

  constructor() {
    const fb = new FormBuilder();
    this.loginForm = fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
    });
  }

  ngOnInit(): void {
    this.authService.me().subscribe((user) => {
      if (user) {
        if (['admin', 'manager', 'employee'].includes(user?.role)) {
          this.router.navigate(['/admin']);
        } else {
          this.router.navigate(['/']);
        }
      }
    });
  }

  async onAsyncSubmit() {
    try {
      await this.authService.loginPromise(this.loginForm.value as any);
      const me = await lastValueFrom(this.authService.me());
      if (!me) {
        this.notification.showError('An unexpected error has occured');
        return;
      }
      const roles = new Set([
        ...me.roles.map((e: any) => e.detail?.name?.toLowerCase()),
        me?.role,
      ]);
      if (roles.has('admin')) {
        this.router.navigate(['/settings']);
      } else if (roles.has('manager')) {
        this.router.navigate(['/admin']);
      } else {
        this.router.navigate(['/']);
      }
    } catch (err: any) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  // @deprecated
  onSubmit() {
    if (this.loginForm.valid) {
      this.authService
        .login(this.loginForm.getRawValue())
        .subscribe((result: any) => {
          this.router.navigate(['/admin']);
        });
    }
  }
}
