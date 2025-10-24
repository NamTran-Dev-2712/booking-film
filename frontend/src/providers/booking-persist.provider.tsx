import { useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { purgeAndRevokeExceptMovie, useBookingStore } from '../stores/booking/booking.store';

export function BookingPersistenceProvider() {
  const { pathname } = useLocation();

  const hasData = useBookingStore(
    s => !!(s.snackBooking.length || s.ticketBooking.length || s.seatBooking.length || s.showtime)
  );

  const rehydrated = useBookingStore.persist?.hasHydrated?.() ?? true;

  const { isBookingPath } = useMemo(() => {
    const p = (pathname.replace(/\/+$/, '') || '/').toLowerCase();
    return {
      isBookingPath: p === '/checkout' || p === '/booking' || p.startsWith('/booking/'),
      isCheckoutPath: p === '/checkout',
    };
  }, [pathname]);

  useEffect(() => {
    if (rehydrated && !isBookingPath && hasData) {
      purgeAndRevokeExceptMovie();
    }
  }, [rehydrated, isBookingPath, hasData]);

  return null;
}
