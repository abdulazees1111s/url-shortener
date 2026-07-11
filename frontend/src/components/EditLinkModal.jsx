import { useState } from "react";
import { api, extractErrorMessage } from "../api/client";

function toDatetimeLocal(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export default function EditLinkModal({ link, onClose, onUpdated }) {
  const [title, setTitle] = useState(link.title || "");
  const [originalUrl, setOriginalUrl] = useState(link.originalUrl);
  const [expiresAt, setExpiresAt] = useState(toDatetimeLocal(link.expiresAt));
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const updated = await api.updateLink(link.id, {
        title: title.trim(),
        originalUrl: originalUrl.trim(),
        expiresAt: expiresAt || null,
      });
      onUpdated(updated);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/70 px-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-ink-700 bg-ink-900 p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-display text-lg font-semibold text-ink-100">Edit link</h2>
        <p className="mt-1 font-mono text-xs text-ink-400">/{link.shortCode}</p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-ink-300">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-md border border-ink-600 bg-ink-800 px-3 py-2 text-sm text-ink-100 focus:border-signal"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-300">Destination URL</label>
            <input
              type="text"
              required
              value={originalUrl}
              onChange={(e) => setOriginalUrl(e.target.value)}
              className="mt-1 w-full rounded-md border border-ink-600 bg-ink-800 px-3 py-2 text-sm text-ink-100 focus:border-signal"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-300">Expiry date</label>
            <input
              type="datetime-local"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className="mt-1 w-full rounded-md border border-ink-600 bg-ink-800 px-3 py-2 text-sm text-ink-100 focus:border-signal"
            />
          </div>

          {error && (
            <p className="rounded-md border border-dead/30 bg-dead/10 px-3 py-2 text-sm text-dead">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md px-4 py-2 text-sm font-medium text-ink-300 hover:text-ink-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-signal px-4 py-2 text-sm font-semibold text-ink-950 hover:bg-signal-soft disabled:opacity-60"
            >
              {submitting ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
