import { useCallback, useState } from 'react';
import type { FormEvent } from 'react';
import { usePhMobileInput } from '../../../../shared/hooks/usePhMobileInput';
import {
  PHONE_MAX_LENGTH,
  sanitizeContactNumber,
  validateFullName,
  validatePhMobile,
} from '../../../../shared/lib/validation';
import { PortalButton } from '../../../../shared/ui/PortalButton';
import { PortalModal } from '../../../../shared/ui/PortalModal';
import { TextField } from '../../../../shared/ui/TextField';
import type { ProfileEditModalProps } from '../../types/clientAccount.types';
import { validateClientProfile } from '../../utils/clientValidation';

const PROFILE_EDIT_FORM_ID = 'client-profile-edit-form';

function ProfileEditForm({
  initialName,
  initialEmail,
  initialPhone,
  isSaving,
  onSaveProfile,
}: Pick<
  ProfileEditModalProps,
  'initialName' | 'initialEmail' | 'initialPhone' | 'isSaving' | 'onSaveProfile'
>) {
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(() => sanitizeContactNumber(initialPhone));
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});

  const handlePhoneLiveError = useCallback((phoneError: string | undefined) => {
    setErrors((prev) => ({
      ...prev,
      phone: phoneError,
    }));
  }, []);

  const phoneInputHandlers = usePhMobileInput({
    value: phone,
    onValueChange: setPhone,
    onLiveError: handlePhoneLiveError,
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateClientProfile({ name, phone });
    setErrors(nextErrors);
    if (nextErrors.name || nextErrors.phone) {
      return;
    }
    try {
      await onSaveProfile({ name: name.trim(), phone });
    } catch {
      return;
    }
  };

  return (
    <form
      id={PROFILE_EDIT_FORM_ID}
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4"
    >
      <TextField
        id="profile-name"
        label="Full name"
        value={name}
        disabled={isSaving}
        onChange={(event) => {
          const nextName = event.target.value;
          setName(nextName);
          setErrors((prev) => ({
            ...prev,
            name: prev.name ? validateFullName(nextName) : undefined,
          }));
        }}
        onBlur={() => {
          setErrors((prev) => ({
            ...prev,
            name: validateFullName(name),
          }));
        }}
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
        name="phone"
        label="Mobile number"
        type="tel"
        inputMode="numeric"
        autoComplete="tel"
        maxLength={PHONE_MAX_LENGTH}
        pattern="09[0-9]{9}"
        value={phone}
        disabled={isSaving}
        {...phoneInputHandlers}
        onBlur={() => {
          setErrors((prev) => ({
            ...prev,
            phone: validatePhMobile(phone),
          }));
        }}
        error={errors.phone}
        placeholder="09171234567"
        hint="PH mobile format only (09XXXXXXXXX), 11 digits, no symbols or letters."
      />
    </form>
  );
}

export function ProfileEditModal({
  isOpen,
  formSession,
  initialName,
  initialEmail,
  initialPhone,
  isSaving,
  onClose,
  onSaveProfile,
}: ProfileEditModalProps) {
  return (
    <PortalModal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit profile"
      description="Update your name and 11-digit PH mobile number used for appointment reminders."
      size="md"
      footer={
        <div className="flex flex-wrap items-center justify-end gap-2">
          <PortalButton
            variant="quiet"
            size="sm"
            disabled={isSaving}
            onClick={onClose}
          >
            Cancel
          </PortalButton>
          <PortalButton
            type="submit"
            form={PROFILE_EDIT_FORM_ID}
            variant="primary"
            size="sm"
            disabled={isSaving}
          >
            {isSaving ? 'Saving…' : 'Save profile'}
          </PortalButton>
        </div>
      }
    >
      <ProfileEditForm
        key={formSession}
        initialName={initialName}
        initialEmail={initialEmail}
        initialPhone={initialPhone}
        isSaving={isSaving}
        onSaveProfile={onSaveProfile}
      />
    </PortalModal>
  );
}
