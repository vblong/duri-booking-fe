import { Component, forwardRef, input } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { TranslocoModule } from '@jsverse/transloco';

const EMPTY_PREVIEW_COLOR = '#cccccc';

/** Optional color: the value is `null` until the user picks one. */
@Component({
  selector: 'app-color-field',
  imports: [MatButtonModule, TranslocoModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ColorFieldComponent),
      multi: true,
    },
  ],
  template: `
    <div class="color-field">
      <label>{{ label() }}</label>
      <input
        type="color"
        [value]="value ?? emptyPreviewColor"
        [class.empty]="!value"
        [disabled]="disabled"
        (input)="onPick($event)"
        (blur)="onTouched()"
      />
      @if (value && !disabled) {
        <button mat-button type="button" (click)="clear()">
          {{ 'Common.Remove' | transloco }}
        </button>
      }
    </div>
  `,
  styles: `
    .color-field {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    input.empty {
      opacity: 0.4;
    }
  `,
})
export class ColorFieldComponent implements ControlValueAccessor {
  label = input('');

  readonly emptyPreviewColor = EMPTY_PREVIEW_COLOR;
  value: string | null = null;
  disabled = false;

  private onChange: (value: string | null) => void = () => {};
  onTouched: () => void = () => {};

  writeValue(value: string | null): void {
    this.value = value || null;
  }

  registerOnChange(fn: (value: string | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
  }

  onPick(event: Event): void {
    this.value = (event.target as HTMLInputElement).value;
    this.onChange(this.value);
  }

  clear(): void {
    this.value = null;
    this.onChange(null);
    this.onTouched();
  }
}
