import { Component, inject, OnInit } from '@angular/core';
import { ClientBookingService } from '../../../../services/client-booking.service';
import { ActivatedRoute, Router } from '@angular/router';
import { AppModule } from '../../../../app.module';
import { BasePageComponent } from '../../../ui/base-page/base-page.component';

@Component({
  selector: 'app-client-booking-details',
  imports: [AppModule, BasePageComponent],
  templateUrl: './client-booking-details.component.html',
  styleUrl: './client-booking-details.component.scss',
})
export class ClientBookingDetailsComponent implements OnInit {
  clientBookingService = inject(ClientBookingService);
  route = inject(ActivatedRoute);
  router = inject(Router);
  ngOnInit(): void {
    console.log(this.route.params);
    this.route.paramMap.subscribe((paramMap: any) => {
      if (paramMap?.params?.id) {
        this.router.navigate([`/confirm/${paramMap?.params?.id}`]);
      }
    });
  }
}
