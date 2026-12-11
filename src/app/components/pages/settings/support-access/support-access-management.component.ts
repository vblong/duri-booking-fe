import { Component, inject, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { AppModule } from '../../../../app.module';
import { Studio } from '../../../../models/studio.model';
import {
  ModeratorAccount,
  StudioSupportAccess,
} from '../../../../models/support-access.model';
import { NotificationService } from '../../../../services/notification.service';
import { StudioService } from '../../../../services/studio.service';
import { StudioStore } from '../../../../services/studio.store';
import { SupportAccessService } from '../../../../services/support-access.service';
import { ConfirmationDialogComponent } from '../../../ui/dialogs/confirmation/confirmation-dialog.component';
import { AddModeratorDialogComponent } from './add-moderator-dialog/add-moderator-dialog.component';
import { GrantSupportAccessDialogComponent } from './grant-support-access-dialog/grant-support-access-dialog.component';
import { ExtendSupportAccessDialogComponent } from './extend-support-access-dialog/extend-support-access-dialog.component';

@Component({
  selector: 'app-support-access-management',
  imports: [AppModule],
  templateUrl: './support-access-management.component.html',
  styleUrl: './support-access-management.component.scss',
})
export class SupportAccessManagementComponent implements OnInit {
  private readonly supportAccessService = inject(SupportAccessService);
  private readonly studioService = inject(StudioService);
  private readonly studioStore = inject(StudioStore);
  private readonly dialog = inject(MatDialog);
  private readonly notification = inject(NotificationService);

  moderators: ModeratorAccount[] = [];
  studios: Studio[] = [];
  selectedStudioId = '';
  accesses: StudioSupportAccess[] = [];
  memberIds = new Set<string>();
  loading = false;
  membersLoading = false;

  private accessRequestId = 0;
  private membersRequestId = 0;

  get selectedStudio() {
    return this.studios.find((studio) => studio.id === this.selectedStudioId);
  }

  /**
   * Moderators that may receive support access to the selected studio.
   * Regular members and the studio owner are excluded because the backend
   * rejects them with "User is already a member of this studio".
   */
  get eligibleModerators() {
    const ownerId = this.selectedStudio?.createdBy;
    return this.moderators.filter(
      (moderator) =>
        moderator.id !== ownerId && !this.memberIds.has(moderator.id),
    );
  }

  public ngOnInit(): void {
    void this.init();
  }

  public async onStudioChange(studioId: string) {
    this.selectedStudioId = studioId;
    await Promise.all([this.loadAccesses(), this.loadMembers()]);
  }

  public async onAddModerator() {
    const dialogRef = this.dialog.open(AddModeratorDialogComponent, {
      width: '600px',
      maxWidth: '95vw',
    });
    const added = await firstValueFrom(dialogRef.afterClosed());
    if (added) await this.loadModerators();
  }

  public async onRemoveModerator(moderator: ModeratorAccount) {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      data: {
        title: 'Sysadmin.SupportAccess.Moderators.RemoveTitle',
        description: 'Sysadmin.SupportAccess.Moderators.RemoveDescription',
        confirm: 'Sysadmin.SupportAccess.Moderators.Remove',
      },
    });
    const confirmed = await firstValueFrom(dialogRef.afterClosed());
    if (!confirmed) return;

    try {
      await this.supportAccessService.removeModerator(moderator.id);
      this.notification.showDeleted();
      await Promise.all([this.loadModerators(), this.loadAccesses()]);
    } catch (err: any) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  public async onGrant() {
    if (!this.selectedStudioId) return;

    // Re-check regular memberships right before opening the dialog.
    await this.loadMembers();
    const eligibleModerators = this.eligibleModerators;
    if (!eligibleModerators.length) return;

    const dialogRef = this.dialog.open(GrantSupportAccessDialogComponent, {
      data: {
        studioId: this.selectedStudioId,
        moderators: eligibleModerators,
      },
      width: '600px',
      maxWidth: '95vw',
    });
    const granted = await firstValueFrom(dialogRef.afterClosed());
    if (granted) await this.loadAccesses();
  }

  public async onExtend(access: StudioSupportAccess) {
    const dialogRef = this.dialog.open(ExtendSupportAccessDialogComponent, {
      data: {
        studioId: this.selectedStudioId,
        access,
      },
      width: '500px',
      maxWidth: '95vw',
    });
    const extended = await firstValueFrom(dialogRef.afterClosed());
    if (extended) await this.loadAccesses();
  }

  public async onRevoke(access: StudioSupportAccess) {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      data: {
        title: 'Sysadmin.SupportAccess.Grants.RevokeTitle',
        description: 'Sysadmin.SupportAccess.Grants.RevokeDescription',
        confirm: 'Sysadmin.SupportAccess.Grants.Revoke',
      },
    });
    const confirmed = await firstValueFrom(dialogRef.afterClosed());
    if (!confirmed) return;

    try {
      await this.supportAccessService.revoke(this.selectedStudioId, access.id);
      this.notification.showDeleted();
      await this.loadAccesses();
    } catch (err: any) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  private async init() {
    await Promise.all([this.loadModerators(), this.loadStudios()]);

    const activeStudioId = this.studioStore.getActive()?.id;
    this.selectedStudioId =
      this.studios.find((studio) => studio.id === activeStudioId)?.id ??
      this.studios[0]?.id ??
      '';

    await this.loadAccesses();
    await this.loadMembers();
  }

  private async loadModerators() {
    try {
      this.moderators = await this.supportAccessService.listModeratorAccounts();
    } catch (err: any) {
      this.moderators = [];
      this.notification.showHttpErrorResponse(err);
    }
  }

  private async loadStudios() {
    try {
      this.studios = await this.studioService.getAll();
    } catch (err: any) {
      this.studios = [];
      this.notification.showHttpErrorResponse(err);
    }
  }

  private async loadMembers() {
    const requestId = ++this.membersRequestId;

    if (!this.selectedStudioId) {
      this.memberIds = new Set();
      return;
    }

    this.membersLoading = true;
    try {
      const members = await this.supportAccessService.getStudioMembers(
        this.selectedStudioId,
      );
      if (requestId === this.membersRequestId) {
        this.memberIds = new Set(members.map((member) => member.id));
      }
    } catch (err: any) {
      if (requestId === this.membersRequestId) this.memberIds = new Set();
      this.notification.showHttpErrorResponse(err);
    } finally {
      if (requestId === this.membersRequestId) this.membersLoading = false;
    }
  }

  private async loadAccesses() {
    const requestId = ++this.accessRequestId;

    if (!this.selectedStudioId) {
      this.accesses = [];
      return;
    }

    this.loading = true;
    try {
      const accesses = await this.supportAccessService.listActive(
        this.selectedStudioId,
      );
      if (requestId === this.accessRequestId) this.accesses = accesses;
    } catch (err: any) {
      if (requestId === this.accessRequestId) this.accesses = [];
      this.notification.showHttpErrorResponse(err);
    } finally {
      if (requestId === this.accessRequestId) this.loading = false;
    }
  }
}
