import { Component, inject } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { AppModule } from '../../../../../app.module';
import { User } from '../../../../../models/user.model';
import { NotificationService } from '../../../../../services/notification.service';
import { SupportAccessService } from '../../../../../services/support-access.service';
import { UserService } from '../../../../../services/user.service';

@Component({
  selector: 'app-add-moderator-dialog',
  imports: [AppModule],
  templateUrl: './add-moderator-dialog.component.html',
  styleUrl: './add-moderator-dialog.component.scss',
})
export class AddModeratorDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<AddModeratorDialogComponent>);
  private readonly supportAccessService = inject(SupportAccessService);
  private readonly userService = inject(UserService);
  private readonly notification = inject(NotificationService);

  name = '';
  users: User[] = [];
  selectedUserId = '';
  loading = false;
  saving = false;
  searched = false;

  public async onSearch() {
    const name = this.name.trim();
    if (!name.length) return;

    this.loading = true;
    this.searched = true;
    try {
      this.users = await this.userService.getUsers({ name }, 10, 1);
      this.selectedUserId = '';
    } catch (err: any) {
      this.users = [];
      this.notification.showHttpErrorResponse(err);
    } finally {
      this.loading = false;
    }
  }

  public async onAdd() {
    if (!this.selectedUserId || this.saving) return;

    this.saving = true;
    try {
      await this.supportAccessService.addModerator(this.selectedUserId);
      this.notification.showSaved();
      this.dialogRef.close(true);
    } catch (err: any) {
      this.notification.showHttpErrorResponse(err);
    } finally {
      this.saving = false;
    }
  }
}
