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

/**
 * @deprecated not used anymore
 */
export const CALENDAR_BOOKING_COLORS: { [key: string]: any } = {
  open: {
    colorName: 'openBooking',
    lightColors: {
      main: '#1cf9b0',
      container: '#dafff0',
      onContainer: '#004d3d',
    },
    darkColors: {
      main: '#c0fff5',
      onContainer: '#e6fff5',
      container: '#42a297',
    },
  },
  openWithNotes: {
    colorName: 'openBookingWithNtes',
    lightColors: {
      main: '#1cf9b0',
      container: '#a2ffdaff',
      onContainer: '#004d3d',
    },
    darkColors: {
      main: '#c0fff5',
      onContainer: '#e6fff5',
      container: '#42a297',
    },
  },
  cancel: {
    colorName: 'work',
    lightColors: {
      main: '#f91c45',
      container: '#ffd2dc',
      onContainer: '#59000d',
    },
    darkColors: {
      main: '#ffc0cc',
      onContainer: '#ffdee6',
      container: '#a24258',
    },
  },
  block: {
    colorName: 'personal',
    lightColors: {
      main: '#f9d71c',
      container: '#fff5aa',
      onContainer: '#594800',
    },
    darkColors: {
      main: '#fff5c0',
      onContainer: '#fff5de',
      container: '#a29742',
    },
  },
  leisure: {
    colorName: 'leisure',
    lightColors: {
      main: '#1cf9b0',
      container: '#dafff0',
      onContainer: '#004d3d',
    },
    darkColors: {
      main: '#c0fff5',
      onContainer: '#e6fff5',
      container: '#42a297',
    },
  },
  school: {
    colorName: 'school',
    lightColors: {
      main: '#1c7df9',
      container: '#d2e7ff',
      onContainer: '#002859',
    },
    darkColors: {
      main: '#c0dfff',
      onContainer: '#dee6ff',
      container: '#426aa2',
    },
  },
};

export function createCalendarColors(bookingTypes: BookingType[]): {
  [key: string]: EVENT_COLOR;
} {
  const colors: { [key: string]: EVENT_COLOR } = {};
  for (const bt of bookingTypes) {
    const key = bt.name.replaceAll(/\s+/g, '');
    colors[key] = {
      colorName: bt.name,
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
