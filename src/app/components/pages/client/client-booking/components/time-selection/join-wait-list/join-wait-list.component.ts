import { Component, effect, inject, OnInit } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { Router } from '@angular/router';
import { lastValueFrom } from 'rxjs';
import { environment } from '../../../../../../../../environments/environment';
import { Constants, WEEKDATES_LOWERCASE } from '../../../../../../../constants';
import { formatDate } from '../../../../../../../helper/datetime.helper';
import {
  ClientService,
  ClientServiceCatalog,
  ClientServiceExtra,
} from '../../../../../../../models/client-service.model';
import { Studio } from '../../../../../../../models/studio.model';
import { WaitList } from '../../../../../../../models/wait-list.model';
import { ClientBookingStore } from '../../../../../../../services/client-booking.store';
import { NotificationService } from '../../../../../../../services/notification.service';
import { ServiceService } from '../../../../../../../services/service.service';
import { StudioStore } from '../../../../../../../services/studio.store';
import { WaitListService } from '../../../../../../../services/wait-list.service';
import { ServiceSelectionDialogComponent } from '../../../../../admin/service/service-selection-dialog/service-selection-dialog.component';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CommonModule } from '@angular/common';
import { MatCheckboxModule } from '@angular/material/checkbox';

@Component({
  selector: 'app-join-wait-list',
  imports: [
    TranslocoPipe,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,

    MatDialogModule,
    MatExpansionModule,
    MatIconModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
    MatCheckboxModule,
  ],
  templateUrl: './join-wait-list.component.html',
  styleUrl: './join-wait-list.component.scss',
})
export class JoinWaitListComponent implements OnInit {
  private readonly matDialog = inject(MatDialog);
  private readonly notification = inject(NotificationService);
  private readonly clientBookingStore = inject(ClientBookingStore);
  private readonly studioStore = inject(StudioStore);
  private readonly waitListService = inject(WaitListService);
  private readonly router = inject(Router);
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly serviceService = inject(ServiceService);
  protected readonly NOON = 12;

  form!: FormGroup;
  numSelectedServices: number = 0;
  selectedServices: ClientService[] = [];
  selectedDateStr: string = '';
  studio!: Studio;
  startHour!: number;
  endHour!: number;
  preferredMorning = false;
  preferredAfternoon = false;
  preferredCustom = false;
  savedWaitList!: WaitList;
  customPreferredFrom: string = '';
  customPreferredTo: string = '';
  adminCreation = false;

  constructor() {
    effect(() => {
      const as = this.studioStore.getActive();
      if (as) this.studio = as;

      this.numSelectedServices = 0;
      for (let sc of this.clientBookingStore.currentServiceCatalogs()) {
        for (let sg of sc.serviceGroups) {
          for (let s of sg.services) {
            if (s.selected) {
              this.numSelectedServices +=
                1 + (s.serviceExtras ?? []).filter((se) => se.selected).length;
              this.selectedServices.push({
                ...s,
                serviceExtras: s.serviceExtras?.filter((se) => se.selected),
              });
            }
          }
        }
      }

      this.selectedDateStr = formatDate(
        this.clientBookingStore.date(),
        'dd.MM.yyyy',
      );

      if (as && this.clientBookingStore.date()) {
        this.initStartEndHour();
      }
      this.createForm();
      this.fillForm();
    });
  }

  get startHourStr() {
    return `${this.startHour}`.padStart(2, '0') + ':00';
  }
  get endHourStr() {
    return `${this.endHour}`.padStart(2, '0') + ':00';
  }
  get noonHourStr() {
    return `${this.NOON}`.padStart(2, '0') + ':00';
  }

  public ngOnInit(): void {
    this.adminCreation = this.dialogData?.admin ?? false;
  }

  private initStartEndHour() {
    const weekdate =
      WEEKDATES_LOWERCASE[this.clientBookingStore.date().getDay()];
    const openingTime = this.studio[`${weekdate}OpeningTime` as keyof Studio];
    const closingTime = this.studio[`${weekdate}ClosingTime` as keyof Studio];
    if (typeof openingTime === 'string' && typeof closingTime === 'string') {
      this.startHour = Number.parseInt(openingTime.slice(0, 2));
      this.endHour = Number.parseInt(closingTime.slice(0, 2));
    } else {
      this.startHour = Constants.DEFAULT_OPENING_HOUR;
      this.endHour = Constants.DEFAULT_CLOSING_HOUR;
    }

    if (this.startHour === 0) this.startHour = Constants.DEFAULT_OPENING_HOUR;
    if (this.endHour === 0) this.endHour = Constants.DEFAULT_CLOSING_HOUR;
  }

  private createForm() {
    const date = this.clientBookingStore.date();

    this.form = new FormGroup({
      studioId: new FormControl(null, [Validators.required]),
      customerName: new FormControl(null, [Validators.required]),
      customerPhone: new FormControl(null, [Validators.required]),
      preferredDate: new FormControl(formatDate(date, 'yyyy-MM-dd'), [
        Validators.required,
      ]),
      preferredTimeFrom: new FormControl(null, [Validators.required]),
      preferredTimeTo: new FormControl(null, [Validators.required]),
      status: new FormControl('waiting'),
      notes: new FormControl(''),
      serviceIds: new FormControl([]),
      serviceExtraIds: new FormControl([]),
    });
  }

  private fillForm() {
    this.form.get('studioId')?.patchValue(this.studio.id);
    this.form
      .get('serviceIds')
      ?.patchValue(this.selectedServices.map((e) => e.id));
    let seIds: string[] = [];
    for (let s of this.selectedServices)
      seIds = seIds.concat((s.serviceExtras ?? []).map((se) => se.id));
    this.form.get('serviceExtraIds')?.patchValue(seIds);
  }

  public async onSave() {
    try {
      this.savedWaitList = await this.waitListService.joinWaitListClient(
        this.form.value,
      );
      this.form.markAsPristine();
      if (this.adminCreation) {
        this.dialogRef.close();
        this.notification.showSaved();
      }
    } catch (err: any) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  public onPreferredTimeChanged() {
    if (!this.preferredAfternoon && !this.preferredMorning) {
      this.form.get('preferredTimeFrom')?.patchValue(null);
      this.form.get('preferredTimeTo')?.patchValue(null);
      return;
    }
    this.form
      .get('preferredTimeFrom')
      ?.patchValue(`${this.preferredMorning ? this.startHour : this.NOON}:00`);
    this.form
      .get('preferredTimeTo')
      ?.patchValue(`${this.preferredAfternoon ? this.endHour : this.NOON}:00`);
  }

  public onFinish() {
    const studio = this.studioStore.getActive();
    const studioHandle = studio?.handle;
    const studioLink = `/place/${studio?.handle}`;
    if (!studio || !studioHandle?.length) {
      this.router.navigateByUrl(`${environment.url}`);
      return;
    }
    globalThis.location.href = studioLink;
  }

  public onPreferredCustomChanged() {
    if (this.preferredCustom) {
      this.preferredAfternoon = false;
      this.preferredMorning = false;
    }
  }

  public onCustomFromChanged() {
    this.form.get('preferredTimeFrom')?.patchValue(this.customPreferredFrom);
  }

  public onCustomToChanged() {
    this.form.get('preferredTimeTo')?.patchValue(this.customPreferredTo);
  }

  public async onOpenServiceSelection() {
    const d = this.matDialog.open(ServiceSelectionDialogComponent, {
      data: {
        serviceCatalogs: await this.createStructuredServiceCatalogs(),
      },
      width: '90vw',
    });
    d.afterClosed().subscribe((result: { result: ClientServiceCatalog[] }) => {
      const serviceCatalogs: ClientServiceCatalog[] = result?.result ?? [];
      const flattenServices: ClientService[] = [];
      for (let sc of serviceCatalogs) {
        for (let sg of sc.serviceGroups) {
          flattenServices.push(...sg.services);
        }
      }
      this.changeServices(flattenServices);
      this.updateSelectedServices(flattenServices);
    });
  }

  private changeServices(services: ClientService[]) {
    const sId: string[] = [];
    const flattenServiceExtras: ClientServiceExtra[] = [];
    for (let s of services) {
      if (s.selected) sId.push(s.id);
      flattenServiceExtras.push(...(s.serviceExtras ?? []));
    }
    this.form.get('serviceIds')?.patchValue(sId);
    this.changeServiceExtras(flattenServiceExtras);
  }

  private changeServiceExtras(serviceExtras: ClientServiceExtra[]) {
    const seId: string[] = [];
    for (let se of serviceExtras) {
      if (se.selected) seId.push(se.id);
    }
    this.form.get('serviceExtraIds')?.patchValue(seId);
  }

  private updateSelectedServices(services: ClientService[]) {
    this.selectedServices = services
      .filter((s) => s.selected)
      .map((s) => ({
        ...s,
        serviceExtras: s.serviceExtras?.filter((se) => se.selected),
      }));
    this.numSelectedServices = this.selectedServices.reduce(
      (aS, cS) => aS + 1 + (cS.serviceExtras?.length ?? 0),
      0,
    );
  }

  private async createStructuredServiceCatalogs() {
    try {
      if (this.adminCreation) {
        const selectedServiceIds = new Set(
          this.form.get('serviceIds')?.value ?? [],
        );
        const selectedServiceExtraIds = new Set(
          this.form.get('serviceExtraIds')?.value ?? [],
        );
        let allServices = await lastValueFrom(
          this.serviceService.getAllClientServicesByStudioId(this.studio.id),
        );
        allServices = allServices.map((sc) => ({
          ...sc,
          serviceGroups: sc.serviceGroups.map((sg) => ({
            ...sg,
            services: sg.services.map((s) => ({
              ...s,
              selected: selectedServiceIds.has(s.id),
              serviceExtras: s.serviceExtras?.map((se) => ({
                ...se,
                selected: selectedServiceExtraIds.has(se.id),
              })),
            })),
          })),
        }));
        return allServices;
      }
    } catch (err: any) {
      this.notification.showHttpErrorResponse(err);
    }
    return [];
  }
}
