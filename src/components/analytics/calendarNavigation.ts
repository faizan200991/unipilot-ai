export const getKeyboardNavigationDate = (date: Date, key: string): Date | null => {
  const nextDate = new Date(date);

  switch (key) {
    case 'ArrowLeft':
      nextDate.setDate(date.getDate() - 1);
      return nextDate;
    case 'ArrowRight':
      nextDate.setDate(date.getDate() + 1);
      return nextDate;
    case 'ArrowUp':
      nextDate.setDate(date.getDate() - 7);
      return nextDate;
    case 'ArrowDown':
      nextDate.setDate(date.getDate() + 7);
      return nextDate;
    case 'PageUp':
    case 'PageDown': {
      const monthOffset = key === 'PageUp' ? -1 : 1;
      const targetMonth = date.getMonth() + monthOffset;
      const lastDayOfMonth = new Date(date.getFullYear(), targetMonth + 1, 0).getDate();
      return new Date(
        date.getFullYear(),
        targetMonth,
        Math.min(date.getDate(), lastDayOfMonth)
      );
    }
    default:
      return null;
  }
};
