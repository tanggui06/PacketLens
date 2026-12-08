import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useDialogA11y } from '../../lib/useDialogA11y';
import {
  buildSearchEntries,
  KIND_ORDER,
  searchEntries,
  type SearchEntry,
  type SearchKind,
} from './searchIndex';
import styles from './CommandPalette.module.css';

interface CommandPaletteProps {
  onClose: () => void;
}

const GROUP_LABEL: Record<SearchKind, string> = {
  protocol: 'search.protocols',
  step: 'search.steps',
  field: 'search.fields',
};

export function CommandPalette({ onClose }: CommandPaletteProps) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);

  const entries = useMemo(
    () => buildSearchEntries(t, i18n.getFixedT('zh'), i18n.getFixedT('en')),
    [i18n, t],
  );
  const results = useMemo(() => searchEntries(entries, query), [entries, query]);

  useDialogA11y({
    open: true,
    onClose,
    containerRef: dialogRef,
    trapFocus: true,
    lockScroll: true,
  });

  useEffect(() => {
    document.getElementById(`search-result-${selected}`)?.scrollIntoView?.({ block: 'nearest' });
  }, [selected, results]);

  const select = (entry: SearchEntry) => {
    navigate(entry.href);
    onClose();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setSelected((index) => Math.min(index + 1, Math.max(0, results.length - 1)));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setSelected((index) => Math.max(0, index - 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const entry = results[selected];
      if (entry) select(entry);
    }
  };

  let flatIndex = 0;

  return (
    <div className={styles.backdrop} onClick={onClose} data-testid="command-backdrop">
      <section
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-label={t('search.open')}
        data-testid="command-palette"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.searchRow}>
          <svg
            className={styles.searchIcon}
            viewBox="0 0 16 16"
            width="15"
            height="15"
            aria-hidden="true"
          >
            <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path
              d="M10.5 10.5 14 14"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          <input
            className={styles.input}
            type="search"
            role="combobox"
            aria-label={t('search.open')}
            aria-expanded="true"
            aria-controls="search-results"
            aria-autocomplete="list"
            aria-activedescendant={results.length > 0 ? `search-result-${selected}` : undefined}
            placeholder={t('search.placeholder')}
            value={query}
            autoFocus
            data-testid="command-input"
            onChange={(event) => {
              setQuery(event.target.value);
              setSelected(0);
            }}
            onKeyDown={handleKeyDown}
          />
          <kbd className={styles.shortcut}>{t('search.shortcut')}</kbd>
        </div>

        <div
          id="search-results"
          role="listbox"
          aria-label={t('search.open')}
          className={styles.results}
        >
          {results.length === 0 ? (
            <p className={styles.empty}>{t('search.empty')}</p>
          ) : (
            KIND_ORDER.map((kind) => {
              const group = results.filter((entry) => entry.kind === kind);
              if (group.length === 0) return null;

              return (
                <div
                  key={kind}
                  className={styles.group}
                  role="group"
                  aria-label={t(GROUP_LABEL[kind])}
                >
                  <p className={styles.groupTitle}>{t(GROUP_LABEL[kind])}</p>
                  {group.map((entry) => {
                    const index = flatIndex++;
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        role="option"
                        tabIndex={-1}
                        id={`search-result-${index}`}
                        aria-selected={index === selected}
                        className={index === selected ? styles.selectedOption : styles.option}
                        data-testid="search-result"
                        onMouseEnter={() => setSelected(index)}
                        onClick={() => select(entry)}
                      >
                        <span className={styles.resultTitle}>{entry.title}</span>
                        <span className={styles.resultContext}>{entry.context}</span>
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>

        <footer className={styles.footer}>
          <span>{t('search.hint')}</span>
          <kbd>Esc</kbd>
        </footer>
      </section>
    </div>
  );
}
