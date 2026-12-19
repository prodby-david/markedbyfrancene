import { Container } from '../shared/ui/Container';
import { PortalPageHeaderSkeleton } from '../shared/ui/PortalSectionSkeletons';
import { Skeleton } from '../shared/ui/Skeleton';

function AuthPageSkeleton({ variant }: { variant: 'signin' | 'signup' }) {
  const fieldCount = variant === 'signup' ? 5 : 2;

  return (
    <section aria-busy="true" className="bg-cream py-14 sm:py-20">
      <span className="sr-only">
        {variant === 'signup'
          ? 'Loading registration form'
          : 'Loading sign in form'}
      </span>

      <Container>
        <div
          aria-hidden="true"
          className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14"
        >
          <div className="lg:col-span-6">
            <div className="max-w-[440px]">
              <Skeleton className="h-12 w-56 max-w-full sm:h-14 sm:w-72" />
              <div className="mt-4 space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
              </div>

              <div className="mt-8 flex flex-col gap-5">
                {Array.from({ length: fieldCount }, (_, index) => (
                  <div key={index} className="space-y-2">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-11 w-full" />
                  </div>
                ))}

                {variant === 'signin' && (
                  <div className="flex items-center justify-between gap-2">
                    <Skeleton className="h-5 w-28" />
                    <Skeleton className="h-4 w-28" />
                  </div>
                )}

                <Skeleton className="h-11 w-full" />
              </div>

              <Skeleton className="mt-6 h-4 w-48" />
            </div>
          </div>

          <div className="hidden lg:col-span-6 lg:block">
            <Skeleton className="h-[620px] w-full" />
          </div>
        </div>
      </Container>
    </section>
  );
}

export function PublicPageSkeleton() {
  return (
    <section aria-busy="true" className="bg-cream py-14 sm:py-20">
      <span className="sr-only">Loading page</span>

      <Container>
        <div aria-hidden="true" className="space-y-10">
          <div className="max-w-2xl space-y-3">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-12 w-72 max-w-full sm:h-14 sm:w-96" />
            <div className="space-y-2 pt-1">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                className="space-y-4 rounded-md border border-border-warm bg-cream p-5"
              >
                <Skeleton className="aspect-[4/3] w-full rounded-md" />
                <Skeleton className="h-5 w-2/3" />
                <div className="space-y-2">
                  <Skeleton className="h-3.5 w-full" />
                  <Skeleton className="h-3.5 w-4/5" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

export function SignInPageSkeleton() {
  return <AuthPageSkeleton variant="signin" />;
}

export function SignUpPageSkeleton() {
  return <AuthPageSkeleton variant="signup" />;
}

export function ClientPageSkeleton() {
  return (
    <div aria-busy="true" className="space-y-6">
      <span className="sr-only">Loading client portal page</span>
      <PortalPageHeaderSkeleton actionCount={1} />

      <div aria-hidden="true" className="space-y-6">
        <div className="overflow-hidden rounded-lg border border-border-warm bg-cream">
          <div className="flex items-center justify-between gap-3 border-b border-border-warm bg-sand/40 px-5 py-3.5">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-6 w-24 rounded-full" />
          </div>
          <div className="space-y-3 p-5">
            <Skeleton className="h-5 w-56 max-w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-border-warm bg-cream">
          <div className="divide-y divide-border-warm">
            {Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1.5">
                  <Skeleton className="h-4 w-44" />
                  <Skeleton className="h-3.5 w-32" />
                </div>
                <Skeleton className="h-8 w-24" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminPageSkeleton() {
  return (
    <div aria-busy="true" className="space-y-6">
      <span className="sr-only">Loading admin portal page</span>
      <PortalPageHeaderSkeleton actionCount={1} />

      <div
        aria-hidden="true"
        className="overflow-hidden rounded-lg border border-border-warm/70 bg-cream"
      >
        <div className="flex flex-wrap items-center gap-2 border-b border-border-warm/60 px-5 py-3.5">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-8 w-24 rounded-md" />
          ))}
        </div>
        <div className="divide-y divide-border-warm/60">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-4 px-5 py-3.5"
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <Skeleton className="h-4 w-44 max-w-full" />
                <Skeleton className="h-3.5 w-32" />
              </div>
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="hidden h-8 w-20 sm:block" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
