import { useState } from "react";
import { api, extractErrorMessage } from "../api/client";

export default function CreateLinkModal({ onClose, onCreated }) {
  const [title, setTitle] = useState("");
  const [originalUrl, setOriginalUrl] = useState("");
  const [customAlias, setCustomAlias] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const link = await api.createLink({
        title: title.trim() || undefined,
        originalUrl: originalUrl.trim(),
        customAlias: customAlias.trim() || undefined,
        expiresAt: expiresAt || undefined,
      });
      onCreated(link);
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
      aria-labelledby="create-link-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-ink-700 bg-ink-900 p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="create-link-title" className="font-display text-lg font-semibold text-ink-100">
          New campaign link
        </h2>
        <p className="mt-1 text-sm text-ink-400">
          Shorten a URL and start tracking its clicks.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="title" className="block text-xs font-medium text-ink-300">
              Title
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Summer sale — Instagram"
              className="mt-1 w-full rounded-md border border-ink-600 bg-ink-800 px-3 py-2 text-sm text-ink-100 placeholder:text-ink-400 focus:border-signal"
            />
          </div>

          <div>
            <label htmlFor="originalUrl" className="block text-xs font-medium text-ink-300">
              Destination URL <span className="text-signal">*</span>
            </label>
            <input
              id="originalUrl"
              type="text"
              required
              value={originalUrl}
              onChange={(e) => setOriginalUrl(e.target.value)}
              placeholder="https://example.com/landing-page"
              className="mt-1 w-full rounded-md border border-ink-600 bg-ink-800 px-3 py-2 text-sm text-ink-100 placeholder:text-ink-400 focus:border-signal"
            />
          </div>

          <div>
            <label htmlFor="customAlias" className="block text-xs font-medium text-ink-300">
              Custom alias <span className="text-ink-400">(optional)</span>
            </label>
            <input
              id="customAlias"
              type="text"
              value={customAlias}
              onChange={(e) => setCustomAlias(e.target.value)}
              placeholder="summer-sale"
              className="mt-1 w-full rounded-md border border-ink-600 bg-ink-800 px-3 py-2 font-mono text-sm text-ink-100 placeholder:text-ink-400 focus:border-signal"
            />
          </div>

          <div>
            <label htmlFor="expiresAt" className="block text-xs font-medium text-ink-300">
              Expiry date <span className="text-ink-400">(optional)</span>
            </label>
            <input
              id="expiresAt"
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
              {submitting ? "Creating…" : "Create link"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
