import { ImagePlus, Upload, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { CheckboxField } from '../../../components/ui/CheckboxField';
import { PortalButton } from '../../../components/ui/PortalButton';
import { portalIconButtonClassName } from '../../../components/ui/portalControlStyles';
import { SelectField } from '../../../components/ui/SelectField';
import { TextareaField } from '../../../components/ui/TextareaField';
import { TextField } from '../../../components/ui/TextField';
import { IMAGE_MIME_TYPES, MAX_UPLOAD_BYTES } from '../../../lib/validation';
import type { ServiceCategory } from '../../../types/catalog.types';
import { serviceCategories } from '../data/adminNavigation';
import type { PortfolioEditorModalProps } from '../types/adminFeature.types';
import { validatePortfolioForm } from '../utils/adminFormValidation';
import { AdminModal } from './AdminModal';
import { AdminNotice } from './AdminNotice';

function PortfolioEditorBody({
  services,
  initialItem,
  isSaving,
  onClose,
  onSubmit,
}: PortfolioEditorModalProps) {
  const [title, setTitle] = useState(initialItem?.title ?? '');
  const [category, setCategory] = useState<ServiceCategory>(
    initialItem?.category ?? 'Bridal',
  );
  const [serviceIdValue, setServiceIdValue] = useState<string>(
    initialItem?.service_id ?? 'none',
  );
  const [caption, setCaption] = useState(initialItem?.caption ?? '');
  const [previewUrl, setPreviewUrl] = useState(initialItem?.public_url ?? '');
  const [isPublished, setIsPublished] = useState(
    initialItem?.is_published ?? true,
  );
  const [formError, setFormError] = useState<string | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const committedObjectUrlRef = useRef(false);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current && !committedObjectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  const replaceObjectUrl = (nextObjectUrl: string | null) => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }
    objectUrlRef.current = nextObjectUrl;
    committedObjectUrlRef.current = false;
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setFormError(null);
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    if (!IMAGE_MIME_TYPES.has(file.type)) {
      setFormError('Only JPEG, PNG, or WEBP portfolio images are allowed.');
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setFormError('Image exceeds the 5 MB upload limit.');
      return;
    }
    const nextUrl = URL.createObjectURL(file);
    replaceObjectUrl(nextUrl);
    setPreviewUrl(nextUrl);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const validated = validatePortfolioForm({
      title,
      category,
      serviceIdValue,
      caption,
      previewUrl,
      isPublished,
    });

    if (!validated.ok) {
      setFormError(validated.error);
      return;
    }

    try {
      await onSubmit(validated.data, initialItem?.id);
      if (objectUrlRef.current === previewUrl) {
        committedObjectUrlRef.current = true;
      }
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
          {initialItem ? 'Edit portfolio look' : 'Publish portfolio look'}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close portfolio modal"
          className={portalIconButtonClassName}
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
        {formError && <AdminNotice tone="error" message={formError} />}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <div className="aspect-[4/5] w-full overflow-hidden rounded-md bg-sand">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt={title || 'Lookbook preview'}
                  width={600}
                  height={750}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center rounded-md border border-dashed border-border-warm bg-sand/45 p-5 text-center">
                  <ImagePlus
                    className="h-7 w-7 text-taupe"
                    aria-hidden="true"
                  />
                  <p className="mt-2.5 text-sm font-medium text-espresso">
                    No portrait selected yet
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-taupe">
                    Upload a JPEG, PNG, or WEBP photo up to 5 MB.
                  </p>
                </div>
              )}
            </div>

            <label className="mt-3 flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-md border border-border-warm/85 bg-cream px-3 py-2 text-xs font-medium text-espresso transition-colors hover:border-espresso/35 hover:bg-sand/55 active:translate-y-px focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-rosewood">
              <Upload className="h-4 w-4 text-taupe" aria-hidden="true" />
              <span>Upload JPEG, PNG, or WEBP</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={isSaving}
                onChange={handleFileChange}
                className="sr-only disabled:cursor-not-allowed disabled:opacity-55"
              />
            </label>
          </div>

          <div className="space-y-4 sm:col-span-7">
            <TextField
              id="portfolio-title"
              label="Look title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Sunlit Bridal Satin"
              required
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <SelectField
                id="portfolio-category"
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

              <SelectField
                id="portfolio-service"
                label="Linked service"
                value={serviceIdValue}
                disabled={isSaving}
                onChange={(event) => setServiceIdValue(event.target.value)}
              >
                <option value="none">No linked service</option>
                {services.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.name}
                  </option>
                ))}
              </SelectField>
            </div>

            <TextareaField
              id="portfolio-caption"
              label="Editorial caption"
              rows={4}
              value={caption}
              onChange={(event) => setCaption(event.target.value)}
              placeholder="Complexion finish, lighting, and styling notes."
            />

            <CheckboxField
              id="portfolio-published"
              label="Publish immediately to public portfolio gallery"
              checked={isPublished}
              onChange={(event) => setIsPublished(event.target.checked)}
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
          {initialItem ? 'Save look' : 'Add to lookbook'}
        </PortalButton>
      </div>
    </form>
  );
}

export function PortfolioEditorModal(props: PortfolioEditorModalProps) {
  return (
    <AdminModal
      isOpen={props.isOpen}
      ariaLabel={
        props.initialItem ? 'Edit portfolio look' : 'Add portfolio look'
      }
      maxWidthClassName="max-w-3xl"
      onClose={props.onClose}
    >
      <PortfolioEditorBody
        key={props.initialItem?.id ?? 'new-look'}
        {...props}
      />
    </AdminModal>
  );
}
