import { Component, inject, OnInit } from '@angular/core';
import { AppModule } from '../../../../../../app.module';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { SYMBOL } from '../../../../../../enum/symbol.enum';

@Component({
  selector: 'app-edit-property',
  imports: [AppModule],
  templateUrl: './edit-property.component.html',
  styleUrl: './edit-property.component.scss',
})
export class EditPropertyComponent implements OnInit {
  SYMBOL = SYMBOL;
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef);

  form!: FormGroup;

  public ngOnInit(): void {
    this.form = new FormGroup({
      price: new FormControl(this.dialogData?.price ?? 0, [
        Validators.required,
        Validators.min(0),
      ]),
      durationInMinutes: new FormControl(
        this.dialogData?.durationInMinutes ?? 0,
        [Validators.required, Validators.min(0)]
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
