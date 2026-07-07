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
import { SYMBOL } from '../../../../../../enum/symbol.enum';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TranslocoModule } from '@jsverse/transloco';
import { MatInputModule } from '@angular/material/input';
import { DeviceService } from '../../../../../../services/device.service';
import { AsyncPipe } from '@angular/common';

@Component({
  selector: 'app-edit-property',
  imports: [
    MatDialogModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatIconModule,
    MatButtonModule,
    TranslocoModule,
    MatInputModule,
    AsyncPipe,
  ],
  templateUrl: './edit-property.component.html',
  styleUrl: './edit-property.component.scss',
})
export class EditPropertyComponent implements OnInit {
  SYMBOL = SYMBOL;
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly deviceService = inject(DeviceService);

  mobile$ = this.deviceService.isMobile$;

  form!: FormGroup;

  public ngOnInit(): void {
    this.form = new FormGroup({
      price: new FormControl(this.dialogData?.price ?? 0, [
        Validators.required,
        Validators.min(0),
      ]),
      durationInMinutes: new FormControl(
        this.dialogData?.durationInMinutes ?? 0,
        [Validators.required, Validators.min(0)],
      ),
    });
  }

  public onConfirm() {
    this.dialogRef.close(this.form.value);
  }

  public onResetBaseValue() {
    this.form.patchValue(this.dialogData?.base);
    this.form.markAsDirty();
  }
}
