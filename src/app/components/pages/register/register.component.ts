import { CommonModule } from '@angular/common';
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
import { Constants } from '../../../constants';
import { AuthService } from '../../../services/auth.service';
import { NotificationService } from '../../../services/notification.service';
import { BasePageComponent } from '../../ui/base-page/base-page.component';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-register',
  imports: [
    MatCardModule,
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    BasePageComponent,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    TranslocoModule,
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
})
export class RegisterComponent implements OnInit {
  protected readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly authService = inject(AuthService);
  private readonly notification = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  constants = Constants;
  registerForm!: FormGroup;
  redirectUrl!: string;

  get password() {
    return this.registerForm.get('password');
  }

  constructor() {
    const fb = new FormBuilder();
    this.registerForm = fb.group({
      email: ['', [Validators.required, Validators.email]],
      name: ['', [Validators.required]],
      password: [
        '',
        [
          Validators.required,
          Validators.minLength(Constants.User.MinimumPasswordLength),
        ],
      ],
      repeatPassword: [
        '',
        [
          Validators.required,
          Validators.minLength(Constants.User.MinimumPasswordLength),
        ],
      ],
    });
  }

  ngOnInit(): void {
    if (this.route.snapshot.queryParams?.['redirect'])
      this.redirectUrl = this.route.snapshot.queryParams?.['redirect'];

    this.authService
      .me(true)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((user) => {
        if (user) {
          if (this.redirectUrl?.length) {
            this.router.navigate([this.redirectUrl]);
          } else if (['admin', 'manager', 'employee'].includes(user?.role)) {
            this.router.navigate(['/admin']);
          } else {
            this.router.navigate(['/user-profile']);
          }
        }
      });
  }

  async onSubmit() {
    if (this.registerForm.valid) {
      try {
        const user = await this.authService.register(
          this.registerForm.getRawValue(),
        );
        localStorage.setItem('user', JSON.stringify(user));

        await this.authService.loginPromise(this.registerForm.getRawValue());

        const me = await lastValueFrom(this.authService.me());
        if (!me) {
          this.notification.showGeneralError();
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
          this.router.navigate(['/user-profile']);
        }
      } catch (err: any) {
        this.notification.showHttpErrorResponse(err);
        this.router.navigate(['/user-profile']);
      }
    }
  }
}
