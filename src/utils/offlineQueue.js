const QUEUE_KEY = 'smart_expense_offline_queue';

export function getOfflineQueue() {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function enqueueOfflineOperation(entity, action, payload) {
  const queue = getOfflineQueue();
  const entry = {
    clientId: `${entity}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    entity,
    action,
    payload,
    clientUpdatedAt: new Date().toISOString(),
  };
  queue.push(entry);
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  window.dispatchEvent(new CustomEvent('offline-queue-changed', { detail: queue.length }));
  return entry;
}

export function clearOfflineQueue() {
  localStorage.removeItem(QUEUE_KEY);
  window.dispatchEvent(new CustomEvent('offline-queue-changed', { detail: 0 }));
}
