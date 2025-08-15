import { Component, inject, OnInit } from '@angular/core';
import { AppModule } from '../../../../../app.module';
import { StudioService } from '../../../../../services/studio.service';
import { PaymentStudio } from '../../../../../models/payment-studio.model';
import { Studio } from '../../../../../models/studio.model';
import { PaymentStudioService } from '../../../../../services/payment-studio.service';
import { TableColumn } from '../../../../../models/tableColumn.model';
import { Router } from '@angular/router';
import { StudioStore } from '../../../../../services/studio.store';

@Component({
  selector: 'app-studio-list',
  imports: [AppModule],
  templateUrl: './studio-list.component.html',
  styleUrl: './studio-list.component.scss',
})
export class StudioListComponent implements OnInit {
  private readonly studioService = inject(StudioService);
  private readonly studioStore = inject(StudioStore);
  private readonly paymentStudioService = inject(PaymentStudioService);
  private readonly router = inject(Router);

  studios: Studio[] = [];
  paymentStudio: PaymentStudio[] = [];

  displayedColumns: TableColumn[] = [
    { columnLabel: 'Name', property: 'name', span: 3 },
    { columnLabel: 'Email', property: 'email', span: 3 },
    { columnLabel: 'Address', property: 'street', span: 3 },
  ];
  public ngOnInit(): void {
    this.loadStudios();
    this.loadPaymentStudios();
  }

  private async loadStudios() {
    this.studios = await this.studioService.getAll();
  }

  private async loadPaymentStudios() {
    this.paymentStudio = await this.paymentStudioService.getAll();
  }

  public onDetails(studio: Studio) {
    this.router.navigate(['/settings/studio/', studio.id], {
      state: { studio: studio },
    });
    this.studioStore.setActive(studio.id);
  }
}
