import { Directive, EventEmitter, HostListener, Output } from '@angular/core';

@Directive({
  selector: '[appPinchZoom]',
})
export class PinchZoomDirective {
  private initialDistance: number | null = null;

  @Output() zoomIn = new EventEmitter<void>();
  @Output() zoomOut = new EventEmitter<void>();

  @HostListener('touchstart', ['$event'])
  onTouchStart(event: TouchEvent) {
    console.log('touch start', event.touches.length);
    if (event.touches.length === 2) {
      event.preventDefault();
      this.initialDistance = this.getDistance(event.touches);
      console.log('Pinch started, distance:', this.initialDistance);
    }
  }

  @HostListener('touchmove', ['$event'])
  onTouchMove(event: TouchEvent) {
    console.log('touch moved', event.touches.length, this.initialDistance);
    if (event.touches.length === 2 && this.initialDistance !== null) {
      event.preventDefault();
      const currentDistance = this.getDistance(event.touches);
      const delta = currentDistance - this.initialDistance;

      console.log(
        'Move — initial:',
        this.initialDistance,
        'current:',
        currentDistance,
        'delta:',
        delta
      );

      if (Math.abs(delta) > 5) {
        // lower threshold to test
        if (delta > 0) {
          console.log('Zoom in detected');
          this.zoomIn.emit();
        } else {
          console.log('Zoom out detected');
          this.zoomOut.emit();
        }
        // Don't reset immediately; only reset on new gesture
        this.initialDistance = currentDistance;
      }
    }
  }

  @HostListener('touchend', ['$event'])
  onTouchEnd(event: TouchEvent) {
    if (event.touches.length < 2) {
      console.log('Pinch ended');
      this.initialDistance = null;
    }
  }

  private getDistance(touches: TouchList): number {
    const [t1, t2] = [touches[0], touches[1]];
    const dx = t2.clientX - t1.clientX;
    const dy = t2.clientY - t1.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  }
}
