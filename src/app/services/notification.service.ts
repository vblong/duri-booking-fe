import { inject, Injectable } from '@angular/core';
import {
  MatSnackBar,
  MatSnackBarConfig,
  MatSnackBarHorizontalPosition,
  MatSnackBarVerticalPosition,
} from '@angular/material/snack-bar';
import { TranslocoService } from '@jsverse/transloco';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private readonly snackBar = inject(MatSnackBar);
  private readonly transloco = inject(TranslocoService);

  defaultDuration = 2000;
  defaultPanelClass = 'vui-notification-default';

  getConfig(panelClass?: PanelClassType, duration?: number): MatSnackBarConfig {
    return {
      duration: duration ?? this.defaultDuration,
      panelClass: panelClass || this.defaultPanelClass,
      horizontalPosition: 'center' as MatSnackBarHorizontalPosition,
      verticalPosition: 'top' as MatSnackBarVerticalPosition,
    };
  }

  parseHttpErrorResponse(err: any) {
    if (err?.error?.message) return [err?.error?.message];
    try {
      return err?.error?.errors[''];
    } catch {
      return null;
    }
  }

  show(
    message: string,
    action?: string,
    duration?: number,
    panelClass?: PanelClassType,
  ) {
    const config = this.getConfig(panelClass);
    if (duration) config.duration = duration;
    this.snackBar.open(this.transloco.translate(message), action, config);
    if (action) {
      this.snackBar._openedSnackBarRef
        ?.onAction()
        .subscribe(() => this.snackBar.dismiss());
    }
  }

  getHttpErrorMessage(err: any) {
    const errorMsgs = this.parseHttpErrorResponse(err);
    let message = '';
    if (errorMsgs) {
      for (const msg of errorMsgs) {
        message += msg + '\n';
      }
    }
    return message;
  }

  showHttpErrorResponse(err: any, frontendAction?: string) {
    const errorMsgs = this.parseHttpErrorResponse(err);
    let message = '';
    if (errorMsgs) {
      for (const msg of errorMsgs) {
        message += msg + '\n';
      }
    }
    message = message || 'Common.Error.General';
    message = message.trim();
    message = message.startsWith('Error: ') ? message.slice(7) : message;
    this.snackBar.open(
      this.transloco.translate(message),
      undefined,
      this.getConfig('vui-notification-error', 5000),
    );
  }

  showWarnResponse(err: any) {
    this.snackBar.open(
      this.transloco.translate(err),
      undefined,
      this.getConfig('vui-notification-warning', 5000),
    );
  }

  showError(message: string, translate: boolean = true) {
    if (!message.length) return;
    this.snackBar.open(
      translate ? this.transloco.translate(message) : message,
      undefined,
      this.getConfig('vui-notification-error'),
    );
  }

  showGeneralError() {
    this.showError('Common.Error.General');
  }

  showForbiddenError() {
    this.showError('Common.Error.Forbidden');
  }

  showNotFoundError() {
    this.showError('Common.Error.NotFound');
  }

  showSaved() {
    this.snackBar.open(
      this.transloco.translate('Common.Saved'),
      undefined,
      this.getConfig('vui-notification-success'),
    );
  }

  showDeleted() {
    this.snackBar.open(
      this.transloco.translate('Common.Deleted'),
      undefined,
      this.getConfig('vui-notification-success'),
    );
  }
}
export type PanelClassType =
  | 'vui-notification-default'
  | 'vui-notification-success'
  | 'vui-notification-warning'
  | 'vui-notification-error';
