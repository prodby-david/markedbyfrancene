import { Pencil } from 'lucide-react';
import { useState } from 'react';
import { sanitizeContactNumber } from '../../../../shared/lib/validation';
import { PortalButton } from '../../../../shared/ui/PortalButton';
import type { ProfileFormCardProps } from '../../types/clientAccount.types';
import { ProfileEditModal } from './ProfileEditModal';

export function ProfileFormCard({
  initialName,
  initialEmail,
  initialPhone,
  isSaving,
  onSaveProfile,
}: ProfileFormCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formSession, setFormSession] = useState(0);

  const displayPhone = sanitizeContactNumber(initialPhone);

  const handleOpenModal = () => {
    setFormSession((prev) => prev + 1);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    if (isSaving) {
      return;
    }
    setIsModalOpen(false);
  };

  const handleSaveProfile = async (input: { name: string; phone: string }) => {
    await onSaveProfile(input);
    setIsModalOpen(false);
  };

  return (
    <section
      aria-label="Contact details"
      className="overflow-hidden rounded-lg border border-border-warm bg-cream"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-warm bg-sand/40 px-4 py-3.5 sm:px-5">
        <div className="min-w-0">
          <h2 className="font-sans text-sm font-semibold text-espresso">
            Contact details
          </h2>
          <p className="mt-0.5 text-xs text-taupe">
            Used on reservations and appointment reminders.
          </p>
        </div>
        <PortalButton
          variant="secondary"
          size="sm"
          disabled={isSaving}
          onClick={handleOpenModal}
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Edit profile</span>
        </PortalButton>
      </div>

      <dl className="divide-y divide-border-warm/70 px-4 text-sm sm:px-5">
        <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
          <dt className="shrink-0 text-xs font-medium text-taupe">Full name</dt>
          <dd className="min-w-0 break-words font-medium text-espresso sm:text-right">
            {initialName.trim() || 'Not set'}
          </dd>
        </div>

        <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
          <dt className="shrink-0 text-xs font-medium text-taupe">
            Email address
          </dt>
          <dd className="min-w-0 break-all font-medium text-espresso sm:text-right">
            {initialEmail.trim() || 'Not set'}
          </dd>
        </div>

        <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
          <dt className="shrink-0 text-xs font-medium text-taupe">
            Mobile number
          </dt>
          <dd className="min-w-0 font-mono text-sm font-medium text-espresso tabular-nums sm:text-right">
            {displayPhone || 'Not set'}
          </dd>
        </div>
      </dl>

      <ProfileEditModal
        isOpen={isModalOpen}
        formSession={formSession}
        initialName={initialName}
        initialEmail={initialEmail}
        initialPhone={initialPhone}
        isSaving={isSaving}
        onClose={handleCloseModal}
        onSaveProfile={handleSaveProfile}
      />
    </section>
  );
}
