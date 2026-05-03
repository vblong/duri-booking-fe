import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { lastValueFrom } from 'rxjs';
import { AuthService } from '../../../services/auth.service';
import { NotificationService } from '../../../services/notification.service';
import { HeaderComponent } from '../../ui/header/header.component';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-login',
  imports: [
    MatCardModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    HeaderComponent,
    TranslocoModule,
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent implements OnInit {
  protected readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly authService = inject(AuthService);
  private readonly notification = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  loginForm!: FormGroup<any>;
  redirectUrl!: string;

  constructor() {
    const fb = new FormBuilder();
    this.loginForm = fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
    });
  }

  ngOnInit(): void {
    console.log(
      'hehe',
      this.route.snapshot.params,
      this.route.snapshot.queryParams,
    );

    if (this.route.snapshot.queryParams?.['redirect'])
      this.redirectUrl = this.route.snapshot.queryParams?.['redirect'];

    this.authService
      .me(true)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((user) => {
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

      if (this.redirectUrl?.length) {
        this.router.navigate([this.redirectUrl]);
      } else if (roles.has('admin')) {
        this.router.navigate(['/settings']);
      } else if (roles.has('manager')) {
        this.router.navigate(['/admin']);
      } else {
        this.router.navigate(['/']);
      }
    } catch (err: any) {
      this.notification.showHttpErrorResponse(err);
      this.router.navigate(['/user-profile']);
    }
  }
}
