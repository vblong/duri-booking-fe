import {
  Component,
  DestroyRef,
  effect,
  EventEmitter,
  inject,
  OnInit,
  Output,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  MatCheckboxChange,
  MatCheckboxModule,
} from '@angular/material/checkbox';
import { MatDialog } from '@angular/material/dialog';
import { Constants } from '../../../../../../constants';
import { SYMBOL } from '../../../../../../enum/symbol.enum';
import { getImageURLByFilename } from '../../../../../../helper/file.helper';
import { ClientServiceCatalog } from '../../../../../../models/client-service.model';
import { StudioSetting } from '../../../../../../models/studio-settings.model';
import { TimeFormatPipePipe } from '../../../../../../pipes/time-format-pipe.pipe';
import {
  ClientBookingStore,
  StudioCustomPolicy,
} from '../../../../../../services/client-booking.store';
import { StudioSettingsStore } from '../../../../../../services/studio-settings.store';
import { InformationDialogComponent } from '../../../../../ui/dialogs/information/information-dialog/information-dialog.component';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatRadioModule } from '@angular/material/radio';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { StudioStore } from '../../../../../../services/studio.store';
import { AuthService } from '../../../../../../services/auth.service';
import { User } from '../../../../../../models/user.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';

export interface PaymentOption {
  name: string;
  headline: string;
  description: string;
  selected?: boolean;
}

@Component({
  selector: 'app-fill-details',
  imports: [
    MatIconModule,
    CommonModule,
    TranslocoPipe,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
    MatCheckboxModule,
    MatRadioModule,
    TimeFormatPipePipe,
    RouterLink,
  ],
  providers: [TimeFormatPipePipe],
  templateUrl: './fill-details.component.html',
  styleUrl: './fill-details.component.scss',
})
export class FillDetailsComponent implements OnInit {
  SYMBOL = SYMBOL;
  private readonly formBuilder = inject(FormBuilder);
  protected readonly clientBookingStore = inject(ClientBookingStore);
  private readonly studioSettingsStore = inject(StudioSettingsStore);
  private readonly studioStore = inject(StudioStore);
  private readonly matDialog = inject(MatDialog);
  private readonly transloco = inject(TranslocoService);
  private readonly authService = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly timeFormatPipe = inject(TimeFormatPipePipe);

  @Output() newsletterOptInChanged: EventEmitter<boolean> = new EventEmitter();

  user!: User;
  attention = false;
  studioSettings: StudioSetting[] = [];
  studioCustomPolicies: StudioCustomPolicy[] = [];
  selectedServiceCatalogs: ClientServiceCatalog[] = [];
  selectedDate: Date | null = null;
  selectedTime: string = '';
  selectedPaymenOption: PaymentOption | null = null;
  rebookingBefore: number = 6;
  rebookingBeforeStr = '';
  showLoginHint: boolean = true;
  newsletterOptIn: boolean = false;

  paymentOptions: PaymentOption[] = [
    {
      name: 'Client.Booking.Payment.PayOnSite',
      headline: 'Client.Booking.Payment.PayOnsiteDescription',
      description: '',
      selected: true,
    },
    // {
    //   name: 'Zahlung mit Paypal',
    //   headline: 'Bezahlung erfolgt mit PayPal im nächsten Schritt',
    //   description: '',
    //   selected: false,
    // },
  ];

  userForm!: FormGroup;

  @Output() back: EventEmitter<void> = new EventEmitter();

  get loginRedirect(): string {
    return `/login?redirect=${globalThis.location.pathname}`;
  }

  get registerRedirect(): string {
    return `/register?redirect=${globalThis.location.pathname}`;
  }

  get employeeName() {
    if (this.clientBookingStore.employee()?.id !== '0') {
      const employee = this.clientBookingStore?.employee() as any;
      let result = employee?.relationShip?.alias;
      if (result?.length) return result;
      return employee?.name ?? '';
    }
    const autoAssignedEmployee = this.clientBookingStore
      .selectableEmployee()
      .find(
        (e) => e.id === this.clientBookingStore.autoAssignedEmployeeId(),
      ) as any;
    if (autoAssignedEmployee) {
      let name = autoAssignedEmployee?.relationShip?.alias;
      if (!name?.length) name = autoAssignedEmployee?.name ?? '';
      return `${name} ${this.transloco.translate('Client.Booking.FillDetails.AutoAssigned')}`;
    }
    return '';
  }

  constructor() {
    effect(() => {
      const pad = (n: number) => n.toString().padStart(2, '0');
      this.selectedServiceCatalogs =
        this.clientBookingStore.selectedServiceCatalogs();
      this.selectedDate = this.clientBookingStore.dateTime();
      this.selectedTime = `${pad(this.selectedDate?.getUTCHours() ?? 0)}:${pad(
        this.selectedDate?.getUTCMinutes() ?? 0,
      )}`;
      this.userForm.patchValue(this.clientBookingStore.customerDetails());
    });
    this.selectedPaymenOption = this.paymentOptions?.[0];

    effect(() => {
      if (this.clientBookingStore.allPoliciesComplied()) this.attention = false;
    });

    effect(() => {
      const policies = this.clientBookingStore.customPolicies();
      this.loadCustomPolicies(policies);
    });

    effect(() => {
      const settings = this.studioSettingsStore.settings();
      const studio = this.studioStore.getActive();
      if (studio && settings?.length) {
        const rebookingBefore = settings.find(
          (e) => e.studioId === studio.id && e.key === 'cancellationBefore',
        );
        if (rebookingBefore) {
          this.rebookingBefore = Number.parseInt(rebookingBefore.value);
          this.rebookingBeforeStr = this.timeFormatPipe.transform(
            this.rebookingBefore,
          );
        }
      }
    });
  }

  public ngOnInit(): void {
    this.userForm = this.formBuilder.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      notes: [''],
    });

    this.userForm.valueChanges.subscribe((value) => {
      if (
        JSON.stringify(value) !==
        JSON.stringify(this.clientBookingStore.customerDetails())
      )
        this.clientBookingStore.updateCustomerDetails(value);
    });

    this.authService.user$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((user) => {
        if (user) {
          this.user = user;
          this.userForm.patchValue({
            name: user.name,
            email: user.email,
            phone: user.phoneNumber ?? '',
          });
          this.showLoginHint = false;
        } else {
          const localSavedUser = JSON.parse(
            localStorage.getItem('user') ?? '{}',
          );
          if (Object.keys(localSavedUser).length) {
            this.userForm.patchValue({
              name: localSavedUser?.name ?? '',
              email: localSavedUser?.email ?? '',
              phone: localSavedUser?.phoneNumber ?? '',
            });
            this.showLoginHint = false;
          }
        }
      });
  }

  public getImageUrl(filename: string): string {
    return filename
      ? getImageURLByFilename(filename)
      : Constants.PLACEHOLDER_IMAGE_URL;
  }

  private loadCustomPolicies(policies: StudioCustomPolicy[]) {
    this.studioCustomPolicies = policies;
  }

  protected onPolicyCheckChange(id: number, event: MatCheckboxChange) {
    this.clientBookingStore.checkCustomPolicy(id, event.checked);
  }

  public attentionToPolicies() {
    this.triggerAttention();
    this.scrollToTerms();
  }

  triggerAttention() {
    this.attention = true;
    const el = document.getElementById('terms-hint');
    if (!el) return;

    el.classList.remove('attention');

    void el.offsetWidth;

    el.classList.add('attention');
  }

  scrollToTerms() {
    document.getElementById('terms-section')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
  }

  onOpenPolicy(id: number) {
    const policy = this.studioCustomPolicies.find((e) => e.id === id);
    if (!policy) return;
    this.matDialog.open(InformationDialogComponent, {
      data: {
        title: policy.title,
        description: policy.content,
      },
    });
  }
}
