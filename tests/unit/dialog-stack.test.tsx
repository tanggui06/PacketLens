import { fireEvent, render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { useDialogA11y } from '../../src/lib/useDialogA11y';

function TestDialog({
  open,
  onClose,
  label,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  useDialogA11y({ open, onClose, containerRef: ref, trapFocus: true });

  if (!open) return null;

  return (
    <div ref={ref} role="dialog" aria-label={label}>
      <button type="button">{label}</button>
    </div>
  );
}

describe('dialog stack', () => {
  it('lets only the top dialog handle Escape and makes the lower one inert', () => {
    const closeFirst = vi.fn();
    const closeSecond = vi.fn();

    const { rerender } = render(
      <>
        <TestDialog open onClose={closeFirst} label="first" />
        <TestDialog open onClose={closeSecond} label="second" />
      </>,
    );

    const first = screen.getByRole('dialog', { name: 'first' });
    const second = screen.getByRole('dialog', { name: 'second' });
    expect(first).toHaveAttribute('inert');
    expect(second).not.toHaveAttribute('inert');

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(closeSecond).toHaveBeenCalledTimes(1);
    expect(closeFirst).not.toHaveBeenCalled();

    rerender(
      <>
        <TestDialog open onClose={closeFirst} label="first" />
        <TestDialog open={false} onClose={closeSecond} label="second" />
      </>,
    );

    expect(screen.getByRole('dialog', { name: 'first' })).not.toHaveAttribute('inert');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(closeFirst).toHaveBeenCalledTimes(1);
  });
});
