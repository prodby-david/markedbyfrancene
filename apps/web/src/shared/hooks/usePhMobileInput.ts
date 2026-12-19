import { useCallback } from 'react';
import type {
  ChangeEvent,
  ClipboardEvent,
  InputEvent,
  KeyboardEvent,
} from 'react';
import {
  hasNonDigitCharacters,
  isAllowedPhoneKeyDown,
  mergePastedContactNumber,
  sanitizeContactNumber,
  validatePhMobile,
  validatePhMobileLive,
} from '../lib/validation';

export interface UsePhMobileInputOptions {
  value: string;
  onValueChange: (nextValue: string) => void;
  onLiveError: (error: string | undefined) => void;
}

export interface PhMobileInputHandlers {
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  onBeforeInput: (event: InputEvent<HTMLInputElement>) => void;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onPaste: (event: ClipboardEvent<HTMLInputElement>) => void;
}

export function usePhMobileInput({
  value,
  onValueChange,
  onLiveError,
}: UsePhMobileInputOptions): PhMobileInputHandlers {
  const applyValue = useCallback(
    (nextValue: string, hadNonDigitInput: boolean) => {
      onValueChange(nextValue);
      onLiveError(validatePhMobileLive(nextValue, hadNonDigitInput));
    },
    [onLiveError, onValueChange],
  );

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.altKey) {
        return;
      }
      if (!isAllowedPhoneKeyDown(event)) {
        event.preventDefault();
        onLiveError(validatePhMobileLive(value, true));
      }
    },
    [onLiveError, value],
  );

  const onBeforeInput = useCallback(
    (event: InputEvent<HTMLInputElement>) => {
      if (event.data && hasNonDigitCharacters(event.data)) {
        event.preventDefault();
        onLiveError(validatePhMobileLive(value, true));
      }
    },
    [onLiveError, value],
  );

  const onChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const rawValue = event.target.value;
      const sanitized = sanitizeContactNumber(rawValue);
      const hadNonDigitInput =
        hasNonDigitCharacters(rawValue) &&
        validatePhMobile(sanitized) !== undefined;
      applyValue(sanitized, hadNonDigitInput);
    },
    [applyValue],
  );

  const onPaste = useCallback(
    (event: ClipboardEvent<HTMLInputElement>) => {
      event.preventDefault();
      const pastedText = event.clipboardData.getData('text');
      const merged = mergePastedContactNumber(
        value,
        pastedText,
        event.currentTarget.selectionStart,
        event.currentTarget.selectionEnd,
      );
      const hadNonDigitInput =
        hasNonDigitCharacters(pastedText) &&
        validatePhMobile(merged) !== undefined;
      applyValue(merged, hadNonDigitInput);
    },
    [applyValue, value],
  );

  return {
    onKeyDown,
    onBeforeInput,
    onChange,
    onPaste,
  };
}
