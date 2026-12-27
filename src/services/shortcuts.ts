import * as QuickActions from 'expo-quick-actions';

export type Shortcut = 'log' | 'idea';

/** The two entries shown on a long press of the app icon. */
export function registerShortcuts() {
  QuickActions.setItems([
    { id: 'log', title: 'Log a post' },
    { id: 'idea', title: 'Get an idea' },
  ]).catch((error) => console.warn('Icon shortcuts not set', error));
}

// The shortcut that started the app is handled once, not again when a screen remounts.
let launchHandled = false;

export function onShortcut(handle: (shortcut: Shortcut) => void): () => void {
  if (!launchHandled && QuickActions.initial) handle(QuickActions.initial.id as Shortcut);
  launchHandled = true;
  const sub = QuickActions.addListener((action) => handle(action.id as Shortcut));
  return () => sub.remove();
}
