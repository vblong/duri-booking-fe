import { Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { Studio } from '../../../../../models/studio.model';
import { ImageUrlPipe } from '../../../../../pipes/image-url.pipe';
import { UserRelationship } from '../../../../../services/studio-employee.service';

@Component({
  selector: 'app-client-store-team-overview',
  imports: [MatCardModule, ImageUrlPipe],

  templateUrl: './client-store-team-overview.component.html',
  styleUrl: './client-store-team-overview.component.scss',
})
export class ClientStoreTeamOverviewComponent {
  studio = input.required<Studio>();
  employees = input.required<UserRelationship[]>();
}
