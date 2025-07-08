import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { firstValueFrom } from "rxjs";
import { User } from "../models/user.model";

@Injectable({
  providedIn: 'root',
})
export class StudioEmployeeService {
  http = inject(HttpClient);

  getByStudioId(id: string) {
    return firstValueFrom(this.http.get<User[]>(`studio-employee/${id}`));
  }
}