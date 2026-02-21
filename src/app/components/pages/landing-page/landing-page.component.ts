import { Component, inject, OnInit } from '@angular/core';
import { AppModule } from '../../../app.module';
import { BasePageComponent } from '../../ui/base-page/base-page.component';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { GeneralOperationService } from '../../../services/general-operation.service';
import { NotificationService } from '../../../services/notification.service';
import { TranslocoModule, TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-landing-page',
  imports: [AppModule, BasePageComponent, TranslocoModule],
  templateUrl: './landing-page.component.html',
  styleUrl: './landing-page.component.scss',
})
export class LandingPageComponent implements OnInit {
  private readonly generalService = inject(GeneralOperationService);
  private readonly notification = inject(NotificationService);

  form!: FormGroup;
  sent: boolean = false;
  public ngOnInit(): void {
    this.form = new FormGroup({
      name: new FormControl(null, [Validators.required]),
      contact: new FormControl(null, [Validators.required]),
      message: new FormControl(null, [Validators.required]),
    });
  }

  public async onSubmit() {
    try {
      await this.generalService.sendContact(this.form.value);
      this.notification.show('Success');
      this.form.markAsPristine();
      this.form.patchValue(
        { name: null, contact: null, message: null },
        { emitEvent: false },
      );
      this.sent = true;
    } catch (err: any) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
