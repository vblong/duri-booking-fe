import { Component, inject, OnInit } from '@angular/core';
import { AppModule } from '../../../../app.module';
import { AuthService } from '../../../../services/auth.service';
import { NotificationService } from '../../../../services/notification.service';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';

@Component({
  selector: 'app-user-change-password',
  imports: [AppModule],
  templateUrl: './user-change-password.component.html',
  styleUrl: './user-change-password.component.scss',
})
export class UserChangePasswordComponent {
  private readonly authService = inject(AuthService);
  private readonly notification = inject(NotificationService);
  hide = true;
  form: FormGroup = new FormGroup(
    {
      oldPassword: new FormControl(null, [Validators.required]),
      newPassword: new FormControl(null, [
        Validators.required,
        Validators.minLength(6),
      ]),
      newPasswordRepeat: new FormControl(null, [
        Validators.required,
        Validators.minLength(6),
      ]),
    },
    {
      validators: this.passwordsMatchValidator,
    }
  );

  public async onSave() {
    try {
      await this.authService.changePassword(this.form.value);
      this.notification.showSaved();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  passwordsMatchValidator(form: AbstractControl) {
    const password = form.get('newPassword')?.value;
    const confirm = form.get('newPasswordRepeat')?.value;
    if (password && confirm && password !== confirm) {
      form.get('newPasswordRepeat')?.setErrors({ passwordMismatch: true });
    } else {
      let errors = { ...form.get('newPasswordRepeat')?.errors };
      delete errors['passwordMismatch'];
      form
        .get('newPasswordRepeat')
        ?.setErrors(Object.keys(errors).length ? errors : null);
    }
    return null;
  }
}
