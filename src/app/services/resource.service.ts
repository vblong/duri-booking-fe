import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { Resource } from '../models/resource.model';

@Injectable({ providedIn: 'root' })
export class ResourceService {
  private readonly http = inject(HttpClient);

  getByStudio(id: string) {
    return lastValueFrom(this.http.get<Resource[]>(`studio/${id}/resource`));
  }

  create(studioId: string, input: Partial<Resource>) {
    return lastValueFrom(
      this.http.post<Resource>(`studio/${studioId}resource/`, input),
    );
  }

  update(studioId: string, resource: Resource) {
    return lastValueFrom(
      this.http.put<Resource>(`studio/${studioId}/resource/${resource.id}`, {
        name: resource.name,
        quantity: resource.quantity,
      }),
    );
  }

  delete(studioId: string, id: number) {
    return lastValueFrom(this.http.delete(`studio/${studioId}/resource/${id}`));
  }
}
