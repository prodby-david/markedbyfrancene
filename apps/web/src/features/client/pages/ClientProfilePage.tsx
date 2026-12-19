import { CheckCircle2, LogOut, Mail, ShieldAlert } from 'lucide-react';
import { useAuthUser, useSignOut } from '../../../shared/hooks/useAuthUser';
import { PortalButton } from '../../../shared/ui/PortalButton';
import { PortalPageHeader } from '../../../shared/ui/PortalPageHeader';
import { ProfileFormCard } from '../components/profile/ProfileFormCard';
import { useClientAccountMutations } from '../hooks/useClientUser';

export function ClientProfilePage() {
  const { data: user } = useAuthUser();
  const mutations = useClientAccountMutations();
  const { signOut, isSigningOut } = useSignOut();

  if (!user) {
    return null;
  }

  const isBusy = mutations.isMutating || isSigningOut;
  const isVerified = Boolean(user.email_verified_at);

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Profile and account"
        description="Manage your contact number, verify your email address, and control your active session."
      />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <ProfileFormCard
            key={user.id}
            initialName={user.name}
            initialEmail={user.email}
            initialPhone={user.phone ?? ''}
            isSaving={mutations.updateProfileMutation.isPending}
            onSaveProfile={async (payload) => {
              await mutations.updateProfileMutation.mutateAsync(payload);
            }}
          />
        </div>

        <div className="min-w-0 space-y-6 lg:col-span-5">
          <section
            aria-label="Email verification status"
            className="overflow-hidden rounded-lg border border-border-warm bg-cream"
          >
            <div className="border-b border-border-warm bg-sand/40 px-4 py-3.5 sm:px-5">
              <h2 className="font-sans text-sm font-semibold text-espresso">
                Email verification
              </h2>
            </div>

            <div className="space-y-3 p-4 text-xs sm:p-5">
              {isVerified ? (
                <div className="flex items-start gap-2.5 text-espresso">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-champagne"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="font-semibold">Email verified</p>
                    <p className="mt-1 font-normal leading-[1.45] text-taupe">
                      Your account is ready to create reservation holds and
                      receive confirmation emails.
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
                    <div className="min-w-0">
                      <p className="font-semibold">Verification required</p>
                      <p className="mt-1 font-normal leading-[1.45] text-taupe">
                        Confirm your email address using the link sent to your
                        inbox before placing new holds.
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
              )}
            </div>
          </section>

          <section
            aria-label="Session controls"
            className="overflow-hidden rounded-lg border border-border-warm bg-cream"
          >
            <div className="border-b border-border-warm bg-sand/40 px-4 py-3.5 sm:px-5">
              <h2 className="font-sans text-sm font-semibold text-espresso">
                Active session
              </h2>
            </div>
            <div className="space-y-3 p-4 text-xs sm:p-5">
              <p className="font-normal leading-[1.45] text-taupe">
                Sign out to clear your browser session cookie on shared devices.
              </p>
              <PortalButton
                variant="danger"
                size="sm"
                disabled={isBusy}
                onClick={() => {
                  void signOut();
                }}
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign out</span>
              </PortalButton>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
