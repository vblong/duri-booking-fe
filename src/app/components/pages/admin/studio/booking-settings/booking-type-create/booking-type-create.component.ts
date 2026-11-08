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
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { BookingType } from '../../../../../../models/booking-type.model';
import { Studio } from '../../../../../../models/studio.model';
import { BookingTypeService } from '../../../../../../services/booking-type.service';
import { NotificationService } from '../../../../../../services/notification.service';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-booking-type-create',
  imports: [
    MatDialogModule,
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCheckboxModule,
    TranslocoPipe,
  ],
  templateUrl: './booking-type-create.component.html',
  styleUrl: './booking-type-create.component.scss',
})
export class BookingTypeCreateComponent implements OnInit {
  private readonly bookingTypeService = inject(BookingTypeService);
  private readonly matDialog = inject(MatDialog);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly notification = inject(NotificationService);

  form!: FormGroup;
  studio!: Studio;
  bookingType!: BookingType;
  editMode = false;

  public ngOnInit(): void {
    this.studio = this.dialogData?.studio ?? null;
    this.bookingType = this.dialogData?.bookingType ?? null;
    this.createForm();
  }

  private createForm() {
    this.form = new FormGroup({
      name: new FormControl('', [Validators.required]),
      studioId: new FormControl(this.studio.id, [Validators.required]),
      flexibleTime: new FormControl(false, [Validators.required]),
      internal: new FormControl(false, [Validators.required]),
      default: new FormControl(false, [Validators.required]),
      multi_days: new FormControl(false, [Validators.required]),
      borderColor: new FormControl('#3d3d3d', [Validators.required]),
      backgroundColor: new FormControl('#949494', [Validators.required]),
      fontColor: new FormControl('#f7f7f7', [Validators.required]),
    });

    if (this.bookingType) {
      this.editMode = true;
      this.form.patchValue(this.bookingType);
      this.form.addControl(
        'id',
        new FormControl(this.bookingType.id, [Validators.required]),
      );
    }
  }

  public async onSave() {
    try {
      let bookingType;
      if (this.editMode) {
        bookingType = await this.bookingTypeService.update(this.form.value);
      } else {
        bookingType = await this.bookingTypeService.create(
          this.studio.id,
          this.form.value,
        );
      }
      this.dialogRef.close(bookingType);
      this.notification.showSaved();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
