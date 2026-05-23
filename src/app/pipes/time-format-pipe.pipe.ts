import { inject, Pipe, PipeTransform } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

@Pipe({
  name: 'timeFormatPipe',
  pure: false,
})
export class TimeFormatPipePipe implements PipeTransform {
  private readonly transloco = inject(TranslocoService);

  k = {
    short: {
      year: 'Common.Time.Short.Year',
      month: 'Common.Time.Short.Month',
      day: 'Common.Time.Short.Day',
      hour: 'Common.Time.Short.Hour',
      minute: 'Common.Time.Short.Minute',
      seconds: 'Common.Time.Short.Second',
    },
    long: {
      year: 'Common.Time.Long.Year',
      years: 'Common.Time.Long.Years',
      month: 'Common.Time.Long.Month',
      months: 'Common.Time.Long.Months',
      day: 'Common.Time.Long.Day',
      days: 'Common.Time.Long.Days',
      hour: 'Common.Time.Long.Hour',
      hours: 'Common.Time.Long.Hours',
      minute: 'Common.Time.Long.Minute',
      minutes: 'Common.Time.Long.Minutes',
      second: 'Common.Time.Long.Second',
      seconds: 'Common.Time.Long.Seconds',
    },
  };

  transform(minutes: number, short = false, showError = true): unknown {
    if (minutes === undefined || minutes === null || minutes < 0)
      return showError ? 'Invalid time' : '';
    const years = Math.floor(minutes / (60 * 24 * 30 * 12));
    minutes %= 60 * 24 * 30 * 12;

    const months = Math.floor(minutes / (60 * 24 * 30));
    minutes %= 60 * 24 * 30;

    const days = Math.floor(minutes / (60 * 24));
    minutes %= 60 * 24;

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    let result = [];

    if (years > 0) {
      let key = this.k.long[years > 1 ? 'years' : 'year'];
      if (short) key = this.k.short['year'];
      result.push(`${years} ${this.t(key)}`);
    }
    if (months > 0) {
      let key = this.k.long[months > 1 ? 'months' : 'month'];
      if (short) key = this.k.short['month'];
      result.push(`${months} ${this.t(key)}`);
    }
    if (days > 0) {
      let key = this.k.long[days > 1 ? 'days' : 'day'];
      if (short) key = this.k.short['day'];
      result.push(`${days} ${this.t(key)}`);
    }
    if (hours > 0) {
      let key = this.k.long[hours > 1 ? 'hours' : 'hour'];
      if (short) key = this.k.short['hour'];
      result.push(`${hours} ${this.t(key)}`);
    }
    if (remainingMinutes > 0) {
      let key = this.k.long[remainingMinutes > 1 ? 'minutes' : 'minute'];
      if (short) key = this.k.short['minute'];
      result.push(`${remainingMinutes} ${this.t(key)}`);
    }

    return result.join(' ') || `0 ${this.t('Common.Time.Long.Minute')}`;
  }

  private t(key: string) {
    return this.transloco.translate(key);
  }
}
