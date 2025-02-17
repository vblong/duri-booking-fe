import { Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { AppModule } from '../../../../../app.module';

export interface ServiceDialogData {
  name?: string;
  description?: string;
  image?: File;
}

@Component({
  selector: 'app-create-update-service-dialog',
  imports: [AppModule],
  styleUrl: './create-update-service-dialog.component.scss',
  templateUrl: './create-update-service-dialog.component.html',
})
export class CreateUpdateServiceDialogComponent {
  // categoryForm: FormGroup;
  selectedFile: File | null = null;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<CreateUpdateServiceDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ServiceDialogData
  ) {
    // this.categoryForm = this.fb.group({
    //   name: [data?.name || '', Validators.required],
    //   description: [data?.description || ''],
    //   image: [null],
    // });
  }

  onFileSelect(event: Event) {
    const file = (event.target as HTMLInputElement)?.files?.[0] || null;
    this.selectedFile = file;
  }

  save() {
    // if (this.categoryForm.valid) {
    //   const formData: CategoryDialogData = {
    //     ...this.categoryForm.value,
    //     image: this.selectedFile,
    //   };
    //   this.dialogRef.close(formData);
    // }
  }
}
