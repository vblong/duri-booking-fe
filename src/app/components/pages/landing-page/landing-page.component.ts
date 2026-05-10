import { Component, inject, OnInit, ViewEncapsulation } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TranslocoModule } from '@jsverse/transloco';
import { GeneralOperationService } from '../../../services/general-operation.service';
import { NotificationService } from '../../../services/notification.service';
import { BasePageComponent } from '../../ui/base-page/base-page.component';
import { TrustComponent } from './trust/trust.component';
import { ProblemSolutionComponent } from './problem-solution/problem-solution.component';
import { FeaturesComponent } from './features/features.component';
import { WhyComponent } from './why/why.component';
import { TestimonialsComponent } from './testimonials/testimonials.component';
import { FaqComponent } from './faq/faq.component';
import { FinalCTAComponent } from './final-cta/final-cta.component';
import { HeroComponent } from './hero/hero.component';
import { LandingPageFooterComponent } from './landing-page-footer/landing-page-footer.component';

@Component({
  selector: 'app-landing-page',
  imports: [
    BasePageComponent,
    TranslocoModule,
    TrustComponent,
    ProblemSolutionComponent,
    FeaturesComponent,
    WhyComponent,
    TestimonialsComponent,
    FaqComponent,
    FinalCTAComponent,
    HeroComponent,
    LandingPageFooterComponent,
  ],
  templateUrl: './landing-page.component.html',
  styleUrl: './landing-page.component.scss',
  encapsulation: ViewEncapsulation.None,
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
