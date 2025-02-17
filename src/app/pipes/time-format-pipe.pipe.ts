import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'timeFormatPipe',
})
export class TimeFormatPipePipe implements PipeTransform {
  transform(
    minutes: number,
    args: { short: boolean } = { short: false }
  ): unknown {
    if (!minutes || minutes < 0) return 'Invalid time';
    const years = Math.floor(minutes / (60 * 24 * 30 * 12));
    minutes %= 60 * 24 * 30 * 12;

    const months = Math.floor(minutes / (60 * 24 * 30));
    minutes %= 60 * 24 * 30;

    const days = Math.floor(minutes / (60 * 24));
    minutes %= 60 * 24;

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    let result = [];

    if (years > 0)
      result.push(
        `${years}${args?.short ? 'y' : 'year'}${
          !args?.short && years > 1 ? 's' : ''
        }`
      );
    if (months > 0)
      result.push(
        `${months}${args?.short ? 'm' : 'month'}${
          !args?.short && months > 1 ? 's' : ''
        }`
      );
    if (days > 0)
      result.push(
        `${days}${args?.short ? 'd' : ' day'}${
          !args?.short && days > 1 ? 's' : ''
        }`
      );
    if (hours > 0)
      result.push(
        `${hours}${args?.short ? 'h' : ' hour'}${
          !args?.short && hours > 1 ? 's' : ''
        }`
      );
    if (remainingMinutes > 0)
      result.push(
        `${remainingMinutes}${args?.short ? 'm' : ' minute'}${
          !args?.short && remainingMinutes > 1 ? 's' : ''
        }`
      );

    return result.join(' ') || '0 minutes';
  }
}
