import { AsyncPipe, NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { LoadingService } from '../../../services/loading.service';

@Component({
  selector: 'app-loading',
  imports: [NgIf, AsyncPipe],
  templateUrl: './loading.component.html',
  styleUrl: './loading.component.scss',
})
export class LoadingComponent {
  private readonly loader = inject(LoadingService);

  isLoading = this.loader.isLoading$;
}
