import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { AppModule } from '../../../../app.module';
import { AuthService } from '../../../../services/auth.service';
import { User } from '../../../../models/user.model';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NotificationService } from '../../../../services/notification.service';
import { UserService } from '../../../../services/user.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-user-info',
  imports: [AppModule],
  templateUrl: './user-info.component.html',
  styleUrl: './user-info.component.scss',
})
export class UserInfoComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly userService = inject(UserService);
  private readonly notification = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  user!: User;

  form: FormGroup = new FormGroup({
    name: new FormControl('', [Validators.required]),
    description: new FormControl(''),
    address: new FormControl(''),
  });

  public ngOnInit(): void {
    this.authService.user$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((u) => {
        if (u) {
          this.user = u;
          this.form.patchValue(this.user);
        }
      });
  }

  public async onSave() {
    try {
      await this.userService.update(this.form.value);
      this.notification.showSaved();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
