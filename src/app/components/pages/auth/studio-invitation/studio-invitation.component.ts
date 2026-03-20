import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { AppModule } from '../../../../app.module';
import { BasePageComponent } from '../../../ui/base-page/base-page.component';
import { ActivatedRoute, Router } from '@angular/router';
import { StudioEmployeeService } from '../../../../services/studio-employee.service';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { NotificationService } from '../../../../services/notification.service';
import { AuthService } from '../../../../services/auth.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { User } from '../../../../models/user.model';

@Component({
  selector: 'app-studio-invitation',
  imports: [AppModule, BasePageComponent],
  templateUrl: './studio-invitation.component.html',
  styleUrl: './studio-invitation.component.scss',
})
export class StudioInvitationComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  protected readonly router = inject(Router);
  private readonly studioEmployeeService = inject(StudioEmployeeService);
  private readonly notification = inject(NotificationService);
  private readonly authService = inject(AuthService);
  private readonly destroyedRef = inject(DestroyRef)

  needPassword!: boolean;
  inviter!: string;
  studio!: string;
  hide = true;
  invitationForm!: FormGroup;
  invitationAccepted = false;
  invitationDeclined = false;
  invitationNotFound = false;
  loggedInUser!: User;

  get canViewInvitation() {
    let result = true;
    if (this.loggedInUser && this.differentUser) {
      // Current session is there and invitation is for someone else
      result = false;
    } else if (!this.loggedInUser && !this.needPassword) {
      // Current session is not there, invitation is for existing user, hence login to the correct account required
      result = false
    }
    return result;
  }

  get differentUser() {
    return this.invitationForm.get('email')?.value !== this.loggedInUser?.email
  }

  public ngOnInit(): void {
    const authenticated = this.authService.isAuthenticated();
    if (authenticated) {
      this.authService.me().pipe(takeUntilDestroyed(this.destroyedRef)).subscribe((u) => {
        this.loggedInUser = u;
      })
    }

    this.createForm();
    this.extractParams();
  }

  private createForm() {
    this.invitationForm = new FormGroup(
      {
        token: new FormControl(null, [Validators.required]),
        email: new FormControl(null, [Validators.required]),
        password: new FormControl(null),
        passwordRepeat: new FormControl(null),
        userId: new FormControl(null, [Validators.required]),
      },
      {
        validators: this.passwordsMatchValidator,
      }
    );
  }

  private extractParams() {
    const { token, email, uId } = this.route.snapshot.queryParams;
    this.invitationForm.patchValue({
      token,
      email,
      userId: uId,
    });
    this.invitationForm.get('email')?.disable();
    this.getInvitation();
  }

  private async getInvitation() {
    try {
      const invitationMeta = await this.studioEmployeeService.getInvitation(
        this.invitationForm.get('token')?.value,
        this.invitationForm.get('userId')?.value,
        this.invitationForm.get('email')?.value
      );
      this.inviter = invitationMeta?.inviter;
      this.studio = invitationMeta?.studio;
      this.needPassword = invitationMeta?.userExisted === false;
      if (this.needPassword) {
        this.invitationForm
          .get('password')
          ?.setValidators([Validators.required, Validators.minLength(6)]);
        this.invitationForm
          .get('passwordRepeat')
          ?.setValidators([Validators.required, Validators.minLength(6)]);
      } else {
        this.invitationForm.get('password')?.setValidators([]);
        this.invitationForm.get('passwordRepeat')?.setValidators([]);
        this.invitationForm.markAsDirty();
      }
      this.invitationForm.get('password')?.updateValueAndValidity();
      this.invitationForm.get('passwordRepeat')?.updateValueAndValidity();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
      this.invitationNotFound = true;
    }
  }

  passwordsMatchValidator(form: AbstractControl) {
    const password = form.get('password')?.value;
    const confirm = form.get('passwordRepeat')?.value;
    if (password && confirm && password !== confirm) {
      form.get('passwordRepeat')?.setErrors({ passwordMismatch: true });
    } else {
      let errors = { ...form.get('passwordRepeat')?.errors };
      delete errors['passwordMismatch'];
      form
        .get('passwordRepeat')
        ?.setErrors(Object.keys(errors).length ? errors : null);
    }
    return null;
  }

  public async onAccept() {
    try {
      await this.studioEmployeeService.acceptInvitation({
        ...this.invitationForm.value,
        email: this.invitationForm.get('email')?.value,
      });
      this.invitationAccepted = true;
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  public async onDecline() {
    try {
      await this.studioEmployeeService.declineInvitation({
        ...this.invitationForm.value,
        email: this.invitationForm.get('email')?.value,
      });
      this.invitationDeclined = true;
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
