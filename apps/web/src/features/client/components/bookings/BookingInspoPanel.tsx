import { ImagePlus, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { PortalButton } from '../../../../components/ui/PortalButton';
import type { BookingInspoPanelProps } from '../../types/clientFeature.types';
import { canUploadInspo } from '../../utils/clientBookings';
import { validateInspoFile } from '../../utils/clientValidation';

export function BookingInspoPanel({
  booking,
  isMutating,
  onAttachInspo,
  onDeleteInspo,
}: BookingInspoPanelProps) {
  const [caption, setCaption] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const allowEdit = canUploadInspo(booking.status);

  const resetFileInput = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setValidationError(null);
    const file = event.target.files?.[0];
    if (!file) {
      setSelectedFile(null);
      return;
    }
    const error = validateInspoFile(file, booking.inspo_media.length);
    if (error) {
      setValidationError(error);
      resetFileInput();
      return;
    }
    setSelectedFile(file);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError(null);
    if (!selectedFile) {
      setValidationError('Choose an inspiration image first.');
      return;
    }
    const error = validateInspoFile(selectedFile, booking.inspo_media.length);
    if (error) {
      setValidationError(error);
      return;
    }
    try {
      await onAttachInspo({
        file: selectedFile,
        caption: caption.trim() || null,
      });
      setCaption('');
      resetFileInput();
    } catch {
      return;
    }
  };

  return (
    <div className="space-y-4 py-5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-sans text-sm font-semibold text-espresso">
          Look inspiration ({booking.inspo_media.length} / 5)
        </h3>
      </div>

      {booking.inspo_media.length === 0 ? (
        <p className="text-xs text-taupe">
          No inspiration photos attached yet. Share reference looks so Francene can prepare matching shades and hair details.
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {booking.inspo_media.map((media) => (
            <li
              key={media.id}
              className="overflow-hidden rounded-md bg-sand/45 p-3"
            >
              {media.preview_url && (
                <div className="aspect-[4/3] w-full overflow-hidden rounded-md bg-sand">
                  <img
                    src={media.preview_url}
                    alt={media.caption ?? 'Client makeup inspiration photo'}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="min-w-0 truncate text-xs text-espresso">
                  {media.caption ?? 'Uploaded look reference'}
                </p>
                {allowEdit && (
                  <PortalButton
                    variant="danger"
                    size="sm"
                    disabled={isMutating}
                    onClick={() => {
                      void onDeleteInspo(media.id).catch(() => undefined);
                    }}
                    aria-label="Remove inspiration photo"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </PortalButton>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {allowEdit && booking.inspo_media.length < 5 && (
        <form onSubmit={handleSubmit} className="space-y-3 pt-1">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-md border border-border-warm bg-sand/50 px-3 py-2 text-xs font-medium text-espresso transition-colors hover:border-rosewood hover:bg-blush-100/50 active:translate-y-px focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-rosewood">
              <ImagePlus
                className="h-4 w-4 text-rosewood"
                aria-hidden="true"
              />
              <span className="truncate">
                {selectedFile ? selectedFile.name : 'Choose look photo'}
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={isMutating}
                onChange={handleFileChange}
                className="sr-only disabled:cursor-not-allowed disabled:opacity-55"
              />
            </label>

            <input
              type="text"
              value={caption}
              disabled={isMutating}
              onChange={(event) => setCaption(event.target.value)}
              placeholder="Optional note (lip tone, soft curls)"
              className="h-11 w-full rounded-md border border-border-warm bg-cream px-3 text-sm text-espresso placeholder:text-taupe active:border-rosewood focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-rosewood disabled:cursor-not-allowed disabled:opacity-55"
            />
          </div>

          {validationError && (
            <p role="alert" className="text-xs font-medium text-rosewood">
              {validationError}
            </p>
          )}

          <PortalButton
            type="submit"
            variant="secondary"
            size="sm"
            disabled={isMutating}
          >
            Upload inspo photo
          </PortalButton>
        </form>
      )}
    </div>
  );
}
