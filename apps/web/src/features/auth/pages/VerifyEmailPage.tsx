import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { verifyEmailLink } from '../../../api/auth.api';
import { getApiErrorMessage } from '../../../api/errors';
import { syncAuthSession } from '../../../api/queryClient';
import { authQueryKeys } from '../../../api/queryKeys';
import { useAuthUser } from '../../../shared/hooks/useAuthUser';
import { Container } from '../../../shared/ui/Container';

type VerificationState =
  | { key: string; status: 'verifying' }
  | { key: string; status: 'verified'; message: string }
  | { key: string; status: 'error'; message: string };

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { data: currentUser } = useAuthUser();

  const id = searchParams.get('id')?.trim() ?? '';
  const hash = searchParams.get('hash')?.trim() ?? '';
  const expires = searchParams.get('expires')?.trim() ?? '';
  const signature = searchParams.get('signature')?.trim() ?? '';
  const hasParams = Boolean(id && hash && expires && signature);
  const requestKey = `${id}|${hash}|${expires}|${signature}`;

  const [resultsByKey, setResultsByKey] = useState<
    Record<string, VerificationState>
  >({});

  const requestPromisesRef = useRef<Map<string, Promise<VerificationState>>>(
    new Map(),
  );

  useEffect(() => {
    if (!hasParams) {
      return;
    }

    let requestPromise = requestPromisesRef.current.get(requestKey);
    if (!requestPromise) {
      requestPromise = verifyEmailLink({ id, hash, expires, signature })
        .then((result): VerificationState => {
          if (result.user) {
            syncAuthSession(queryClient, result.user);
          } else {
            void queryClient.invalidateQueries({ queryKey: authQueryKeys.user });
          }
          return {
            key: requestKey,
            status: 'verified',
            message: result.message,
          };
        })
        .catch((error: unknown): VerificationState => ({
          key: requestKey,
          status: 'error',
          message: getApiErrorMessage(
            error,
            'This verification link has expired or is invalid. Request a new link from your bookings page.',
          ),
        }));
      requestPromisesRef.current.set(requestKey, requestPromise);
    }

    let active = true;
    void requestPromise.then((nextState) => {
      if (active) {
        setResultsByKey((prev) =>
          prev[requestKey] === nextState
            ? prev
            : { ...prev, [requestKey]: nextState },
        );
      }
    });

    return () => {
      active = false;
    };
  }, [expires, hash, hasParams, id, queryClient, requestKey, signature]);

  const effectiveState: VerificationState = !hasParams
    ? {
        key: requestKey,
        status: 'error',
        message: 'This verification link is incomplete or invalid.',
      }
    : resultsByKey[requestKey] ?? { key: requestKey, status: 'verifying' };

  const authenticatedHome = currentUser
    ? currentUser.role === 'admin'
      ? '/admin/bookings'
      : '/book'
    : '/login';

  const errorDestination = currentUser
    ? currentUser.role === 'admin'
      ? '/admin/bookings'
      : '/bookings'
    : '/login';

  return (
    <section className="bg-cream py-16 sm:py-24">
      <Container>
        <div className="mx-auto max-w-lg rounded-lg border border-border-warm bg-sand/35 p-8 text-center">
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-rosewood">
            Email Verification
          </p>

          {effectiveState.status === 'verifying' && (
            <>
              <h1 className="mt-3 font-display text-3xl italic text-espresso">
                Verifying your email…
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-taupe">
                Please wait while we confirm your verification link.
              </p>
            </>
          )}

          {effectiveState.status === 'verified' && (
            <>
              <h1 className="mt-3 font-display text-3xl italic text-espresso">
                Email confirmed
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-taupe">
                {effectiveState.message}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  to={authenticatedHome}
                  className="inline-flex items-center justify-center rounded-md bg-rosewood px-5 py-2.5 text-sm font-medium text-cream transition-colors hover:bg-espresso"
                >
                  {currentUser
                    ? currentUser.role === 'admin'
                      ? 'Go to admin bookings'
                      : 'Continue to booking'
                    : 'Sign in to book'}
                </Link>
              </div>
            </>
          )}

          {effectiveState.status === 'error' && (
            <>
              <h1 className="mt-3 font-display text-3xl italic text-espresso">
                Verification failed
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-taupe">
                {effectiveState.message}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  to={errorDestination}
                  className="inline-flex items-center justify-center rounded-md bg-rosewood px-5 py-2.5 text-sm font-medium text-cream transition-colors hover:bg-espresso"
                >
                  {currentUser
                    ? currentUser.role === 'admin'
                      ? 'Go to admin bookings'
                      : 'Go to my bookings'
                    : 'Sign in'}
                </Link>
              </div>
            </>
          )}
        </div>
      </Container>
    </section>
  );
}
