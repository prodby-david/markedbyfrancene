import { useMemo, useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { AdminBooking } from '../../../types/admin.types';
import { adminNavItems } from '../data/adminNavigation';

export function useQuickJumpSearch(
  bookings: AdminBooking[],
  onNavigateRoute: (to: string) => void,
  onInspectBooking: (bookingId: string) => void,
) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const normalizedQuery = query.trim().toLowerCase();

  const matchingRoutes = useMemo(() => {
    if (!normalizedQuery) {
      return adminNavItems;
    }
    return adminNavItems.filter(
      (item) =>
        item.label.toLowerCase().includes(normalizedQuery) ||
        item.description.toLowerCase().includes(normalizedQuery),
    );
  }, [normalizedQuery]);

  const matchingBookings = useMemo(() => {
    const source = normalizedQuery
      ? bookings.filter(
          (booking) =>
            booking.client_name.toLowerCase().includes(normalizedQuery) ||
            booking.reference_code.toLowerCase().includes(normalizedQuery) ||
            booking.service_name_snapshot
              .toLowerCase()
              .includes(normalizedQuery),
        )
      : bookings.filter(
          (booking) =>
            booking.status === 'pending_verification' ||
            booking.status === 'confirmed',
        );

    return source.slice(0, 5);
  }, [bookings, normalizedQuery]);

  const totalResults = matchingRoutes.length + matchingBookings.length;
  const boundedIndex =
    totalResults === 0 ? 0 : Math.min(activeIndex, totalResults - 1);

  const selectResultAt = (index: number) => {
    if (index < matchingRoutes.length) {
      const route = matchingRoutes[index];
      if (route) {
        onNavigateRoute(route.to);
      }
      return;
    }
    const booking = matchingBookings[index - matchingRoutes.length];
    if (booking) {
      onInspectBooking(booking.id);
    }
  };

  const handleQueryChange = (nextQuery: string) => {
    setQuery(nextQuery);
    setActiveIndex(0);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (totalResults === 0) {
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((boundedIndex + 1) % totalResults);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((boundedIndex - 1 + totalResults) % totalResults);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      selectResultAt(boundedIndex);
    }
  };

  return {
    query,
    normalizedQuery,
    matchingRoutes,
    matchingBookings,
    totalResults,
    boundedIndex,
    setActiveIndex,
    handleQueryChange,
    handleKeyDown,
  };
}
