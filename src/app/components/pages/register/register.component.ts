import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { AppModule } from '../../../app.module';

@Component({
  selector: 'app-register',
  imports: [AppModule],
  providers: [],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
})
export class RegisterComponent implements OnInit {
  registerForm;
  router = inject(Router);
  authService = inject(AuthService);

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

  onSubmit() {
    if (this.registerForm.valid) {
      this.authService
        .register(this.registerForm.getRawValue())
        .subscribe(() => {
          this.authService.login(this.registerForm.getRawValue()).subscribe();
        });
    }
  }
}
