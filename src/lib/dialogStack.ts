interface DialogEntry {
  id: symbol;
  container: HTMLElement;
}

const stack: DialogEntry[] = [];

function syncInert(): void {
  stack.forEach((entry, index) => {
    if (index < stack.length - 1) {
      entry.container.setAttribute('inert', '');
    } else {
      entry.container.removeAttribute('inert');
    }
  });
}

export function registerDialog(container: HTMLElement): () => void {
  const entry: DialogEntry = { id: Symbol('dialog'), container };
  stack.push(entry);
  syncInert();

  return () => {
    const index = stack.findIndex((item) => item.id === entry.id);
    if (index >= 0) {
      stack.splice(index, 1);
      syncInert();
    }
  };
}

export function isTopDialog(container: HTMLElement): boolean {
  return stack.at(-1)?.container === container;
}
