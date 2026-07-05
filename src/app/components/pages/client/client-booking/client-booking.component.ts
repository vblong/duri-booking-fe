import { animate, style, transition, trigger } from '@angular/animations';
import { NgIf } from '@angular/common';
import {
  Component,
  DestroyRef,
  effect,
  inject,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { environment } from '../../../../../environments/environment';
import { BookingType } from '../../../../models/booking-type.model';
import {
  ClientService,
  ClientServiceCatalog,
  ClientServiceExtra,
  ClientServiceGroup,
} from '../../../../models/client-service.model';
import { StudioSetting } from '../../../../models/studio-settings.model';
import { Studio } from '../../../../models/studio.model';
import { User } from '../../../../models/user.model';
import { TimeFormatPipePipe } from '../../../../pipes/time-format-pipe.pipe';
import { BookingTypeService } from '../../../../services/booking-type.service';
import { ClientBookingService } from '../../../../services/client-booking.service';
import { ClientBookingStore } from '../../../../services/client-booking.store';
import { NotificationService } from '../../../../services/notification.service';
import { ServiceService } from '../../../../services/service.service';
import { StudioEmployeeService } from '../../../../services/studio-employee.service';
import { StudioSettingsService } from '../../../../services/studio-settings.service';
import { StudioStore } from '../../../../services/studio.store';
import { BasePageComponent } from '../../../ui/base-page/base-page.component';
import { InformationDialogComponent } from '../../../ui/dialogs/information/information-dialog/information-dialog.component';
import { ConfirmBookingChangedComponent } from './components/confirm-booking-changed/confirm-booking-changed.component';
import { FillDetailsComponent } from './components/fill-details/fill-details.component';
import { ServiceSelectionComponent } from './components/service-selection/service-selection.component';
import { TimeSelectionComponent } from './components/time-selection/time-selection.component';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../../../services/auth.service';
import { lastValueFrom } from 'rxjs';
import { TokenService } from '../../../../services/token.service';

export enum BOOKING_STATE {
  SELECT_EMPLOYEE,
  SELECT_SERVICE,
  SELECT_TIME,
  FILL_DETAILS,
  CONFIRM,
}
@Component({
  selector: 'app-client-booking',
  imports: [
    BasePageComponent,
    TranslocoPipe,
    MatIconModule,
    NgIf,
    MatButtonModule,
    ServiceSelectionComponent,
    TimeSelectionComponent,
    FillDetailsComponent,
    TimeFormatPipePipe,
  ],
  templateUrl: './client-booking.component.html',
  styleUrl: './client-booking.component.scss',
  animations: [
    trigger('priceChange', [
      transition('* => *', [
        style({ transform: 'scale(1)', backgroundColor: '#fff' }),
        animate(
          '300ms ease',
          style({
            transform: 'scale(1.5)',
            color: '#ffc400ff',
          }),
        ),
        animate(
          '300ms ease',
          style({
            transform: 'scale(1)',
            color: 'black',
            backgroundColor: '#fff',
          }),
        ),
      ]),
    ]),
  ],
})
export class ClientBookingComponent implements OnInit {
  BOOKING_STATE = BOOKING_STATE;

  private readonly matDialog = inject(MatDialog);
  private readonly studioEmployeeService = inject(StudioEmployeeService);
  private readonly studioStore = inject(StudioStore);
  private readonly studioSettingsService = inject(StudioSettingsService);
  private readonly notification = inject(NotificationService);
  private readonly clientBookingService = inject(ClientBookingService);
  private readonly bookingTypeService = inject(BookingTypeService);
  private readonly serviceService = inject(ServiceService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly transloco = inject(TranslocoService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly authService = inject(AuthService);
  private readonly tokenService = inject(TokenService);

  protected readonly clientBookingStore = inject(ClientBookingStore);

  studioId!: string;
  studioSlug!: string;
  studioLoading: boolean = true;
  animatedPrice = false;

  readonly panelOpenState = signal(false);

  fillDetailsComponent = viewChild<FillDetailsComponent>(
    'fillDetailsComponent',
  );

  bookingStates = [
    BOOKING_STATE.SELECT_SERVICE,
    BOOKING_STATE.SELECT_TIME,
    BOOKING_STATE.FILL_DETAILS,
  ];
  currentBookingStateIndex = 0;

  serviceState: ClientServiceCatalog[] = [];
  bookingState = BOOKING_STATE.SELECT_SERVICE;
  editBookingMode = false;
  backendServicesMapped = false;
  bookingTypes: BookingType[] = [];
  bookingTypeId: string = '';
  employeeId: string = '';
  employees: User[] = [];
  studio: Studio | null = null;
  studioSettings: StudioSetting[] = [];

  sessionRestored = false;
  sessionEmployeeRestored = signal<boolean>(false);
  sessionServicesRestored = signal<boolean>(false);
  sessionDatetimeRestored = signal<boolean>(false);
  sessionCustomerRestored = signal<boolean>(false);

  get unOperatedStudio() {
    return (
      !this.studio ||
      this.bookingTypeId === '' ||
      this.clientBookingStore.employee()?.id === ''
    );
  }

  get canGoNext() {
    let canGo = false;
    if (
      this.bookingStates[this.currentBookingStateIndex] ===
      BOOKING_STATE.SELECT_SERVICE
    ) {
      canGo = this.someServiceSelected();
    } else if (
      this.bookingStates[this.currentBookingStateIndex] ===
      BOOKING_STATE.SELECT_TIME
    ) {
      canGo = this.clientBookingStore.time() !== '';
    }

    return (
      this.currentBookingStateIndex < this.bookingStates.length - 1 && canGo
    );
  }

  get canGoPrev() {
    let stateCondition = true;
    return this.currentBookingStateIndex && stateCondition;
  }

  get canBook() {
    let result = true;
    const userDetails = this.clientBookingStore.customerDetails();
    result =
      userDetails?.email?.length &&
      userDetails?.name?.length &&
      userDetails?.phone?.length;
    return result;
  }

  get totalDuration() {
    return this.clientBookingStore.totalDuration();
  }

  get totalPrice() {
    return this.clientBookingStore.totalPrice();
  }

  get employeeName() {
    let name = null;

    if (this.clientBookingStore.employee()?.id !== '0') {
      const employee = this.clientBookingStore?.employee() as any;
      name = employee?.relationShip?.alias;
      if (!name?.length) name = employee?.name;
      return name ?? '';
    }
    const autoAssignedEmployee = this.clientBookingStore
      .selectableEmployee()
      .find(
        (e) => e.id === this.clientBookingStore.autoAssignedEmployeeId(),
      ) as any;
    if (autoAssignedEmployee) {
      name = autoAssignedEmployee?.relationShip?.alias;
      if (!name?.length) name = autoAssignedEmployee?.name;
      return name ?? '';
    }
    return '';
  }

  get anyoneMode() {
    return this.clientBookingStore.employee()?.id === '0';
  }

  constructor() {
    effect(() => {
      // In case of rescheduling, select "Anyone" if it was
      const allEmployees = this.clientBookingStore.selectableEmployee();
      const backendBooking = this.clientBookingStore.backendBooking();

      const isBookingAnyone = backendBooking?.dynamic_employee;
      const isAllowAnyone: string | boolean =
        this.studioSettings.find((e) => e.key === 'allowAnyoneBooking')
          ?.value ?? true;
      if (this.editBookingMode && isBookingAnyone && isAllowAnyone) {
        // Select employee '0' for Anyone
        const anyoneUser = allEmployees.find((e) => e.id === '0');
        if (anyoneUser) {
          this.clientBookingStore.selectEmployee(anyoneUser);
        }
      }
    });

    // Try to start to restore booking session - Employee
    effect(() => {
      const readyToRestoreSession =
        this.clientBookingStore.prepareCurrentServiceCatalogsDone();
      if (readyToRestoreSession && !this.sessionRestored)
        if (this.shouldRestoreSession()) this.restoreSelectedEmployee();
    });

    // Try to restore booking session - Services
    effect(() => {
      const displayedChanges =
        this.clientBookingStore.displayServiceCatalogsChanged();
      if (
        displayedChanges &&
        this.sessionEmployeeRestored() &&
        !this.sessionServicesRestored()
      ) {
        this.restoreSelectedServices();
      }
    });

    // Try to restore booking session - Datetime
    effect(() => {
      if (this.sessionServicesRestored()) {
        this.restoreSelectedDatetime();
      }
    });

    // Try to restore booking session - customer info
    effect(() => {
      if (this.sessionDatetimeRestored()) {
        this.restoreCustomerDetails();
      }
    });

    // Try to finilize restoring booking session
    effect(() => {
      if (this.sessionCustomerRestored()) {
        this.restoreFinalStep();
      }
    });
  }

  ngOnInit() {
    this.route.data
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((dataFromResolver) => {
        let { studio } = dataFromResolver;
        if (studio) {
          this.studio = studio;
          this.studioId = studio.id;
        }

        if (!studio) {
          const studioFromStore = this.studioStore.getActive();
          if (studioFromStore) {
            this.studio = studioFromStore;
            this.studioId = studioFromStore.id;
          }
        }

        this.studioLoading = false;

        if (this.studio) this.init();
        else this.router.navigate(['/']);
      });

    /**
     * @deprecated
     * This is for legacy routes that matches booking/:id
     * Used by rescheduling
     **/
    if (this.route?.snapshot?.firstChild?.params?.['id']) {
      this.router.navigateByUrl(
        `/confirm/${this.route?.snapshot?.firstChild?.params?.['id']}`,
      );
    }

    this.checkLoggedInAccount();
  }

  private async checkLoggedInAccount() {
    try {
      const user = await lastValueFrom(this.authService.me(true));
    } catch (err) {
      this.authService.user$.next(null);
      this.tokenService.clear();
    }
  }

  private async init() {
    // Check if there is a reschedule session
    this.route.queryParams.subscribe((params) => {
      if (params?.['action'] === 'edit') {
        if (
          this.clientBookingStore?.currentServiceCatalogs() &&
          this.clientBookingStore?.backendBooking()
        ) {
          this.bookingState = BOOKING_STATE.SELECT_TIME;
          this.currentBookingStateIndex = 1;
          this.editBookingMode = true;
        }
      }
    });

    this.serviceService
      .getAllClientServicesByStudioId(this.studioId)
      .subscribe(() => {
        if (
          this.clientBookingStore.currentServiceCatalogs().length &&
          this.editBookingMode &&
          !this.backendServicesMapped
        ) {
          this.clientBookingStore.clearLocalStorageBookingSession();
          this.toggleExistingBookingService();
        }
      });

    await this.loadServableServices();
    await this.loadBookingTypes();
    await this.loadStoreSettings();
    await this.loadEmployees();
  }

  private shouldRestoreSession() {
    if (this.editBookingMode) {
      this.clientBookingStore.clearLocalStorageBookingSession();
      return false;
    }

    const currentSession =
      this.clientBookingStore.getLatestClientBookingSession();

    if (!currentSession) return false;

    // if currentsession is too old then delete it and don't restore
    if (currentSession?.lastSaved) {
      const lastSaved = new Date(currentSession.lastSaved);
      const now = new Date();
      const diff = Math.abs(now.getTime() - lastSaved.getTime());
      const diffMins = diff / 1000 / 60;

      if (diffMins > 15) {
        this.clientBookingStore.clearLocalStorageBookingSession();
        return false;
      }
    }
    return true;
  }

  private restoreSelectedEmployee() {
    const session = this.clientBookingStore.getLatestClientBookingSession();

    // Map employee
    if (session?.storeEmployee) {
      this.clientBookingStore.selectEmployee(session.storeEmployee);
    }
    if (session?.storeAutoAssignedEmployeeId)
      this.clientBookingStore.updateAutoAssignedEmployeeId(
        session.storeAutoAssignedEmployeeId,
        false,
      );

    this.clientBookingStore.updateDisplayServiceCatalogsChanged(false);
    this.sessionEmployeeRestored.set(true);
  }

  private restoreSelectedServices() {
    const session = this.clientBookingStore.getLatestClientBookingSession();

    const idMap: any = {};
    for (const id of session?.storeServiceIds ?? []) {
      const parts = id.split('.');
      if (parts.length < 2) continue;
      const sgId = parts[0];
      const sId = parts[1];
      const seId = parts.length === 3 ? parts[2] : null;

      if (!(sgId in idMap)) idMap[sgId] = {};
      if (!(sId in idMap[sgId])) idMap[sgId][sId] = [];
      if (seId && !idMap[sgId][sId].includes(seId)) idMap[sgId][sId].push(seId);
    }

    for (const sgId of Object.keys(idMap)) {
      for (const sId of Object.keys(idMap[sgId])) {
        const seIds = idMap[sgId][sId];
        this.clientBookingStore.toggleService(sgId, sId, seIds, true, false);
      }
    }

    this.sessionServicesRestored.set(true);
  }

  private restoreSelectedDatetime() {
    const session = this.clientBookingStore.getLatestClientBookingSession();
    if (session?.storeDateTime) {
      const date = new Date(session.storeDateTime);
      this.clientBookingStore.updateDateTime(date, false);

      this.clientBookingStore.updateTime(
        `${date.getUTCHours().toString().padStart(2, '0')}:${date.getUTCMinutes().toString().padStart(2, '0')}`,
      );
    }

    this.sessionDatetimeRestored.set(true);
  }

  private restoreCustomerDetails() {
    const session = this.clientBookingStore.getLatestClientBookingSession();
    if (session?.storeCustomerDetails)
      this.clientBookingStore.updateCustomerDetails(
        session.storeCustomerDetails,
        false,
      );
    this.sessionCustomerRestored.set(true);
  }

  private restoreFinalStep() {
    const session = this.clientBookingStore.getLatestClientBookingSession();
    if (session?.currentStep)
      this.currentBookingStateIndex = session.currentStep;

    this.sessionRestored = true;
  }

  async loadServableServices() {
    if (!this.studioId) {
      this.notification.showError('Studio not found');
      return;
    }
    await this.serviceService.getServicesByStudioV2(this.studioId);
  }

  async loadEmployees() {
    const allowAnyoneRawSetting: string | boolean =
      this.studioSettings.find((e) => e.key === 'allowAnyoneBooking')?.value ??
      true;
    const allowAnyoneUser: boolean =
      allowAnyoneRawSetting === true ||
      allowAnyoneRawSetting === 'true' ||
      allowAnyoneRawSetting === '"true"' ||
      JSON.parse(allowAnyoneRawSetting) === true;
    this.employees = await this.studioEmployeeService.getByStudioId(
      this.studioId,
      allowAnyoneUser,
    );
  }

  private async loadStoreSettings() {
    this.studioSettings = await this.studioSettingsService.getAllPublic(
      this.studioId,
    );
    this.clientBookingStore.initCustomPoliciesFromStudioSetting(
      this.studioSettings.find((e) => e.key === 'customPolicies'),
    );

    const hideServiceDuration = this.studioSettings.find(
      (e) => e.key === 'hideServiceDuration',
    );
    if (hideServiceDuration?.value) {
      const val = JSON.parse(hideServiceDuration.value) === true;
      this.clientBookingStore.updateHideServiceDuration(val);
    }
  }

  async loadBookingTypes() {
    this.bookingTypes = await this.bookingTypeService.getByStudioId(
      this.studioId,
    );
    this.bookingTypeId =
      this.bookingTypes.find((e) => !e.internal && !e.flexibleTime)?.id ?? '';
  }

  someServiceSelected() {
    let result = false;
    this.clientBookingStore
      .currentServiceCatalogs()
      .forEach((serviceCatalog: ClientServiceCatalog) => {
        serviceCatalog.serviceGroups.forEach(
          (serviceGroup: ClientServiceGroup) => {
            if (serviceGroup.services.some((e) => e.selected)) result = true;
          },
        );
      });
    return result;
  }

  changeBookingState(state: BOOKING_STATE) {
    this.bookingState = state;
  }

  onUpdateBooking() {
    const backendBooking = this.clientBookingStore.backendBooking();
    const date = this.clientBookingStore.date();
    const time = this.clientBookingStore.time()?.split(':');
    if (time?.length === 0 || !date || !backendBooking?.id) {
      return;
    }

    date.setHours(Number.parseInt(time[0]), Number.parseInt(time[1]));
    const yyyy = date.getFullYear();
    const MM = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-based
    const dd = String(date.getDate()).padStart(2, '0');
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');

    const bookingTime = `${yyyy}-${MM}-${dd} ${hh}:${mm}`;
    let employeeId = this.clientBookingStore.autoAssignedEmployeeId();
    if (!employeeId?.length) employeeId = backendBooking?.employeeId;

    const confirmObs = this.clientBookingService.editBookingTime(
      backendBooking?.id,
      bookingTime,
      employeeId,
    );

    if (backendBooking?.employeeId === employeeId) {
      confirmObs.subscribe({
        next: () => {
          this.notification.show('Booking updated');
          this.router.navigate([`/confirm/${backendBooking?.id}`]);
          this.clientBookingStore.reset();
        },
        error: (err) => {
          console.error('error', err);
          this.notification.showHttpErrorResponse(err);
        },
      });
    } else {
      const confirmDialog = this.matDialog.open(
        ConfirmBookingChangedComponent,
        {
          data: {
            booking: backendBooking,
            updatedPrice: this.totalPrice,
            updatedDuration: this.totalDuration,
            updatedEmployee: this.employeeName,
          },
        },
      );

      confirmDialog.afterClosed().subscribe((confirmResult: boolean) => {
        if (confirmResult) {
          confirmObs.subscribe({
            next: () => {
              this.notification.show('Booking updated');
              this.router.navigate([`/confirm/${backendBooking?.id}`]);
              this.clientBookingStore.reset();
            },
            error: (err) => {
              console.error('error', err);
              this.notification.showHttpErrorResponse(err);
            },
          });
        }
      });
    }
  }

  onBook() {
    if (this.canBook) {
      const customPoliciesComplianced =
        this.clientBookingStore.allPoliciesComplied();
      if (!customPoliciesComplianced) {
        this.fillDetailsComponent()?.attentionToPolicies();
        return;
      }

      const date = this.clientBookingStore.dateTime();
      if (!date) {
        this.notification.showWarnResponse('Error: Date not found');
        return;
      }
      const selectedServices: ClientService[] = [];
      const selectedServiceExtras: ClientServiceExtra[] = [];
      this.clientBookingStore
        .currentServiceCatalogs()
        .forEach((serviceCatalog) => {
          serviceCatalog.serviceGroups.forEach((serviceGroup) => {
            selectedServices.push(
              ...serviceGroup.services.filter((s) => s.selected),
            );
          });
        });
      selectedServices.forEach((s) =>
        selectedServiceExtras.push(
          ...(s?.serviceExtras?.filter((se) => se.selected) ?? []),
        ),
      );
      const employee = this.clientBookingStore.employee();
      if (!employee) {
        this.notification.showError('Error loading team member');
        return;
      }
      const autoAssignedEmployeeId =
        this.clientBookingStore.autoAssignedEmployeeId();
      const employeeId =
        employee.id === '0' ? autoAssignedEmployeeId : employee.id;

      const customerDetails = this.clientBookingStore.customerDetails();
      this.clientBookingService
        .makeBooking(
          customerDetails?.name,
          customerDetails?.email,
          customerDetails?.phone,
          customerDetails?.notes,
          date,
          [
            ...selectedServices.map((s) => s.id),
            ...selectedServiceExtras.map((se) => se.id),
          ],
          this.bookingTypeId,
          employeeId,
          this.clientBookingStore.employee()?.id === '0',
        )
        .subscribe({
          next: (result: any) => {
            this.clientBookingStore.reset();
            if (result?.id) this.router.navigate([`/confirm/${result?.id}`]);
            else {
              this.router.navigate(['/']);
              this.notification.show(
                'Your booking has been confirmed! Please check your email',
              );
            }
          },
          error: (error) => {
            this.notification.showWarnResponse(
              'The selected time is not available',
            );
          },
        });
    } else {
      this.notification.show('Something went wrong');
    }
  }

  toggleExistingBookingService() {
    const backendBooking = this.clientBookingStore.backendBooking();
    const serviceCatalogs: ClientServiceCatalog[] =
      backendBooking?.serviceCatalogs ?? [];
    serviceCatalogs.forEach((serviceCatalog: ClientServiceCatalog) => {
      serviceCatalog.serviceGroups.forEach(
        (serviceGroup: ClientServiceGroup) => {
          serviceGroup.services.forEach((service: ClientService) => {
            const serviceExtraIds =
              service.serviceExtras?.map((se) => se.id) ?? [];
            this.clientBookingStore.toggleService(
              serviceGroup.id,
              service.id,
              serviceExtraIds,
              true,
            );
          });
        },
      );
    });
    this.backendServicesMapped = true;
  }

  public onShowDynamicPricing() {
    this.matDialog.open(InformationDialogComponent, {
      data: {
        title: this.transloco.translate('Client.Booking.DynamicPricing'),
        description: this.transloco.translate(
          'Client.Booking.DynamicPricingDescription',
        ),
      },
    });
  }

  public onBackToStore() {
    this.clientBookingStore.reset();
    if (this.studio?.handle) {
      const link = `/place/${this.studio?.handle}`;
      this.router.navigateByUrl(link);
    } else {
      this.router.navigateByUrl(environment.url);
    }
  }
}
