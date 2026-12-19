import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { formatPesoInputFromCentavos } from '../../../shared/lib/currency';
import { CheckboxField } from '../../../shared/ui/CheckboxField';
import { PortalButton } from '../../../shared/ui/PortalButton';
import { PortalModal } from '../../../shared/ui/PortalModal';
import { SelectField } from '../../../shared/ui/SelectField';
import { TextField } from '../../../shared/ui/TextField';
import type {
  AddonEditorBodyProps,
  AddonEditorModalProps,
} from '../types/adminCatalog.types';
import { AdminNotice } from '../ui/AdminNotice';
import { validateAddonForm } from '../utils/adminFormValidation';

function AddonEditorBody({
  formId,
  services,
  initialAddon,
  defaultServiceId,
  isSaving,
  onClose,
  onSubmit,
}: AddonEditorBodyProps) {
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
    if (isSaving) {
      return;
    }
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
    <form id={formId} onSubmit={handleSubmit} noValidate className="space-y-4">
      {formError && <AdminNotice tone="error" message={formError} />}

      <TextField
        id="addon-name"
        label="Add-on name"
        maxLength={120}
        disabled={isSaving}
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
        maxLength={255}
        disabled={isSaving}
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        placeholder="Optional note shown in booking breakdown"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <TextField
          id="addon-price"
          label="Unit price (PHP)"
          inputMode="decimal"
          disabled={isSaving}
          value={pricePesos}
          onChange={(event) => setPricePesos(event.target.value)}
          required
        />
        <TextField
          id="addon-minutes"
          label="Extra minutes"
          type="number"
          min={0}
          max={480}
          step={1}
          disabled={isSaving}
          value={extraMinutes}
          onChange={(event) => setExtraMinutes(event.target.value)}
          required
        />
        <TextField
          id="addon-max-qty"
          label="Max quantity"
          type="number"
          min={1}
          max={50}
          disabled={isSaving}
          value={maxQuantity}
          onChange={(event) => setMaxQuantity(event.target.value)}
          required
        />
      </div>

      <CheckboxField
        id="addon-is-active"
        label="Active for client selection"
        disabled={isSaving}
        checked={isActive}
        onChange={(event) => setIsActive(event.target.checked)}
      />
    </form>
  );
}

export function AddonEditorModal(props: AddonEditorModalProps) {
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
      title={props.initialAddon ? 'Edit add-on' : 'Add service add-on'}
      description="Configure pricing, extra time, and availability for this add-on."
      size="md"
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
            {props.initialAddon ? 'Save add-on' : 'Add add-on'}
          </PortalButton>
        </div>
      }
    >
      <AddonEditorBody
        key={`${props.initialAddon?.id ?? 'new'}-${props.defaultServiceId ?? 'global'}`}
        formId={formId}
        {...props}
        onClose={handleClose}
      />
    </PortalModal>
  );
}
