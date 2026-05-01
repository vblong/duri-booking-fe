import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ClientBookingService } from '../../../../services/client-booking.service';
import { BasePageComponent } from '../../../ui/base-page/base-page.component';

@Component({
  selector: 'app-client-booking-details',
  imports: [BasePageComponent],
  templateUrl: './client-booking-details.component.html',
  styleUrl: './client-booking-details.component.scss',
})
export class ClientBookingDetailsComponent implements OnInit {
  clientBookingService = inject(ClientBookingService);
  route = inject(ActivatedRoute);
  router = inject(Router);
  ngOnInit(): void {
    this.route.paramMap.subscribe((paramMap: any) => {
      if (paramMap?.params?.id) {
        this.router.navigate([`/confirm/${paramMap?.params?.id}`]);
      }
    });
  }
}
