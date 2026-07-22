interface ErrorAlertProps {
  message: string | null;
  onDismiss?: () => void;
}

export function ErrorAlert({ message, onDismiss }: ErrorAlertProps) {
  if (!message) {
    return null;
  }

  return (
    <div className="error-alert" role="alert">
      <span>{message}</span>
      {onDismiss ? (
        <button type="button" className="error-alert__dismiss" onClick={onDismiss}>
          Dismiss
        </button>
      ) : null}
    </div>
  );
}
