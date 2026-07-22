import { useNotification } from './NotificationContext';

export function ToastStack() {
  const { notifications, dismiss } = useNotification();

  if (notifications.length === 0) {
    return null;
  }

  return (
    <div className="toast-stack" aria-live="polite" aria-relevant="additions">
      {notifications.map((toast) => (
        <div key={toast.id} className={`toast toast--${toast.tone}`} role="status">
          <span>{toast.message}</span>
          <button type="button" className="toast__dismiss" onClick={() => dismiss(toast.id)}>
            Close
          </button>
        </div>
      ))}
    </div>
  );
}
