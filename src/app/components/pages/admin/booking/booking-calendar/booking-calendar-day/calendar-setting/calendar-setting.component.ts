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
      calendarContainerHeight: new FormControl(90, [
        Validators.min(70),
        Validators.max(150),
      ]),
    });
  }

  private async fillForm() {
    // Load current time line color
    let val = localStorage.getItem('currentTimeColor');
    if (val) {
      this.form.get('currentTimeColor')?.patchValue(val);
    }

    val = localStorage.getItem('calendarContainerHeight');
    if (val) this.form.get('calendarContainerHeight')?.patchValue(val);

    this.form
      .get('calendarContainerHeight')
      ?.valueChanges.subscribe((val) => console.log(val));
    this.form.valueChanges.subscribe((value) =>
      console.log('value changed?', value),
    );
  }

  protected onSave() {
    try {
      localStorage.setItem(
        'currentTimeColor',
        this.form.get('currentTimeColor')?.value ?? '#FF0000',
      );
      localStorage.setItem(
        'calendarContainerHeight',
        this.form.get('calendarContainerHeight')?.value ?? 90,
      );

      this.noti.showSaved();
      this.form.markAsPristine();
      this.changed.emit();
    } catch (err) {
      this.noti.showHttpErrorResponse(err);
    }
  }
}
