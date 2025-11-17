import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { AppModule } from '../../../app.module';
import { BasePageComponent } from '../../ui/base-page/base-page.component';
import { NotificationService } from '../../../services/notification.service';

@Component({
  selector: 'app-register',
  imports: [AppModule, BasePageComponent],
  providers: [],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
})
export class RegisterComponent implements OnInit {
  protected readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly notification = inject(NotificationService);

  registerForm!: FormGroup;

  constructor() {
    const fb = new FormBuilder();
    this.registerForm = fb.group({
      email: ['', [Validators.required, Validators.email]],
      name: ['', [Validators.required]],
      password: ['', [Validators.required]],
      repeatPassword: ['', [Validators.required]],
    });
  }

  ngOnInit(): void {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/']);
    }
  }

  async onSubmit() {
    if (this.registerForm.valid) {
      const user = await this.authService.register(
        this.registerForm.getRawValue()
      );
      localStorage.setItem('user', JSON.stringify(user));
      this.authService.login(this.registerForm.getRawValue()).subscribe(() => {
        this.notification.show('Registered successfully');
        this.router.navigate(['/']);
      });
    }
  }
}
