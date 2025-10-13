import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { lastValueFrom, map, tap } from 'rxjs';
import {
  DayOfWeek,
  dayOrder,
  StudioEmployeeWorkingTime,
} from '../models/studio-employee-working-time.model';

@Injectable({
  providedIn: 'root',
})
export class StudioEmployeeWorkingTimeService {
  private readonly http = inject(HttpClient);

  loadByRelationshipId(relationshipId: string) {
    return lastValueFrom(
      this.http
        .get<StudioEmployeeWorkingTime[]>(
          `studio-employee-working-time/${relationshipId}`
        )
        .pipe(
          map((shifts: StudioEmployeeWorkingTime[]) => {
            const sorted = shifts.slice();
            sorted.sort(
              (a: StudioEmployeeWorkingTime, b: StudioEmployeeWorkingTime) => {
                const dayDiff = dayOrder[a.dayOfWeek] - dayOrder[b.dayOfWeek];
                if (dayDiff !== 0) return dayDiff;
                return a.startTime.localeCompare(b.startTime);
              }
            );
            return sorted;
          })
        )
    );
  }

  create(input: Partial<StudioEmployeeWorkingTime>) {
    return lastValueFrom(
      this.http.post<StudioEmployeeWorkingTime>(
        `studio-employee-working-time`,
        input
      )
    );
  }

  update(input: Partial<StudioEmployeeWorkingTime>) {
    return lastValueFrom(
      this.http.put<StudioEmployeeWorkingTime>(
        `studio-employee-working-time/${input.id}`,
        input
      )
    );
  }

  delete(workingTimeId: string) {
    return lastValueFrom(
      this.http.delete(`studio-employee-working-time/${workingTimeId}`)
    );
  }
}
