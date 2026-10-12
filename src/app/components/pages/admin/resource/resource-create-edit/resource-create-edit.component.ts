import { DialogRef } from '@angular/cdk/dialog';
import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { AppModule } from '../../../../../app.module';
import { Resource } from '../../../../../models/resource.model';
import { Studio } from '../../../../../models/studio.model';
import { NotificationService } from '../../../../../services/notification.service';
import { ResourceService } from '../../../../../services/resource.service';
import { StudioStore } from '../../../../../services/studio.store';

@Component({
  selector: 'app-resource-create-edit',
  imports: [AppModule],
  templateUrl: './resource-create-edit.component.html',
  styleUrl: './resource-create-edit.component.scss',
})
export class ResourceCreateEditComponent implements OnInit {
  private readonly resourceService = inject(ResourceService);
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly notification = inject(NotificationService);
  private readonly studioStore = inject(StudioStore);
  private readonly dialogRef = inject(DialogRef);
  editMode: boolean = false;
  resource!: Resource;
  form!: FormGroup;
  studio!: Studio;

  public ngOnInit(): void {
    this.createForm();

    if (this.dialogData?.resource && this.dialogData?.studio) {
      this.resource = this.dialogData?.resource;
      this.studio = this.dialogData?.studio;
      this.editMode = true;
      this.fillForm();
    } else {
      const as = this.studioStore.getActive();
      if (as) {
        this.studio = as;
        this.form.patchValue({ studioId: as.id });
      }
    }
  }

  private createForm() {
    this.form = new FormGroup({
      id: new FormControl(0, [Validators.required]),
      name: new FormControl(null, [Validators.required]),
      studioId: new FormControl(null, [Validators.required]),
      quantity: new FormControl(1, [Validators.required, Validators.min(1)]),
    });
  }

  private fillForm() {
    this.form.patchValue({
      id: this.resource.id,
      studioId: this.resource.studioId,
      name: this.resource.name,
      quantity: this.resource.quantity,
    });
  }

  public async onSave() {
    try {
      if (this.editMode) {
        await this.resourceService.update(this.studio.id, this.form.value);
      } else {
        await this.resourceService.create(this.studio.id, this.form.value);
        this.dialogRef.close();
      }
      this.notification.showSaved();
      this.form.markAsPristine();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
