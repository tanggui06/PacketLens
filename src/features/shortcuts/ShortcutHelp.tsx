import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useDialogA11y } from '../../lib/useDialogA11y';
import styles from './ShortcutHelp.module.css';

interface ShortcutHelpProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { keys: ['Space'], labelKey: 'shortcuts.playPause' },
  { keys: ['←', '→'], labelKey: 'shortcuts.packet' },
  { keys: ['S'], labelKey: 'shortcuts.singleStep' },
  { keys: ['1–9'], labelKey: 'shortcuts.step' },
  { keys: ['L'], labelKey: 'shortcuts.catalog' },
  { keys: ['F'], labelKey: 'shortcuts.focus' },
  { keys: ['Ctrl', 'K'], labelKey: 'shortcuts.search' },
  { keys: ['?'], labelKey: 'shortcuts.help' },
];

export function ShortcutHelp({ open, onClose }: ShortcutHelpProps) {
  const { t } = useTranslation();
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useDialogA11y({
    open,
    onClose,
    containerRef: dialogRef,
    trapFocus: true,
    lockScroll: true,
  });

  if (!open) return null;

  return (
    <div className={styles.backdrop} onClick={onClose} data-testid="shortcuts-backdrop">
      <section
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-title"
        data-testid="shortcuts-dialog"
        onClick={(event) => event.stopPropagation()}
      >
        <header className={styles.header}>
          <h2 id="shortcuts-title" className={styles.title}>
            {t('shortcuts.title')}
          </h2>
          <button
            type="button"
            className={styles.close}
            aria-label={t('shortcuts.close')}
            onClick={onClose}
          >
            ×
          </button>
        </header>
        <dl className={styles.list}>
          {SHORTCUTS.map((shortcut) => (
            <div key={shortcut.labelKey} className={styles.row}>
              <dt>{t(shortcut.labelKey)}</dt>
              <dd>
                {shortcut.keys.map((key) => (
                  <kbd key={key}>{key}</kbd>
                ))}
              </dd>
            </div>
          ))}
        </dl>
        <p className={styles.hint}>{t('shortcuts.hint')}</p>
      </section>
    </div>
  );
}
