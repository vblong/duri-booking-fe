import { Component, inject, OnInit } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { CustomerTag } from '../../../../../models/customer.model';
import { Studio } from '../../../../../models/studio.model';
import { CustomerTagService } from '../../../../../services/customer-tag.service';
import { NotificationService } from '../../../../../services/notification.service';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-customer-tag-create-edit',
  imports: [
    TranslocoPipe,
    MatDialogModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatButtonModule,
  ],
  templateUrl: './customer-tag-create-edit.component.html',
  styleUrl: './customer-tag-create-edit.component.scss',
})
export class CustomerTagCreateEditComponent implements OnInit {
  private readonly customerTagService = inject(CustomerTagService);
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly noti = inject(NotificationService);

  studio!: Studio;
  tag!: CustomerTag;
  editMode = false;
  form: FormGroup = new FormGroup({});
  public ngOnInit(): void {
    if (this.dialogData?.tag) {
      this.tag = this.dialogData?.tag;
      this.editMode = true;
    }

    if (this.dialogData?.studio) {
      this.studio = this.dialogData?.studio;
    }

    if (this.studio) this.createForm();
  }

  private async createForm() {
    this.form = new FormGroup({
      id: new FormControl(this.tag?.id ?? null),
      name: new FormControl(this.tag?.name ?? null, [Validators.required]),
      studioId: new FormControl(this.studio.id),
    });
  }

  protected async onSave() {
    try {
      if (this.editMode) {
        await this.customerTagService.update(
          this.studio.id,
          this.form.get('name')?.value,
          this.form.get('id')?.value,
        );
      } else {
        await this.customerTagService.create(
          this.studio.id,
          this.form.get('name')?.value,
        );
      }
      this.noti.showSaved();
      this.dialogRef.close();
    } catch (err: any) {
      this.noti.showHttpErrorResponse(err);
    }
  }
}
