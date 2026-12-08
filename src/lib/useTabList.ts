import { useRef, type KeyboardEvent, type RefCallback } from 'react';

interface TabListOptions<T extends string> {
  items: readonly T[];
  selected: T;
  onChange: (id: T) => void;
  idBase: string;
  panelId: string;
}

export function useTabList<T extends string>({
  items,
  selected,
  onChange,
  idBase,
  panelId,
}: TabListOptions<T>) {
  const refs = useRef(new Map<T, HTMLButtonElement>());

  const select = (id: T) => {
    onChange(id);
    refs.current.get(id)?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const currentIndex = items.indexOf(selected);
    if (currentIndex < 0) return;

    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % items.length;
    if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + items.length) % items.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = items.length - 1;
    if (nextIndex === null) return;

    event.preventDefault();
    select(items[nextIndex]!);
  };

  const getTabProps = (id: T) => ({
    role: 'tab' as const,
    id: `${idBase}-tab-${id}`,
    'aria-selected': id === selected,
    'aria-controls': panelId,
    tabIndex: id === selected ? 0 : -1,
    onKeyDown: handleKeyDown,
    ref: ((element: HTMLButtonElement | null) => {
      if (element) {
        refs.current.set(id, element);
      } else {
        refs.current.delete(id);
      }
    }) satisfies RefCallback<HTMLButtonElement>,
  });

  const panelProps = {
    role: 'tabpanel' as const,
    id: panelId,
    'aria-labelledby': `${idBase}-tab-${selected}`,
    tabIndex: 0,
  };

  return { getTabProps, panelProps };
}
