import { Component, computed, inject, signal } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ImageUrlPipe } from '../../../pipes/image-url.pipe';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-image-viewer',
  imports: [ImageUrlPipe, MatButtonModule, MatIconModule],
  templateUrl: './image-viewer.component.html',
  styleUrl: './image-viewer.component.scss',
})
export class ImageViewerComponent {
  protected readonly data = inject(MAT_DIALOG_DATA);
  currentIndex = signal(this.data.index);

  currentImage = computed(() => this.data.images[this.currentIndex()]);

  previous(): void {
    if (this.currentIndex() > 0) {
      this.currentIndex.update((i) => i - 1);
    }
  }

  next(): void {
    if (this.currentIndex() < this.data.images.length - 1) {
      this.currentIndex.update((i) => i + 1);
    }
  }
}
