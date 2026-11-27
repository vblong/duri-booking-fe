import { Component, effect, inject, OnInit } from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { User } from '../../../../../../../models/user.model';
import { ClientBookingStore } from '../../../../../../../services/client-booking.store';
import { UserRelationship } from '../../../../../../../services/studio-employee.service';
import { StudioEmployeeStore } from '../../../../../../../services/studio-employee.store';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { NgIf } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-employee-selection',
  imports: [
    FormsModule,
    MatFormFieldModule,
    TranslocoPipe,
    MatSelectModule,
    NgIf,
    MatIconModule,
  ],
  templateUrl: './employee-selection.component.html',
  styleUrl: './employee-selection.component.scss',
})
export class EmployeeSelectionComponent implements OnInit {
  private readonly clientBookingStore = inject(ClientBookingStore);
  private readonly studioEmployeeStore = inject(StudioEmployeeStore);
  private readonly transloco = inject(TranslocoService);

  employees!: UserRelationship[];
  selectableEmployees: User[] = [];
  assignedEmployee = '0'; // id of the employee
  translationsLoaded: boolean = false;

  constructor() {
    effect(() => {
      // Create selectable employees
      this.selectableEmployees =
        this.clientBookingStore.selectableEmployee() ?? [];

      // Selected employee from store
      const storeEmployee = this.clientBookingStore.employee();

      if (
        storeEmployee &&
        this.selectableEmployees.some((e) => e.id === storeEmployee.id)
      ) {
        this.assignedEmployee = storeEmployee.id;
      } else if (this.selectableEmployees.length) {
        this.assignedEmployee = this.selectableEmployees[0].id;
        this.onAssignEmployee();
      }

      this.clientBookingStore.updateDisplayServiceCatalogsChanged(false);
      this.updateTheSelectedServices();
    });

    effect(() => {
      this.employees = this.studioEmployeeStore.employees();
    });
  }

  public ngOnInit(): void {
    this.transloco.selectTranslation().subscribe(() => {
      this.translationsLoaded = true;
    });
  }

  getEmployeeProfession(id: string) {
    const catalogs =
      this.clientBookingStore.servicesV2().find((e) => e.employee.id === id)
        ?.serviceCatalogs ?? [];
    return catalogs?.map((e) => e.name).join(', ');
  }

  get triggerLabel() {
    const employee = this.selectableEmployees.find(
      (e) => e.id === this.assignedEmployee,
    );
    if (!employee) return 'Error';
    let label = this.getAlias(employee.id);
    if (!label) return employee.name;
    return label;
  }

  getAlias(eId: string): string | null {
    const rela = this.employees.find((e) => e.id === eId);
    if (rela) {
      const alias = rela.relationShip.alias;
      if (alias) return `${alias}`;
    }
    return rela?.name ?? null;
  }

  onAssignEmployee() {
    const theEmployee = this.selectableEmployees.find(
      (e) => e.id === this.assignedEmployee,
    );
    if (theEmployee) {
      this.clientBookingStore.selectEmployee(theEmployee);
      this.clientBookingStore.resetTime();
    }
  }

  private updateTheSelectedServices() {
    const theEmployee = this.selectableEmployees.find(
      (e) => e.id === this.assignedEmployee,
    );
    if (theEmployee) {
      this.clientBookingStore.updateSelectableServices(theEmployee);
    }
  }
}
