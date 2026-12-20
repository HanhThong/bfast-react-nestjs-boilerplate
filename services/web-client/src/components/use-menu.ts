import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';

const ITEMS = '[role^="menuitem"]';

export function useMenu() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const items = () => [...(panel.current?.querySelectorAll<HTMLElement>(ITEMS) ?? [])];
  const focusItem = (pick: (all: HTMLElement[]) => HTMLElement | undefined) => {
    requestAnimationFrame(() => pick(items())?.focus());
  };

  const close = useCallback((refocus = false) => {
    setOpen(false);
    if (refocus) button.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) close();
    };
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') close(true);
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close]);

  const buttonProps = {
    ref: button,
    'aria-haspopup': 'menu' as const,
    'aria-expanded': open,
    onClick: (event: { detail: number }) => {
      setOpen((wasOpen) => !wasOpen);
      // Opened from the keyboard (detail 0): put focus on the current item, as a native menu does.
      if (!open && event.detail === 0) focusItem((all) => all.find((el) => el.ariaChecked === 'true') ?? all[0]);
    },
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        setOpen(true);
        focusItem((all) => all.find((el) => el.ariaChecked === 'true') ?? all[0]);
      }
    },
  };

  const panelProps = {
    ref: panel,
    role: 'menu' as const,
    onKeyDown: (event: KeyboardEvent) => {
      const all = items();
      const index = all.indexOf(document.activeElement as HTMLElement);
      const go = (next: number) => {
        event.preventDefault();
        all[(next + all.length) % all.length]?.focus();
      };
      if (event.key === 'ArrowDown') go(index + 1);
      else if (event.key === 'ArrowUp') go(index - 1);
      else if (event.key === 'Home') go(0);
      else if (event.key === 'End') go(all.length - 1);
      else if (event.key === 'Tab') close();
    },
  };

  return { open, close, focusItem, root, buttonProps, panelProps };
}
