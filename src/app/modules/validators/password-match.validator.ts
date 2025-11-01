import { AbstractControl } from '@angular/forms';

export function passwordsMatchValidator(form: AbstractControl) {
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
