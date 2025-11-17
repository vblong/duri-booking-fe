import { Component, inject, OnInit } from '@angular/core';
import { AppModule } from '../../../../app.module';
import { BasePageComponent } from '../../../ui/base-page/base-page.component';
import { AuthService } from '../../../../services/auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { NotificationService } from '../../../../services/notification.service';

@Component({
  selector: 'app-verify-email',
  imports: [AppModule, BasePageComponent],
  templateUrl: './verify-email.component.html',
  styleUrl: './verify-email.component.scss',
})
export class VerifyEmailComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  protected readonly router = inject(Router);
  private readonly notification = inject(NotificationService);

  email!: string;
  token!: string;
  success!: boolean;
  message!: string;
  public ngOnInit() {
    const { email, token } = this.route.snapshot.queryParams;
    if (!email || !token) {
      this.notification.showError('An unexpected error has occured');
      return;
    }
    this.email = email;
    this.token = token;

    this.verify();
  }

  private async verify() {
    try {
      await this.authService.verifyEmail({
        email: this.email,
        token: this.token,
      });
      this.success = true;
    } catch (err) {
      this.message = this.notification.getHttpErrorMessage(err);
      this.success = false;
    }
  }
}
