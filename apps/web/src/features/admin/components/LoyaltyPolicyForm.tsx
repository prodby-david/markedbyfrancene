import { Ticket } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { CheckboxField } from '../../../components/ui/CheckboxField';
import { PortalButton } from '../../../components/ui/PortalButton';
import { SelectField } from '../../../components/ui/SelectField';
import { TextField } from '../../../components/ui/TextField';
import {
  formatPesoInputFromCentavos,
  formatPhpFromCentavos,
  parsePesosToCentavos,
} from '../../../lib/currency';
import type { CouponDiscountType } from '../../../types/booking.types';
import type { LoyaltyPolicyFormProps } from '../types/adminFeature.types';
import { validateLoyaltyPolicyForm } from '../utils/adminFormValidation';
import { AdminNotice } from './AdminNotice';

export function LoyaltyPolicyForm({
  policy,
  isSaving,
  onSavePolicy,
}: LoyaltyPolicyFormProps) {
  const [isActive, setIsActive] = useState(policy.is_active);
  const [requiredCompleted, setRequiredCompleted] = useState(
    String(policy.required_completed_bookings),
  );
  const [repeatsEveryMilestone, setRepeatsEveryMilestone] = useState(
    policy.repeats_every_milestone,
  );
  const [autoIssue, setAutoIssue] = useState(policy.auto_issue_on_completion);
  const [discountType, setDiscountType] = useState<CouponDiscountType>(
    policy.discount_type,
  );
  const [discountPesos, setDiscountPesos] = useState(
    formatPesoInputFromCentavos(policy.discount_amount_centavos),
  );
  const [discountPercent, setDiscountPercent] = useState(
    String(policy.discount_percentage),
  );
  const [validityDays, setValidityDays] = useState(
    String(policy.validity_days),
  );
  const [codePrefix, setCodePrefix] = useState(policy.code_prefix);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const validated = validateLoyaltyPolicyForm(
      {
        isActive,
        requiredCompleted,
        repeatsEveryMilestone,
        autoIssue,
        discountType,
        discountPesos,
        discountPercent,
        validityDays,
        codePrefix,
      },
      policy,
    );

    if (!validated.ok) {
      setFormError(validated.error);
      return;
    }

    try {
      await onSavePolicy(validated.data);
    } catch {
      return;
    }
  };

  const previewRewardLabel =
    discountType === 'fixed_centavos'
      ? `${formatPhpFromCentavos(parsePesosToCentavos(discountPesos) ?? policy.discount_amount_centavos)} off`
      : `${discountPercent || policy.discount_percentage}% off`;

  return (
    <form
      onSubmit={handleSubmit}
      className="overflow-hidden rounded-lg border border-border-warm/85 bg-cream"
    >
      <div className="border-b border-border-warm/75 bg-cream px-5 py-3.5">
        <h2 className="font-sans text-[0.9375rem] font-semibold leading-[1.3] tracking-[-0.015em] text-espresso">
          Loyalty coupon rule
        </h2>
        <p className="mt-0.5 text-xs text-taupe tabular-nums">
          Active reward: {previewRewardLabel} after {requiredCompleted || '5'}{' '}
          completed sessions.
        </p>
      </div>

      <div className="space-y-4 p-5">
        {formError && <AdminNotice tone="error" message={formError} />}

        <div className="space-y-1">
          <CheckboxField
            id="loyalty-program-active"
            label="Enable repeat-client coupons"
            checked={isActive}
            onChange={(event) => setIsActive(event.target.checked)}
          />
          <CheckboxField
            id="loyalty-repeats-milestone"
            label="Repeat reward every milestone (5, 10, 15...)"
            checked={repeatsEveryMilestone}
            onChange={(event) => setRepeatsEveryMilestone(event.target.checked)}
          />
          <CheckboxField
            id="loyalty-auto-issue"
            label="Auto-issue code when session is marked completed"
            checked={autoIssue}
            onChange={(event) => setAutoIssue(event.target.checked)}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField
            id="loyalty-required-sessions"
            label="Completed sessions required"
            type="number"
            min={1}
            max={25}
            value={requiredCompleted}
            onChange={(event) => setRequiredCompleted(event.target.value)}
            required
          />
          <TextField
            id="loyalty-validity-days"
            label="Coupon validity (days)"
            type="number"
            min={7}
            max={365}
            value={validityDays}
            onChange={(event) => setValidityDays(event.target.value)}
            required
          />
        </div>

        <SelectField
          id="loyalty-discount-type"
          label="Discount type"
          value={discountType}
          disabled={isSaving}
          onChange={(event) =>
            setDiscountType(event.target.value as CouponDiscountType)
          }
        >
          <option value="fixed_centavos">Fixed PHP amount</option>
          <option value="percentage">Percentage discount</option>
        </SelectField>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {discountType === 'fixed_centavos' ? (
            <TextField
              id="loyalty-discount-php"
              label="Discount amount (PHP)"
              inputMode="decimal"
              value={discountPesos}
              onChange={(event) => setDiscountPesos(event.target.value)}
              hint="Stored in integer centavos"
              required
            />
          ) : (
            <TextField
              id="loyalty-discount-percent"
              label="Discount percentage (%)"
              type="number"
              min={1}
              max={90}
              value={discountPercent}
              onChange={(event) => setDiscountPercent(event.target.value)}
              hint="Whole percentage off base total"
              required
            />
          )}

          <TextField
            id="loyalty-code-prefix"
            label="Code prefix"
            value={codePrefix}
            onChange={(event) => setCodePrefix(event.target.value)}
            placeholder="MBF-LOYAL"
            required
          />
        </div>

        <div className="rounded-md border border-dashed border-border-warm bg-sand/35 px-3.5 py-3">
          <div className="flex items-center justify-between gap-2 text-xs text-taupe">
            <span className="inline-flex items-center gap-1.5 font-medium text-espresso">
              <Ticket className="h-3.5 w-3.5 text-taupe" aria-hidden="true" />
              Client coupon preview
            </span>
            <span className="tabular-nums">
              Valid {validityDays || policy.validity_days} days
            </span>
          </div>
          <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2 tabular-nums">
            <span className="font-mono text-sm font-semibold text-espresso">
              {(codePrefix.trim() || policy.code_prefix).toUpperCase()}-8K4M
            </span>
            <span className="text-xs font-semibold text-rosewood">
              {previewRewardLabel}
            </span>
          </div>
        </div>

        <div className="pt-1">
          <PortalButton
            type="submit"
            variant="primary"
            size="md"
            fullWidth
            disabled={isSaving}
          >
            Save loyalty rule
          </PortalButton>
        </div>
      </div>
    </form>
  );
}
