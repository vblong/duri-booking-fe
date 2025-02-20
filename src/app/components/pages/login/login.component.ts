import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AppModule } from '../../../app.module';
import { AuthService } from '../../../services/auth.service';
import { NotificationService } from '../../../services/notification.service';
import { HeaderComponent } from '../../ui/header/header.component';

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

  onSubmit() {
    if (this.loginForm.valid) {
      this.authService
        .login(this.loginForm.getRawValue())
        .subscribe(() => this.router.navigate(['/admin']));
    }
  }
}
