interface DialogKeyboardOptions {
  onEscape: () => void;
  focusableElements: readonly Pick<HTMLElement, 'focus'>[];
  activeElement: Element | null;
}

export function handleDialogKeydown(
  event: Pick<KeyboardEvent, 'key' | 'shiftKey' | 'preventDefault'>,
  { onEscape, focusableElements, activeElement }: DialogKeyboardOptions
): void {
  if (event.key === 'Escape') {
    event.preventDefault();
    onEscape();
    return;
  }

  if (event.key !== 'Tab' || focusableElements.length === 0) return;

  const activeIndex = focusableElements.findIndex(
    (element) => element === (activeElement as unknown as typeof element)
  );
  if (event.shiftKey && activeIndex <= 0) {
    event.preventDefault();
    focusableElements[focusableElements.length - 1].focus();
  } else if (!event.shiftKey && (activeIndex === -1 || activeIndex === focusableElements.length - 1)) {
    event.preventDefault();
    focusableElements[0].focus();
  }
}
