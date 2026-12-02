import { X } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { CheckboxField } from '../../../components/ui/CheckboxField';
import { PortalButton } from '../../../components/ui/PortalButton';
import { portalIconButtonClassName } from '../../../components/ui/portalControlStyles';
import { SelectField } from '../../../components/ui/SelectField';
import { TextField } from '../../../components/ui/TextField';
import { formatPesoInputFromCentavos } from '../../../lib/currency';
import type { AddonEditorModalProps } from '../types/adminFeature.types';
import { validateAddonForm } from '../utils/adminFormValidation';
import { AdminModal } from './AdminModal';
import { AdminNotice } from './AdminNotice';

function AddonEditorBody({
  services,
  initialAddon,
  defaultServiceId,
  isSaving,
  onClose,
  onSubmit,
}: AddonEditorModalProps) {
  const [name, setName] = useState(initialAddon?.name ?? '');
  const [serviceIdValue, setServiceIdValue] = useState<string>(() => {
    const initial =
      initialAddon !== null ? initialAddon.service_id : defaultServiceId;
    return initial ?? 'global';
  });
  const [description, setDescription] = useState(
    initialAddon?.description ?? '',
  );
  const [pricePesos, setPricePesos] = useState(
    formatPesoInputFromCentavos(initialAddon?.price_centavos ?? 80000),
  );
  const [extraMinutes, setExtraMinutes] = useState(
    String(initialAddon?.extra_minutes ?? 30),
  );
  const [maxQuantity, setMaxQuantity] = useState(
    String(initialAddon?.max_quantity ?? 1),
  );
  const [isActive, setIsActive] = useState(initialAddon?.is_active ?? true);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const validated = validateAddonForm({
      name,
      serviceIdValue,
      description,
      pricePesos,
      extraMinutes,
      maxQuantity,
      isActive,
    });

    if (!validated.ok) {
      setFormError(validated.error);
      return;
    }

    try {
      await onSubmit(validated.data, initialAddon?.id);
      onClose();
    } catch {
      return;
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex max-h-[90dvh] flex-col overflow-hidden rounded-lg border border-border-warm/85 bg-cream text-espresso"
    >
      <div className="flex items-center justify-between border-b border-border-warm/75 bg-cream px-5 py-3.5 sm:px-6">
        <h2 className="font-sans text-base font-semibold leading-[1.3] tracking-[-0.015em] text-espresso sm:text-lg">
          {initialAddon ? 'Edit add-on' : 'New service add-on'}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close add-on modal"
          className={portalIconButtonClassName}
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
        {formError && <AdminNotice tone="error" message={formError} />}

        <TextField
          id="addon-name"
          label="Add-on name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Additional entourage head"
          required
        />

        <SelectField
          id="addon-scope"
          label="Applies to"
          value={serviceIdValue}
          onChange={(event) => setServiceIdValue(event.target.value)}
          disabled={isSaving}
        >
          <option value="global">All services (global add-on)</option>
          {services.map((service) => (
            <option key={service.id} value={service.id}>
              {service.name}
            </option>
          ))}
        </SelectField>

        <TextField
          id="addon-description"
          label="Short description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Optional note shown in booking breakdown"
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <TextField
            id="addon-price"
            label="Unit price (PHP)"
            inputMode="decimal"
            value={pricePesos}
            onChange={(event) => setPricePesos(event.target.value)}
            required
          />
          <TextField
            id="addon-minutes"
            label="Extra minutes"
            type="number"
            min={0}
            step={15}
            value={extraMinutes}
            onChange={(event) => setExtraMinutes(event.target.value)}
            required
          />
          <TextField
            id="addon-max-qty"
            label="Max quantity"
            type="number"
            min={1}
            max={20}
            value={maxQuantity}
            onChange={(event) => setMaxQuantity(event.target.value)}
            required
          />
        </div>

        <CheckboxField
          id="addon-is-active"
          label="Active for client selection"
          checked={isActive}
          onChange={(event) => setIsActive(event.target.checked)}
        />
      </div>

      <div className="flex items-center justify-end gap-2.5 border-t border-border-warm/75 bg-cream px-5 py-4 sm:px-6">
        <PortalButton
          variant="secondary"
          size="md"
          disabled={isSaving}
          onClick={onClose}
        >
          Cancel
        </PortalButton>
        <PortalButton
          type="submit"
          variant="primary"
          size="md"
          disabled={isSaving}
        >
          {initialAddon ? 'Save add-on' : 'Add enhancement'}
        </PortalButton>
      </div>
    </form>
  );
}

export function AddonEditorModal(props: AddonEditorModalProps) {
  return (
    <AdminModal
      isOpen={props.isOpen}
      ariaLabel={props.initialAddon ? 'Edit add-on' : 'Create add-on'}
      onClose={props.onClose}
    >
      <AddonEditorBody
        key={`${props.initialAddon?.id ?? 'new'}-${props.defaultServiceId ?? 'global'}`}
        {...props}
      />
    </AdminModal>
  );
}
