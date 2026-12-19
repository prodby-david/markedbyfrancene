import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import type { UseValidatedFileInputOptions } from '../types/clientFeature.types';

export function useValidatedFileInput({
  validate,
  onValidFileChange,
}: UseValidatedFileInputOptions) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetFileInput = () => {
    setSelectedFile(null);
    onValidFileChange?.(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setValidationError(null);
    const file = event.target.files?.[0];
    if (!file) {
      setSelectedFile(null);
      onValidFileChange?.(null);
      return;
    }
    const error = validate(file);
    if (error) {
      setValidationError(error);
      resetFileInput();
      return;
    }
    setSelectedFile(file);
    onValidFileChange?.(file);
  };

  const clearSelection = () => {
    setValidationError(null);
    resetFileInput();
  };

  return {
    selectedFile,
    validationError,
    setValidationError,
    fileInputRef,
    handleFileChange,
    resetFileInput,
    clearSelection,
  };
}
