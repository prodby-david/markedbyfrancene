import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { formatPhpFromCentavos, formatPesoInputFromCentavos, parsePesosToCentavos } from '../../../shared/lib/currency';
import type { ServiceCategory } from '../../../shared/types/catalog.types';
import { CheckboxField } from '../../../shared/ui/CheckboxField';
import { PortalButton } from '../../../shared/ui/PortalButton';
import { PortalModal } from '../../../shared/ui/PortalModal';
import { SelectField } from '../../../shared/ui/SelectField';
import { TextareaField } from '../../../shared/ui/TextareaField';
import { TextField } from '../../../shared/ui/TextField';
import { serviceCategories } from '../constants/adminNavigation';
import type {
  ServiceEditorBodyProps,
  ServiceEditorModalProps,
} from '../types/adminCatalog.types';
import { AdminNotice } from '../ui/AdminNotice';
import { validateServiceForm } from '../utils/adminFormValidation';

function ServiceEditorBody({
  formId,
  initialService,
  isSaving,
  onClose,
  onSubmit,
}: ServiceEditorBodyProps) {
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
  const [isActive, setIsActive] = useState(initialService?.is_active ?? true);
  const [formError, setFormError] = useState<string | null>(null);

  const previewBaseCentavos = parsePesosToCentavos(basePricePesos);
  const previewDepositCentavos =
    previewBaseCentavos !== null ? Math.floor((previewBaseCentavos + 1) / 2) : null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving) {
      return;
    }
    setFormError(null);

    const validated = validateServiceForm({
      name,
      category,
      description,
      durationMinutes,
      basePricePesos,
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
    <form id={formId} onSubmit={handleSubmit} noValidate className="space-y-4">
      {formError && <AdminNotice tone="error" message={formError} />}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField
          id="service-name"
          label="Service name"
          maxLength={120}
          disabled={isSaving}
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
        maxLength={2000}
        disabled={isSaving}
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
          min={1}
          max={720}
          step={1}
          disabled={isSaving}
          value={durationMinutes}
          onChange={(event) => setDurationMinutes(event.target.value)}
          required
        />
        <TextField
          id="service-base-price"
          label="Base price (PHP)"
          inputMode="decimal"
          disabled={isSaving}
          value={basePricePesos}
          onChange={(event) => setBasePricePesos(event.target.value)}
          hint="Exact peso package rate"
          required
        />
        <div className="flex flex-col justify-center rounded-md border border-border-warm/80 bg-sand/35 px-3.5 py-2.5 text-xs tabular-nums">
          <span className="font-medium text-espresso">Required deposit</span>
          <span className="mt-1 font-semibold text-rosewood">
            {previewDepositCentavos !== null
              ? `${formatPhpFromCentavos(previewDepositCentavos)} (base 50%)`
              : '50% of booking total'}
          </span>
          <span className="mt-0.5 text-taupe">
            Computed automatically on the server.
          </span>
        </div>
      </div>

      <div className="rounded-md bg-sand/50 p-4">
        <p className="text-sm font-medium text-espresso">Catalog visibility</p>
        <p className="mt-0.5 text-xs text-taupe">
          All services are home / on-location bookings. Transportation fees are
          quoted per client address.
        </p>
        <div className="mt-2">
          <CheckboxField
            id="service-is-active"
            label="Active on public catalog"
            disabled={isSaving}
            checked={isActive}
            onChange={(event) => setIsActive(event.target.checked)}
          />
        </div>
      </div>
    </form>
  );
}

export function ServiceEditorModal(props: ServiceEditorModalProps) {
  const formId = useId();
  const handleClose = () => {
    if (!props.isSaving) {
      props.onClose();
    }
  };

  return (
    <PortalModal
      isOpen={props.isOpen}
      onClose={handleClose}
      title={props.initialService ? 'Edit service package' : 'Add service package'}
      description="Set package pricing and session duration. Deposits are calculated automatically at 50% of the booking total."
      size="lg"
      footer={
        <div className="flex flex-wrap items-center justify-end gap-2.5">
          <PortalButton
            variant="secondary"
            size="md"
            disabled={props.isSaving}
            onClick={handleClose}
          >
            Cancel
          </PortalButton>
          <PortalButton
            type="submit"
            form={formId}
            variant="primary"
            size="md"
            disabled={props.isSaving}
          >
            {props.initialService ? 'Save service' : 'Add service'}
          </PortalButton>
        </div>
      }
    >
      <ServiceEditorBody
        key={props.initialService?.id ?? 'new-service'}
        formId={formId}
        {...props}
        onClose={handleClose}
      />
    </PortalModal>
  );
}
