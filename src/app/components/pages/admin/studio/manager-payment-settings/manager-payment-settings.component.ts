import { Component, inject, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AppModule } from '../../../../../app.module';
import { PaymentMetadata } from '../../../../../models/payment-metadata.model';
import { PaymentStudio } from '../../../../../models/payment-studio.model';
import { PaymentType } from '../../../../../models/payment-type.model';
import { Studio } from '../../../../../models/studio.model';
import { NotificationService } from '../../../../../services/notification.service';
import { PaymentMetadataService } from '../../../../../services/payment-metadata.service';
import { PaymentStudioService } from '../../../../../services/payment-studio.service';
import { PaymentService } from '../../../../../services/payment.service';

@Component({
  selector: 'app-manager-payment-settings',
  imports: [AppModule],
  templateUrl: './manager-payment-settings.component.html',
  styleUrl: './manager-payment-settings.component.scss',
})
export class ManagerPaymentSettingsComponent implements OnInit {
  private readonly paymentService = inject(PaymentService);
  private readonly paymentMetadataService = inject(PaymentMetadataService);
  private readonly paymentStudioService = inject(PaymentStudioService);
  private readonly notification = inject(NotificationService);

  forms: FormGroup[] = [];
  formsFields: any[] = [];
  formFields: any[] = [];

  selectedPaymentTypeId = new FormControl(-1);
  paymentTypeDisabled: boolean = false;
  get selectedPaymentType() {
    return this.paymentTypes.find(
      (e) => e.id === this.selectedPaymentTypeId.value
    );
  }
  get selectedPaymentStudio() {
    return this.paymentStudio.find(
      (ps) => ps.paymentTypeId === this.selectedPaymentTypeId.value
    );
  }
  get selectedForm() {
    const updatedFormIndex = this.paymentTypes.findIndex(
      (pt) => pt.id === this.selectedPaymentTypeId.value
    );
    return this.forms.at(updatedFormIndex);
  }
  paymentTypes: PaymentType[] = [];
  paymentStudio: PaymentStudio[] = [];
  paymentMetadata: PaymentMetadata[] = [];
  @Input({ required: true }) studio!: Studio;
  public ngOnInit(): void {
    if (this.studio) {
      this.loadPaymentTypes();
      this.loadPaymentMetadatas();
      this.loadPaymentStudio();
    }

    this.selectedPaymentTypeId.valueChanges.subscribe(
      (value: number | null) => {
        this.onPaymentTypeChange(value);
      }
    );
  }

  private async loadPaymentTypes() {
    this.paymentTypes = await this.paymentService.getAll();
  }

  private async loadPaymentMetadatas() {
    this.paymentMetadata = await this.paymentMetadataService.getAll();
  }

  private async loadPaymentStudio() {
    this.paymentStudio = await this.paymentStudioService.getByStudioId(
      this.studio.id
    );
    this.createForm();
  }

  private createForm() {
    this.paymentTypes.forEach((pt: PaymentType) => {
      const requiredMetas = this.paymentMetadata.filter(
        (e) => e.paymentTypeId === pt.id
      );
      const psForm = new FormGroup({});
      const formFields: any[] = [];
      requiredMetas.forEach((meta: PaymentMetadata) => {
        const fieldName = meta.name.toLowerCase().replace(' ', '_');
        const validators = [];
        if (meta.required) validators.push(Validators.required);
        psForm.addControl(fieldName, new FormControl(null, validators));
        formFields.push({ ...meta, fieldName: fieldName });
      });
      const savedPaymentStudio = this.paymentStudio.find(
        (e) => e.paymentTypeId === pt.id
      );
      if (savedPaymentStudio) {
        const savedMeta = JSON.parse(savedPaymentStudio.metaData);
        psForm.patchValue(savedMeta);
      }
      this.forms.push(psForm);
      this.formsFields.push(formFields);
    });
  }

  public onPaymentTypeChange(ptId: number | null) {
    if (!ptId) return;

    const sps = this.selectedPaymentStudio;
    this.paymentTypeDisabled = !sps?.enable;
  }

  public async onSave() {
    try {
      const paymentStudioToUpdate = this.paymentStudio.find(
        (ps) => ps.paymentTypeId === this.selectedPaymentTypeId.value
      );
      if (!paymentStudioToUpdate) {
        this.notification.showWarnResponse('Payment type not found');
        return;
      }

      if (!this.selectedForm) {
        this.notification.showHttpErrorResponse('No form found');
        return;
      }
      paymentStudioToUpdate.metaData = JSON.stringify(this.selectedForm.value);
      await this.paymentStudioService.update(paymentStudioToUpdate);
      this.notification.showSaved();
      this.selectedForm.markAsPristine();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
