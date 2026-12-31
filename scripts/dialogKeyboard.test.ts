import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleDialogKeydown } from '../src/components/common/dialogKeyboard';

function createKeyEvent(key: string, shiftKey = false) {
  let prevented = false;
  return {
    event: {
      key,
      shiftKey,
      preventDefault: () => {
        prevented = true;
      },
    },
    wasPrevented: () => prevented,
  };
}

function createFocusableElement(focus: () => void): HTMLElement {
  return { focus } as unknown as HTMLElement;
}

test('Escape dismisses without invoking a confirmation action', () => {
  const cancel = createKeyEvent('Escape');
  let dismissed = false;
  let confirmed = false;

  handleDialogKeydown(cancel.event, {
    onEscape: () => {
      dismissed = true;
    },
    focusableElements: [],
    activeElement: null,
  });

  assert.equal(dismissed, true);
  assert.equal(confirmed, false);
  assert.equal(cancel.wasPrevented(), true);
});

test('Tab wraps focus in both directions and returns outside focus to the dialog', () => {
  const focused: string[] = [];
  const cancel = createFocusableElement(() => focused.push('cancel'));
  const confirm = createFocusableElement(() => focused.push('confirm'));
  const elements = [cancel, confirm];
  const forward = createKeyEvent('Tab');
  const backward = createKeyEvent('Tab', true);
  const fromOutside = createKeyEvent('Tab');

  handleDialogKeydown(forward.event, {
    onEscape: () => {},
    focusableElements: elements,
    activeElement: confirm as unknown as Element,
  });
  handleDialogKeydown(backward.event, {
    onEscape: () => {},
    focusableElements: elements,
    activeElement: cancel as unknown as Element,
  });
  handleDialogKeydown(fromOutside.event, {
    onEscape: () => {},
    focusableElements: elements,
    activeElement: null,
  });

  assert.deepEqual(focused, ['cancel', 'confirm', 'cancel']);
  assert.equal(forward.wasPrevented(), true);
  assert.equal(backward.wasPrevented(), true);
  assert.equal(fromOutside.wasPrevented(), true);
});

test('unhandled keys do not dismiss or change focus', () => {
  const enter = createKeyEvent('Enter');
  let dismissed = false;

  handleDialogKeydown(enter.event, {
    onEscape: () => {
      dismissed = true;
    },
    focusableElements: [createFocusableElement(() => assert.fail('Unexpected focus change'))],
    activeElement: null,
  });

  assert.equal(dismissed, false);
  assert.equal(enter.wasPrevented(), false);
});
