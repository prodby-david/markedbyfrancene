import { X } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { CheckboxField } from '../../../components/ui/CheckboxField';
import { PortalButton } from '../../../components/ui/PortalButton';
import { portalIconButtonClassName } from '../../../components/ui/portalControlStyles';
import { SelectField } from '../../../components/ui/SelectField';
import { TextareaField } from '../../../components/ui/TextareaField';
import { TextField } from '../../../components/ui/TextField';
import { formatPesoInputFromCentavos } from '../../../lib/currency';
import type { ServiceCategory } from '../../../types/catalog.types';
import { serviceCategories } from '../data/adminNavigation';
import type { ServiceEditorModalProps } from '../types/adminFeature.types';
import { validateServiceForm } from '../utils/adminFormValidation';
import { AdminModal } from './AdminModal';
import { AdminNotice } from './AdminNotice';

function ServiceEditorBody({
  initialService,
  isSaving,
  onClose,
  onSubmit,
}: ServiceEditorModalProps) {
  const [name, setName] = useState(initialService?.name ?? '');
  const [category, setCategory] = useState<ServiceCategory>(
    initialService?.category ?? 'Soft Glam',
  );
  const [description, setDescription] = useState(
    initialService?.description ?? '',
  );
  const [durationMinutes, setDurationMinutes] = useState(
    String(initialService?.duration_minutes ?? 90),
  );
  const [basePricePesos, setBasePricePesos] = useState(
    formatPesoInputFromCentavos(initialService?.base_price_centavos ?? 180000),
  );
  const [depositPesos, setDepositPesos] = useState(
    formatPesoInputFromCentavos(initialService?.deposit_centavos ?? 90000),
  );
  const [isActive, setIsActive] = useState(initialService?.is_active ?? true);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const validated = validateServiceForm({
      name,
      category,
      description,
      durationMinutes,
      basePricePesos,
      depositPesos,
      isActive,
    });

    if (!validated.ok) {
      setFormError(validated.error);
      return;
    }

    try {
      await onSubmit(validated.data, initialService?.id);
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
          {initialService ? 'Edit service package' : 'New service package'}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close service modal"
          className={portalIconButtonClassName}
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
        {formError && <AdminNotice tone="error" message={formError} />}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField
            id="service-name"
            label="Service name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Bridal Couture Experience"
            required
          />
          <SelectField
            id="service-category"
            label="Category"
            value={category}
            disabled={isSaving}
            onChange={(event) =>
              setCategory(event.target.value as ServiceCategory)
            }
          >
            {serviceCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </SelectField>
        </div>

        <TextareaField
          id="service-description"
          label="Description"
          rows={3}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Skin prep, finish, lash inclusions, and occasion fit."
          required
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <TextField
            id="service-duration"
            label="Duration (mins)"
            type="number"
            min={15}
            step={15}
            value={durationMinutes}
            onChange={(event) => setDurationMinutes(event.target.value)}
            required
          />
          <TextField
            id="service-base-price"
            label="Base price (PHP)"
            inputMode="decimal"
            value={basePricePesos}
            onChange={(event) => setBasePricePesos(event.target.value)}
            hint="Stored in integer centavos"
            required
          />
          <TextField
            id="service-deposit"
            label="Required deposit (PHP)"
            inputMode="decimal"
            value={depositPesos}
            onChange={(event) => setDepositPesos(event.target.value)}
            required
          />
        </div>

        <div className="rounded-md bg-sand/50 p-4">
          <p className="text-sm font-medium text-espresso">
            Catalog visibility
          </p>
          <p className="mt-0.5 text-xs text-taupe">
            All services are home / on-location bookings. Transportation fees are quoted per client address.
          </p>
          <div className="mt-2">
            <CheckboxField
              id="service-is-active"
              label="Active on public catalog"
              checked={isActive}
              onChange={(event) => setIsActive(event.target.checked)}
            />
          </div>
        </div>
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
          {initialService ? 'Save changes' : 'Create service'}
        </PortalButton>
      </div>
    </form>
  );
}

export function ServiceEditorModal(props: ServiceEditorModalProps) {
  return (
    <AdminModal
      isOpen={props.isOpen}
      ariaLabel={
        props.initialService
          ? 'Edit service package'
          : 'Create service package'
      }
      maxWidthClassName="max-w-2xl"
      onClose={props.onClose}
    >
      <ServiceEditorBody
        key={props.initialService?.id ?? 'new-service'}
        {...props}
      />
    </AdminModal>
  );
}
