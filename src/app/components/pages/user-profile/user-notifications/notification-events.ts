export enum NotificationEvent {
    BOOKING_NEW = 'booking.new',
    BOOKING_RESCHEDULED = 'booking.rescheduled',
    BOOKING_CANCELLED = 'booking.cancelled',
    BOOKING_CHANGED = 'booking.changed',
}

export enum NotificationEventOwner {
    BOOKING_NEW_OWNER = 'booking.new.owner',
    BOOKING_RESCHEDULED_OWNER = 'booking.rescheduled.owner',
    BOOKING_CANCELLED_OWNER = 'booking.cancelled.owner',
}
