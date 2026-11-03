import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { lastValueFrom, map } from 'rxjs';
import {
  dayOrder,
  StudioEmployeeWorkingTime,
} from '../models/studio-employee-working-time.model';

@Injectable({
  providedIn: 'root',
})
export class StudioEmployeeWorkingTimeService {
  private readonly http = inject(HttpClient);

  loadByRelationshipId(studioId: string, relationshipId: string) {
    return lastValueFrom(
      this.http
        .get<
          StudioEmployeeWorkingTime[]
        >(`studio/${studioId}/studio-employee/working-time/${relationshipId}`)
        .pipe(
          map((shifts: StudioEmployeeWorkingTime[]) => {
            const sorted = shifts.slice();
            sorted.sort(
              (a: StudioEmployeeWorkingTime, b: StudioEmployeeWorkingTime) => {
                const dayDiff = dayOrder[a.dayOfWeek] - dayOrder[b.dayOfWeek];
                if (dayDiff !== 0) return dayDiff;
                return a.startTime.localeCompare(b.startTime);
              },
            );
            return sorted;
          }),
        ),
    );
  }

  create(studioId: string, input: Partial<StudioEmployeeWorkingTime>) {
    return lastValueFrom(
      this.http.post<StudioEmployeeWorkingTime>(
        `studio/${studioId}/studio-employee/working-time`,
        input,
      ),
    );
  }

  update(studioId: string, input: Partial<StudioEmployeeWorkingTime>) {
    return lastValueFrom(
      this.http.put<StudioEmployeeWorkingTime>(
        `studio/${studioId}/studio-employee/working-time/${input.id}`,
        input,
      ),
    );
  }

  delete(studioId: string, workingTimeId: string) {
    return lastValueFrom(
      this.http.delete(
        `studio/${studioId}/studio-employee/working-time/${workingTimeId}`,
      ),
    );
  }
}
