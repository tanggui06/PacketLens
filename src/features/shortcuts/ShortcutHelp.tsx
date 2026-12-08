import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { usePreferencesStore } from '../../app/store/preferences';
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
  const shortcutsEnabled = usePreferencesStore((state) => state.shortcutsEnabled);
  const setShortcutsEnabled = usePreferencesStore((state) => state.setShortcutsEnabled);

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
        <div className={styles.header}>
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
        </div>
        <div className={styles.toggleRow}>
          <div>
            <p id="shortcuts-toggle-label" className={styles.toggleLabel}>
              {t('shortcuts.enable')}
            </p>
            <p id="shortcuts-toggle-hint" className={styles.toggleHint}>
              {t('shortcuts.enableHint')}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={shortcutsEnabled}
            aria-labelledby="shortcuts-toggle-label"
            aria-describedby="shortcuts-toggle-hint"
            className={styles.switch}
            data-testid="shortcuts-toggle"
            onClick={() => setShortcutsEnabled(!shortcutsEnabled)}
          />
        </div>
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
