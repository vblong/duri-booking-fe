import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { lastValueFrom, map } from 'rxjs';
import { User } from '../models/user.model';

export interface UserResponse {
  users: User[];
  pageIndex: number;
  pageSize: number;
}

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly http = inject(HttpClient);

  getUsers(
    filters: { name: string },
    pageSize: number = 10,
    pageIndex: number = 1,
  ) {
    return lastValueFrom(
      this.http
        .post<UserResponse>(`users`, { filters, pageSize, pageIndex })
        .pipe(map((v: UserResponse) => v.users)),
    );
  }

  update(input: User) {
    return lastValueFrom(this.http.post<User>(`me`, input));
  }

  setPassword(userId: string, pwd: string) {
    return lastValueFrom(this.http.post(`user/pwd/set`, { userId, pwd }));
  }

  delete(userId: string) {
    return lastValueFrom(this.http.delete(`user/${userId}`));
  }
}
