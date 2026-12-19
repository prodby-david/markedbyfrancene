import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { TextField } from './TextField';

function ControlledTextFieldHarness() {
  const [value, setValue] = useState('');
  const error =
    value.length > 0 && value.length < 3 ? 'Must be at least 3 chars' : undefined;

  return (
    <TextField
      id="client-name"
      label="Full name"
      value={value}
      error={error}
      onChange={(event) => setValue(event.target.value)}
    />
  );
}

describe('TextField', () => {
  it('retains input focus across error state toggles without remounting', async () => {
    const user = userEvent.setup();
    render(<ControlledTextFieldHarness />);

    const input = screen.getByLabelText('Full name');
    await user.click(input);
    expect(document.activeElement).toBe(input);

    // Enters error state after typing 1 char
    await user.type(input, 'A');
    expect(screen.getByText('Must be at least 3 chars')).toBeTruthy();
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(input);

    // Leaves error state after completing >= 3 chars while retaining focus
    await user.type(input, 'na');
    expect(input.getAttribute('aria-invalid')).toBeNull();
    expect(document.activeElement).toBe(input);
    await waitFor(() => {
      expect(screen.queryByText('Must be at least 3 chars')).toBeNull();
    });
  });

  it('links hintId only when valid and renders role="alert" without hintId when error is set', () => {
    const { rerender } = render(
      <TextField
        id="rate-field"
        label="Rate"
        hint="Enter exact PHP amount"
        value=""
        onChange={() => {}}
      />,
    );

    const input = screen.getByLabelText('Rate');
    expect(input.getAttribute('aria-describedby')).toBe('rate-field-hint');
    expect(screen.getByText('Enter exact PHP amount').id).toBe(
      'rate-field-hint',
    );

    rerender(
      <TextField
        id="rate-field"
        label="Rate"
        hint="Enter exact PHP amount"
        error="Rate is required."
        value=""
        onChange={() => {}}
      />,
    );

    expect(input.getAttribute('aria-describedby')).toBe('rate-field-error');
    expect(screen.queryByText('Enter exact PHP amount')).toBeNull();
    const alert = screen.getByRole('alert');
    expect(alert.id).toBe('rate-field-error');
    expect(alert.textContent).toBe('Rate is required.');
  });
});
