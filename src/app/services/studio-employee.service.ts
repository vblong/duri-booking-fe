import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom, lastValueFrom, map, tap } from 'rxjs';
import { User } from '../models/user.model';
import {
  StudioEmployee,
  StudioEmployeeImage,
  StudioEmployeeRole,
} from '../models/studio-employee.model';
import { StudioEmployeeStore } from './studio-employee.store';
import { ClientBookingStore } from './client-booking.store';
import { TranslocoService } from '@jsverse/transloco';

export interface UserRelationship extends User {
  relationShip: StudioEmployee;
}

export interface PendingInvitation {
  id: string;
  inviteeId: string;
  inviteeName: string | null;
  inviteeEmail: string | null;
  inviterId: string | null;
  inviterName: string | null;
  alias: string | null;
  description: string | null;
  assignAllServices: boolean;
  assignAllWorkingTimes: boolean;
  userEmailExisted: boolean;
  createdAt: string;
  expiresAt: string;
  isExpired: boolean;
}

export interface PendingInvitationsResponse {
  invitations: PendingInvitation[];
  expiredRetentionDays: number;
}

@Injectable({
  providedIn: 'root',
})
export class StudioEmployeeService {
  private readonly http = inject(HttpClient);
  private readonly studioEmployeeStore = inject(StudioEmployeeStore);
  private readonly clientBookingStore = inject(ClientBookingStore);
  private readonly transloco = inject(TranslocoService);

  getByStudioId(id: string, createAnyoneUser: boolean = false) {
    return firstValueFrom(
      this.http.get<UserRelationship[]>(`studio-employee/${id}`).pipe(
        map((ur: UserRelationship[]) => {
          if (createAnyoneUser) {
            const toBeSaved = [
              this.createDefaultAnyoneUser(
                id,
                this.transloco.translate('Client.Booking.Anyone'),
              ),
            ];
            toBeSaved.push(...ur);
            return toBeSaved;
          }
          return ur;
        }),
        tap((ur: UserRelationship[]) => {
          this.studioEmployeeStore.setEmployees(ur);
          this.clientBookingStore.updateSelectableEmployees();
        }),
      ),
    );
  }

  addEmployee(
    studioId: string,
    employeeId: string,
    alias: string,
    description: string,
  ) {
    return lastValueFrom(
      this.http.post<StudioEmployee>(`studio/${studioId}/studio-employee`, {
        studioId,
        employeeId,
        alias,
        description,
      }),
    );
  }

  addPlaceholderEmployee(input: {
    studioId: string;
    name: string;
    alias: string;
    description: string;
  }) {
    return lastValueFrom(
      this.http.post<StudioEmployee>(
        `studio/${input.studioId}/studio-employee/placeholder`,
        input,
      ),
    );
  }

  update(
    studioId: string,
    employeeId: string,
    alias: string,
    description: string,
  ) {
    return lastValueFrom(
      this.http.put<UserRelationship>(`studio/${studioId}/studio-employee`, {
        studioId,
        employeeId,
        alias,
        description,
      }),
    );
  }

  removeEmployee(studioId: string, employeeId: string) {
    return lastValueFrom(
      this.http.post<boolean>(`studio/${studioId}/studio-employee/remove`, {
        studioId: studioId,
        employeeId: employeeId,
      }),
    );
  }

  getPendingInvitations(studioId: string) {
    return lastValueFrom(
      this.http.get<PendingInvitationsResponse>(
        `studio/${studioId}/studio-employee/invitations`,
      ),
    );
  }

  deleteRelationship(relationshipId: string) {
    return lastValueFrom(this.http.delete(`studio-employee/${relationshipId}`));
  }

  private createDefaultAnyoneUser(
    studioId: string,
    dropdownLabel: string = 'Anyone',
  ): UserRelationship {
    return {
      address: '',
      description: '',
      email: '',
      id: '0',
      image: '',
      name: dropdownLabel,
      phoneNumber: '',
      role: '',
      createdAt: new Date(),
      updatedAt: new Date(),
      relationShip: {
        employeeId: '0',
        id: '0',
        role: StudioEmployeeRole.employee,
        studioId: studioId,
        createdAt: new Date(),
        updatedAt: new Date(),
        alias: '',
        description: '',
      },
      language: this.transloco.getActiveLang(),
      emailVerified: false,
    };
  }

  async emailExisted(email: string): Promise<boolean> {
    return lastValueFrom(
      this.http.post<boolean>(`studio-employee/email/existed`, { email }),
    );
  }

  async getInvitation(
    token: string,
    userId: string,
    email: string,
  ): Promise<any> {
    return lastValueFrom(
      this.http.post(`studio-employee/invitation/get`, {
        token,
        userId,
        email,
      }),
    );
  }

  async acceptInvitation(payload: {
    token: string;
    email: string;
    password: string;
    userId: string;
  }): Promise<any> {
    return lastValueFrom(
      this.http.post(`studio-employee/invitation/accept`, payload),
    );
  }

  async declineInvitation(payload: {
    token: string;
    email: string;
    userId: string;
  }) {
    return lastValueFrom(
      this.http.post(`studio-employee/invitation/decline`, payload),
    );
  }

  async linkEmail(studioId: string, relationshipId: string, email: string) {
    return lastValueFrom(
      this.http.post(`studio/${studioId}/studio-employee/link-email`, {
        relationshipId,
        email,
      }),
    );
  }

  async loadEmployeeImages(studioId: string, relationshipId: string) {
    return lastValueFrom(
      this.http.get<StudioEmployeeImage[]>(
        `studio/${studioId}/employee/${relationshipId}/images`,
      ),
    );
  }

  async uploadEmployeeImage(
    studioId: string,
    relationShipId: string,
    file: File,
  ): Promise<StudioEmployeeImage> {
    const formData = new FormData();
    formData.append('image', file);
    return lastValueFrom(
      this.http.post<StudioEmployeeImage>(
        `studio/${studioId}/employee/${relationShipId}/images`,
        formData,
      ),
    );
  }

  async deleteEmployeeImage(
    studioId: string,
    relationShipId: string,
    imageId: number,
  ) {
    return lastValueFrom(
      this.http.delete(
        `studio/${studioId}/employee/${relationShipId}/images/${imageId}`,
      ),
    );
  }

  async getEmployeeImage(studioId: string, relationShipId: string) {
    return lastValueFrom(
      this.http.get<StudioEmployeeImage[]>(
        `studio/${studioId}/employee/${relationShipId}/images`,
      ),
    );
  }

  async changeRole(storeId: string, employeeId: string, studioRoleId: string) {
    return lastValueFrom(
      this.http.put<UserRelationship>(
        `studio/${storeId}/employee/${employeeId}/role`,
        { studioRoleId },
      ),
    );
  }
}
