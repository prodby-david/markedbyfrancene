import { CheckCircle2, LogOut, Mail, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { Skeleton } from '../../../components/ui/Skeleton';
import { TextField } from '../../../components/ui/TextField';
import { PortalButton, PortalButtonLink } from '../../../components/ui/PortalButton';
import { PortalPageHeader } from '../../../components/ui/PortalPageHeader';
import { useAuthUser, useLogoutMutation } from '../../../hooks/useAuthUser';
import { useClientAccountMutations } from '../hooks/useClientUser';
import type { ProfileFormCardProps } from '../types/clientFeature.types';
import { validateClientProfile } from '../utils/clientValidation';

function ProfileFormCard({
  initialName,
  initialEmail,
  initialPhone,
  hasUser,
  isSaving,
  onSaveProfile,
}: ProfileFormCardProps) {
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!hasUser) {
      return;
    }
    const nextErrors = validateClientProfile({ name, phone });
    setErrors(nextErrors);
    if (nextErrors.name || nextErrors.phone) {
      return;
    }
    try {
      await onSaveProfile({ name, phone });
    } catch {
      return;
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="overflow-hidden rounded-lg border border-border-warm bg-cream"
    >
      <div className="border-b border-border-warm bg-sand/40 px-5 py-3.5">
        <h2 className="font-sans text-sm font-semibold text-espresso">
          Contact details
        </h2>
        <p className="mt-0.5 text-xs text-taupe">
          Used on reservations and appointment reminders.
        </p>
      </div>

      <div className="space-y-4 p-5">
        <TextField
          id="profile-name"
          label="Full name"
          value={name}
          disabled={!hasUser || isSaving}
          onChange={(event) => setName(event.target.value)}
          error={errors.name}
          placeholder="Maria Clara Santos"
        />

        <TextField
          id="profile-email"
          label="Email address"
          type="email"
          value={initialEmail}
          disabled
          hint="Email updates require contacting Francene directly."
          placeholder="you@example.com"
        />

        <TextField
          id="profile-phone"
          label="Mobile number"
          type="tel"
          value={phone}
          disabled={!hasUser || isSaving}
          onChange={(event) => setPhone(event.target.value)}
          error={errors.phone}
          placeholder="0917 123 4567"
        />

        <div className="pt-1">
          <PortalButton
            type="submit"
            variant="primary"
            size="md"
            disabled={!hasUser || isSaving}
          >
            {isSaving ? 'Saving...' : 'Save profile'}
          </PortalButton>
        </div>
      </div>
    </form>
  );
}

export function ClientProfilePage() {
  const navigate = useNavigate();
  const { data: user, isLoading, isError, refetch } = useAuthUser();
  const mutations = useClientAccountMutations();
  const logoutMutation = useLogoutMutation();
  const isBusy = mutations.isMutating || logoutMutation.isPending;

  const isVerified = Boolean(user?.email_verified_at);

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
      void navigate('/login', { replace: true });
    } catch {
      return;
    }
  };

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Profile and account"
        description="Manage your contact number, verify your email address, and control your active session."
      />

      {!isLoading && (isError || !user) && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border-warm bg-sand/60 px-4 py-3 text-xs text-espresso"
        >
          <span>
            No active session found. Sign in once authentication routes are enabled to load and edit your account.
          </span>
          <div className="flex flex-wrap gap-2">
            <PortalButton
              variant="secondary"
              size="sm"
              onClick={() => {
                void refetch();
              }}
            >
              Retry
            </PortalButton>
            <PortalButtonLink to="/login" variant="primary" size="sm">
              Sign in
            </PortalButtonLink>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Skeleton className="h-80 w-full lg:col-span-7" />
          <Skeleton className="h-64 w-full lg:col-span-5" />
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ProfileFormCard
              key={user ? `${user.id}-${user.name}-${user.phone ?? ''}` : 'guest'}
              initialName={user?.name ?? ''}
              initialEmail={user?.email ?? ''}
              initialPhone={user?.phone ?? ''}
              hasUser={Boolean(user)}
              isSaving={mutations.updateProfileMutation.isPending}
              onSaveProfile={async (payload) => {
                await mutations.updateProfileMutation.mutateAsync(payload);
              }}
            />
          </div>

          <div className="space-y-6 lg:col-span-5">
            <section
              aria-label="Email verification status"
              className="overflow-hidden rounded-lg border border-border-warm bg-cream"
            >
              <div className="border-b border-border-warm bg-sand/40 px-5 py-3.5">
                <h2 className="font-sans text-sm font-semibold text-espresso">
                  Email verification
                </h2>
              </div>

              <div className="space-y-3 p-5 text-xs">
                {user ? (
                  isVerified ? (
                    <div className="flex items-start gap-2.5 text-espresso">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-champagne"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-semibold">Email verified</p>
                        <p className="mt-1 leading-relaxed text-taupe">
                          Your account is ready to create reservation holds and receive confirmation emails.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-start gap-2.5 text-rosewood">
                        <ShieldAlert
                          className="mt-0.5 h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="font-semibold">Verification required</p>
                          <p className="mt-1 leading-relaxed text-taupe">
                            Confirm your email address using the link sent to your inbox before placing new holds.
                          </p>
                        </div>
                      </div>
                      <PortalButton
                        variant="secondary"
                        size="sm"
                        disabled={mutations.isMutating}
                        onClick={() =>
                          mutations.resendVerificationMutation.mutate()
                        }
                      >
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Resend verification link</span>
                      </PortalButton>
                    </div>
                  )
                ) : (
                  <p className="leading-relaxed text-taupe">
                    Sign in to check your email verification status or request a fresh verification link.
                  </p>
                )}
              </div>
            </section>

            <section
              aria-label="Session controls"
              className="overflow-hidden rounded-lg border border-border-warm bg-cream"
            >
              <div className="border-b border-border-warm bg-sand/40 px-5 py-3.5">
                <h2 className="font-sans text-sm font-semibold text-espresso">
                  Active session
                </h2>
              </div>
              <div className="space-y-3 p-5 text-xs">
                <p className="leading-relaxed text-taupe">
                  Sign out to clear your browser session cookie on shared devices.
                </p>
                <PortalButton
                  variant="danger"
                  size="sm"
                  disabled={!user || isBusy}
                  onClick={() => {
                    void handleLogout();
                  }}
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign out</span>
                </PortalButton>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
