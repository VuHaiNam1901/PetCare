import { useEffect, useId, useRef, useState } from 'react';
import { CircleAlert, CircleCheck, PawPrint, RefreshCw, X } from 'lucide-react';

export function SuccessCountdownDialog({ title = 'Thành công!', message, detail, seconds = 3, onClose }) {
  const dialogRef = useRef(null);
  const okButtonRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const closedRef = useRef(false);
  const titleId = useId();
  const descId = useId();
  const [remaining, setRemaining] = useState(seconds);

  const dismiss = () => {
    if (closedRef.current) return;
    closedRef.current = true;
    if (dialogRef.current?.open) dialogRef.current.close();
    onCloseRef.current?.();
  };

  useEffect(() => {
    const node = dialogRef.current;
    const opener = document.activeElement;
    closedRef.current = false;
    if (node && !node.open) node.showModal();
    okButtonRef.current?.focus();
    return () => {
      if (node?.open) node.close();
      if (opener?.isConnected) opener.focus();
    };
  }, []);

  useEffect(() => {
    setRemaining(seconds);
    const interval = window.setInterval(() => {
      setRemaining(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [seconds]);

  useEffect(() => {
    if (remaining <= 0) dismiss();
  }, [remaining]);

  return (
    <dialog
      ref={dialogRef}
      className="success-countdown-dialog"
      aria-labelledby={titleId}
      aria-describedby={descId}
      onCancel={event => {
        event.preventDefault();
        dismiss();
      }}
      onClick={event => {
        if (event.target === dialogRef.current) dismiss();
      }}
    >
      <button
        type="button"
        className="success-countdown-close"
        aria-label="Đóng thông báo"
        onClick={dismiss}
      >
        <X size={18} aria-hidden="true" />
      </button>
      <div className="success-countdown-body">
        <span className="success-countdown-icon" aria-hidden="true">
          <CircleCheck size={36} strokeWidth={2} />
        </span>
        <h2 id={titleId}>{title}</h2>
        <p id={descId}>{message}</p>
        {detail && <p className="success-countdown-detail">{detail}</p>}
        <button
          ref={okButtonRef}
          type="button"
          className="button button-primary success-countdown-ok"
          onClick={dismiss}
        >
          OK ({remaining}s)
        </button>
      </div>
    </dialog>
  );
}

export function FeatureNotice({ message, type = 'info', onClose }) {
  const [retained, setRetained] = useState(null);
  useEffect(() => {
    if (message) { setRetained({ message, type }); return; }
    const delay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180;
    const timer = window.setTimeout(() => setRetained(null), delay);
    return () => window.clearTimeout(timer);
  }, [message, type]);

  const notice = message ? { message, type } : retained;
  if (!notice) return null;
  const leaving = !message;
  return <div className={`feature-notice${notice.type === 'success' ? ' feature-notice--success' : ''}${leaving ? ' is-leaving' : ''}`}
    key={notice.message} role="status" aria-atomic="true" aria-hidden={leaving || undefined}>
    {notice.type === 'success' && <CircleCheck className="feature-notice-icon" size={21} aria-hidden="true" />}
    <p>{notice.message}</p>
    <button className="icon-button" type="button" aria-label="Đóng thông báo" disabled={leaving} onClick={onClose}><X size={18} aria-hidden="true" /></button>
  </div>;
}

export function ErrorNotice({ title, message, onRetry }) {
  return (
    <div className="error-notice" role="alert">
      <CircleAlert size={25} aria-hidden="true" />
      <div><h3>{title}</h3><p>{message}</p></div>
      <button className="button button-outline button-small" type="button" onClick={onRetry}><RefreshCw size={15} aria-hidden="true" /> Thử lại</button>
    </div>
  );
}

export function EmptyState({ title, message, onReset }) {
  return (
    <div className="empty-state" role="status">
      <PawPrint size={40} strokeWidth={1.3} aria-hidden="true" />
      <h3>{title}</h3><p>{message}</p>
      {onReset && <button className="button button-outline button-small" type="button" onClick={onReset}>Xóa bộ lọc</button>}
    </div>
  );
}
