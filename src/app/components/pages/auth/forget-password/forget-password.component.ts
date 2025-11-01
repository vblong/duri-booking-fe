import { Component, inject, OnInit } from '@angular/core';
import { AppModule } from '../../../../app.module';
import { ActivatedRoute, Router } from '@angular/router';
import { NotificationService } from '../../../../services/notification.service';
import { BasePageComponent } from '../../../ui/base-page/base-page.component';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { passwordsMatchValidator } from '../../../../modules/validators/password-match.validator';
import { AuthService } from '../../../../services/auth.service';

enum STEP {
  ONE,
  TWO,
}

@Component({
  selector: 'app-forget-password',
  imports: [AppModule, BasePageComponent],
  templateUrl: './forget-password.component.html',
  styleUrl: './forget-password.component.scss',
})
export class ForgetPasswordComponent implements OnInit {
  STEP = STEP;
  private readonly authService = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  protected readonly router = inject(Router);
  private readonly notification = inject(NotificationService);

  step = STEP.ONE;
  stepOneDone = false;
  hide = true;
  email!: string;
  token!: string;

  form!: FormGroup;
  stepOneForm: FormGroup = new FormGroup({
    email: new FormControl(null, [Validators.required]),
  });

  get redactedEmail() {
    if (!this.email) return '';
    const [localPart, domain] = this.email.split('@');
    if (!domain) return this.email; // invalid email, return as is

    // show first 2 chars or less, then mask
    const visible = localPart.slice(0, 2);
    const masked = '*'.repeat(Math.max(localPart.length - 2, 3));

    return `${visible}${masked}@${domain}`;
  }

  public ngOnInit(): void {
    const { email, token } = this.route.snapshot.queryParams;
    if (!email || !token) {
      this.step = STEP.ONE;
    } else {
      this.email = email;
      this.token = token;
      this.createForm();
      this.step = STEP.TWO;
    }
  }

  private createForm() {
    this.form = new FormGroup(
      {
        newPassword: new FormControl(null, [
          Validators.required,
          Validators.minLength(6),
        ]),
        newPasswordRepeat: new FormControl(null, [
          Validators.required,
          Validators.minLength(6),
        ]),
        email: new FormControl(this.email, [Validators.required]),
        token: new FormControl(this.token, [Validators.required]),
      },
      {
        validators: passwordsMatchValidator,
      }
    );
  }

  public async onSave() {
    try {
      if (this.step === STEP.ONE) {
        await this.authService.resetPassword(this.stepOneForm.value, 1);
        this.stepOneForm.markAsPristine();
        this.stepOneDone = true;
      } else {
        await this.authService.resetPassword(this.form.value, 2);
        this.notification.show('Success');
        this.authService.logout();
        this.router.navigate(['/login']);
        this.form.markAsPristine();
      }
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
