// "Are you sure?" window
import { useEffect, useRef } from 'react';

export default function ConfirmDialog({ title, text, button, action, onClose }) {
  const dialog = useRef(null);
  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);
  function confirm() {
    action();
    dialog.current.close();
  }
  return (
    <dialog
      ref={dialog}
      id="confirmDialog"
      className="small"
      aria-labelledby="confirmTitle"
      onClose={onClose}
    >
      <h2 id="confirmTitle">{title}</h2>
      <p>{text}</p>
      <div className="dialog-buttons">
        <button type="button" className="btn-light" onClick={() => dialog.current.close()}>
          Cancel
        </button>
        <button type="button" className="btn" onClick={confirm}>
          {button}
        </button>
      </div>
    </dialog>
  );
}
