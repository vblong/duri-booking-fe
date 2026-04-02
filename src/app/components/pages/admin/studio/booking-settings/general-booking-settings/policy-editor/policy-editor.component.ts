import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { QuillModule } from 'ngx-quill';
import { AppModule } from '../../../../../../../app.module';
import { NotificationService } from '../../../../../../../services/notification.service';

@Component({
  selector: 'app-policy-editor',
  imports: [AppModule, QuillModule],
  templateUrl: './policy-editor.component.html',
  styleUrl: './policy-editor.component.scss'
})
export class PolicyEditorComponent implements OnInit {
  private readonly dialogRef = inject(MatDialogRef);
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly noti = inject(NotificationService);

  form!: FormGroup;

  get currentTitleLength() {
    return this.form.get('title')?.value?.length ?? 0;
  }

  get currentContentLength() {
    return this.form.get('content')?.value?.length ?? 0;
  }

  public ngOnInit(): void {
    this.createForm();
    if (this.dialogData?.policy) this.fillForm();
  }

  private createForm() {
    this.form = new FormGroup({
      title: new FormControl(null, [Validators.required]),
      content: new FormControl(null, [Validators.maxLength(1000)]),
      needConsent: new FormControl(false)
    });
  }

  private fillForm() {
    this.form.patchValue(this.dialogData.policy);
  }

  protected async onConfirm() {
    try {
      this.dialogRef.close(this.form.value);
    } catch (err: any) {
      this.noti.showHttpErrorResponse(err);
    }
  }
}
