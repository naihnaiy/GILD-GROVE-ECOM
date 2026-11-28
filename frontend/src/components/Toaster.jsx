import React, { useEffect, useRef, useState } from "react";
import { FiCheck, FiAlertCircle, FiInfo, FiX } from "react-icons/fi";
import { subscribeToasts, dismissToast, subscribeConfirm } from "./notify";
import "./toaster.css";

const ICONS = { success: FiCheck, error: FiAlertCircle, info: FiInfo };
const TITLES = { success: "Done", error: "Something went wrong", info: "Please note" };

function Toast({ toast }) {
  const Icon = ICONS[toast.type] || FiInfo;

  useEffect(() => {
    const ms = Math.max(toast.until - Date.now(), 1200);
    const t = setTimeout(() => dismissToast(toast.id), ms);
    return () => clearTimeout(t);
  }, [toast.id, toast.until]);

  return (
    <div className={`gg-toast gg-toast--${toast.type}`} role={toast.type === "error" ? "alert" : "status"}>
      <span className="gg-toast-icon" aria-hidden="true"><Icon /></span>
      <div className="gg-toast-body">
        <p className="gg-toast-title">{TITLES[toast.type]}</p>
        <p className="gg-toast-text">{toast.text}</p>
      </div>
      <button type="button" className="gg-toast-close" onClick={() => dismissToast(toast.id)} aria-label="Dismiss">
        <FiX />
      </button>
      <span
        className="gg-toast-bar"
        style={{ animationDuration: `${Math.max(toast.until - Date.now(), 1200)}ms` }}
        aria-hidden="true"
      />
    </div>
  );
}

function ConfirmDialog({ state }) {
  const confirmRef = useRef(null);

  useEffect(() => {
    if (!state) return;
    confirmRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && state.resolve(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state]);

  if (!state) return null;
  return (
    <div className="gg-confirm" role="dialog" aria-modal="true" onMouseDown={(e) => e.target === e.currentTarget && state.resolve(false)}>
      <div className="gg-confirm-box">
        <p className="gg-confirm-eyebrow">Gild + Grove</p>
        <p className="gg-confirm-text">{state.message}</p>
        <div className="gg-confirm-actions">
          <button type="button" className="gg-confirm-cancel" onClick={() => state.resolve(false)}>
            {state.cancelLabel}
          </button>
          <button
            type="button"
            ref={confirmRef}
            className={`gg-confirm-ok ${state.danger ? "is-danger" : ""}`}
            onClick={() => state.resolve(true)}
          >
            {state.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Toaster() {
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState(null);

  useEffect(() => subscribeToasts(setToasts), []);
  useEffect(() => subscribeConfirm(setConfirmState), []);

  return (
    <>
      <div className="gg-toaster" aria-live="polite">
        {toasts.map((t) => <Toast key={t.id} toast={t} />)}
      </div>
      <ConfirmDialog state={confirmState} />
    </>
  );
}
