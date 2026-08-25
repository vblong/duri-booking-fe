import { BookingType } from '../../../../../models/booking-type.model';

export type EVENT_COLOR = {
  colorName: string;
  lightColors: {
    main: string;
    container: string;
    onContainer: string;
  };
  darkColors: {
    main: string;
    container: string;
    onContainer: string;
  };
};

export function createCalendarColors(bookingTypes: BookingType[]): {
  [key: string]: EVENT_COLOR;
} {
  const colors: { [key: string]: EVENT_COLOR } = {};
  for (const bt of bookingTypes) {
    const key = bt.name.replaceAll(/[^a-zA-Z]/g, '');
    colors[key] = {
      colorName: key,
      lightColors: {
        main: bt.borderColor,
        container: bt.backgroundColor,
        onContainer: bt.fontColor,
      },
      darkColors: {
        main: bt.borderColor,
        container: bt.backgroundColor,
        onContainer: bt.fontColor,
      },
    };
  }
  return colors;
}
