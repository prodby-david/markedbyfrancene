import type { QueryClient, QueryKey } from '@tanstack/react-query';
import { clientQueryKeys } from '../../../api/queryKeys';
import type {
  ClientBooking,
  ClientBookingsPageResponse,
} from '../../../shared/types/client.types';

type ClientBookingsPageData = ClientBookingsPageResponse;

export interface OptimisticClientBookingSnapshot {
  listSnapshots: Array<[QueryKey, ClientBookingsPageData | undefined]>;
  detailSnapshot: ClientBooking | undefined;
}

export async function applyOptimisticBookingUpdate(
  queryClient: QueryClient,
  bookingId: string,
  updater: (booking: ClientBooking) => ClientBooking,
): Promise<OptimisticClientBookingSnapshot> {
  await Promise.all([
    queryClient.cancelQueries({ queryKey: clientQueryKeys.bookingsPrefix }),
    queryClient.cancelQueries({
      queryKey: clientQueryKeys.bookingDetail(bookingId),
    }),
  ]);
  const listSnapshots = queryClient.getQueriesData<ClientBookingsPageData>({
    queryKey: clientQueryKeys.bookingsPrefix,
  });
  const detailSnapshot = queryClient.getQueryData<ClientBooking>(
    clientQueryKeys.bookingDetail(bookingId),
  );
  queryClient.setQueriesData<ClientBookingsPageData>(
    { queryKey: clientQueryKeys.bookingsPrefix },
    (current) =>
      current && Array.isArray(current.data)
        ? {
            ...current,
            data: current.data.map((booking) =>
              booking.id === bookingId ? updater(booking) : booking,
            ),
            priority_booking:
              current.priority_booking?.id === bookingId
                ? updater(current.priority_booking)
                : current.priority_booking,
          }
        : current,
  );
  if (detailSnapshot) {
    queryClient.setQueryData<ClientBooking>(
      clientQueryKeys.bookingDetail(bookingId),
      updater(detailSnapshot),
    );
  }
  return { listSnapshots, detailSnapshot };
}

export function rollbackOptimisticBookingUpdate(
  queryClient: QueryClient,
  bookingId: string,
  snapshot: OptimisticClientBookingSnapshot | undefined,
): void {
  if (!snapshot) {
    return;
  }
  for (const [key, data] of snapshot.listSnapshots) {
    queryClient.setQueryData(key, data);
  }
  if (snapshot.detailSnapshot) {
    queryClient.setQueryData(
      clientQueryKeys.bookingDetail(bookingId),
      snapshot.detailSnapshot,
    );
  }
}
