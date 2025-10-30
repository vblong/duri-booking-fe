import { Component, inject } from '@angular/core';
import { AppModule } from '../../../../../app.module';
import { UserService } from '../../../../../services/user.service';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { DialogRef } from '@angular/cdk/dialog';
import { NotificationService } from '../../../../../services/notification.service';

@Component({
  selector: 'app-set-password',
  imports: [AppModule],
  templateUrl: './set-password.component.html',
  styleUrl: './set-password.component.scss',
})
export class SetPasswordComponent {
  private readonly userService = inject(UserService);
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(DialogRef);
  private readonly notification = inject(NotificationService);

  password = '';
  passwordRepeat = '';
  hide = true;

  public async onSave() {
    try {
      await this.userService.setPassword(this.dialogData?.id, this.password);
      this.notification.showSaved();
      this.dialogRef.close();
    } catch (error_) {
      this.notification.showHttpErrorResponse(error_);
    }
  }
}
