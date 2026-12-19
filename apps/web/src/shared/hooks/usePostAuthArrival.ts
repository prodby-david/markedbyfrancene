import { useEffect } from 'react';
import { notifySuccess } from '../lib/toast';
import { consumePostAuthArrival } from '../../routes/postAuth';

const POST_AUTH_TOAST_ID = 'post-auth-arrival';

export function usePostAuthArrival(): void {
  useEffect(() => {
    const arrival = consumePostAuthArrival();
    if (!arrival) {
      return;
    }
    notifySuccess(arrival.toastTitle, arrival.toastDescription, {
      id: POST_AUTH_TOAST_ID,
    });
  }, []);
}
