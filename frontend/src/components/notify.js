// Gild + Grove notifications — styled replacements for window.alert / window.confirm.
//
//   notify("Added to cart!")                 -> toast, type guessed from the text
//   notify("Payment failed", "error")         -> explicit type: success | error | info
//   if (!(await confirmDialog("Delete this review?"))) return;
//
// Toasts are also kept in sessionStorage for a few seconds, so a message shown
// right before a page reload/redirect still appears on the next page.

const STORE_KEY = "gg-toasts";
const DURATION = 4000;

const listeners = new Set();
let toasts = [];
let confirmState = null;
const confirmListeners = new Set();

const emit = () => listeners.forEach((fn) => fn([...toasts]));
const emitConfirm = () => confirmListeners.forEach((fn) => fn(confirmState));

const save = () => {
  try {
    sessionStorage.setItem(STORE_KEY, JSON.stringify(toasts));
  } catch {
    /* ignore */
  }
};

const guessType = (text) => {
  const t = String(text).toLowerCase();
  if (/(fail|error|invalid|unable|could not|couldn't|cannot|can't|wrong|denied|not allowed|expired|incorrect|too many|unavailable|out of stock)/.test(t)) return "error";
  if (/(success|added|updated|saved|submitted|sent|removed|deleted|cancelled|canceled|thank|complete|confirmed|verified|copied|welcome|paid|placed)/.test(t)) return "success";
  return "info";
};

export function notify(message, type) {
  const text = message == null ? "" : String(message);
  const toast = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    text,
    type: type || guessType(text),
    until: Date.now() + DURATION,
  };
  toasts = [...toasts, toast].slice(-4);
  save();
  emit();
}

export function dismissToast(id) {
  toasts = toasts.filter((t) => t.id !== id);
  save();
  emit();
}

export function subscribeToasts(fn) {
  listeners.add(fn);
  // Pick up toasts left by the previous page (reload / redirect)
  try {
    const stored = JSON.parse(sessionStorage.getItem(STORE_KEY) || "[]");
    const live = stored.filter((t) => t.until > Date.now());
    const known = new Set(toasts.map((t) => t.id));
    toasts = [...toasts, ...live.filter((t) => !known.has(t.id))];
    save();
  } catch {
    /* ignore */
  }
  fn([...toasts]);
  return () => listeners.delete(fn);
}

// Promise-based confirm dialog: resolves true (confirm) or false (cancel)
export function confirmDialog(message, { confirmLabel = "Confirm", cancelLabel = "Cancel", danger = false } = {}) {
  return new Promise((resolve) => {
    confirmState = {
      message,
      confirmLabel,
      cancelLabel,
      danger,
      resolve: (value) => {
        confirmState = null;
        emitConfirm();
        resolve(value);
      },
    };
    emitConfirm();
  });
}

export function subscribeConfirm(fn) {
  confirmListeners.add(fn);
  fn(confirmState);
  return () => confirmListeners.delete(fn);
}
