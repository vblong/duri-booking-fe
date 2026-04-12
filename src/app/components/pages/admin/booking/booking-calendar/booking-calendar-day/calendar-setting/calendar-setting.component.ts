import { Component, EventEmitter, inject, OnInit, Output } from '@angular/core';
import { AppModule } from '../../../../../../../app.module';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NotificationService } from '../../../../../../../services/notification.service';

@Component({
  selector: 'app-calendar-setting',
  imports: [AppModule],
  templateUrl: './calendar-setting.component.html',
  styleUrl: './calendar-setting.component.scss',
})
export class CalendarSettingComponent implements OnInit {
  private readonly noti = inject(NotificationService);

  protected currentTimeColor: string = '#FF0000';

  @Output() changed = new EventEmitter();
  form!: FormGroup;
  public ngOnInit(): void {
    this.createForm();
    this.fillForm();
  }

  private createForm() {
    this.form = new FormGroup({
      currentTimeColor: new FormControl('#FF0000', [Validators.required]),
    });
  }

  private async fillForm() {
    // Load current time line color
    const val = localStorage.getItem('currentTimeColor');
    if (val) {
      this.form.get('currentTimeColor')?.patchValue(val);
    }
  }

  protected onSave() {
    try {
      localStorage.setItem(
        'currentTimeColor',
        this.form.get('currentTimeColor')?.value ?? '#FF0000',
      );
      this.noti.showSaved();
      this.form.markAsPristine();
      this.changed.emit();
    } catch (err) {
      this.noti.showHttpErrorResponse(err);
    }
  }
}
