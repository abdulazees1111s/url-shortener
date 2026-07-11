import { useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Copy,
  Check,
  Pencil,
  Power,
  Trash2,
  BarChart3,
} from "lucide-react";
import StatusBadge from "./StatusBadge";

function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function LinksTable({ links, onToggle, onDelete, onEdit }) {
  const [copiedId, setCopiedId] = useState(null);

  async function handleCopy(link) {
    try {
      await navigator.clipboard.writeText(link.shortUrl);
      setCopiedId(link.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // clipboard API can be unavailable (e.g. non-HTTPS); fail silently
    }
  }

  if (links.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-ink-700 bg-ink-900/50 py-16 text-center">
        <p className="font-display text-ink-200">No links yet</p>
        <p className="mt-1 text-sm text-ink-400">
          Create your first campaign link to start tracking clicks.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-ink-700">
      <table className="w-full min-w-[860px] text-left text-sm">
        <thead>
          <tr className="border-b border-ink-700 bg-ink-900 text-xs uppercase tracking-wider text-ink-400">
            <th className="px-4 py-3 font-medium">Title</th>
            <th className="px-4 py-3 font-medium">Short URL</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium text-right">Clicks</th>
            <th className="px-4 py-3 font-medium">Created</th>
            <th className="px-4 py-3 font-medium text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {links.map((link) => (
            <tr key={link.id} className="border-b border-ink-800 last:border-0 hover:bg-ink-900/60">
              <td className="max-w-[220px] px-4 py-3">
                <p className="truncate font-medium text-ink-100">{link.title || "Untitled"}</p>
                <p className="truncate text-xs text-ink-400">{link.originalUrl}</p>
              </td>
              <td className="px-4 py-3">
                <button
                  onClick={() => handleCopy(link)}
                  className="inline-flex items-center gap-1.5 font-mono text-signal hover:text-signal-soft"
                  title="Copy short URL"
                >
                  {link.shortCode}
                  {copiedId === link.id ? (
                    <Check size={13} className="text-live" />
                  ) : (
                    <Copy size={13} />
                  )}
                </button>
              </td>
              <td className="px-4 py-3">
                <StatusBadge link={link} />
              </td>
              <td className="px-4 py-3 text-right font-mono text-ink-200">{link.clicks}</td>
              <td className="px-4 py-3 text-ink-300">{formatDate(link.createdAt)}</td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-1">
                  <RouterLink
                    to={`/links/${link.id}`}
                    className="rounded p-1.5 text-ink-300 hover:bg-ink-800 hover:text-signal"
                    title="View analytics"
                  >
                    <BarChart3 size={15} />
                  </RouterLink>
                  <button
                    onClick={() => onEdit(link)}
                    className="rounded p-1.5 text-ink-300 hover:bg-ink-800 hover:text-ink-100"
                    title="Edit"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => onToggle(link)}
                    className="rounded p-1.5 text-ink-300 hover:bg-ink-800 hover:text-ink-100"
                    title={link.isActive ? "Disable" : "Enable"}
                  >
                    <Power size={15} />
                  </button>
                  <button
                    onClick={() => onDelete(link)}
                    className="rounded p-1.5 text-ink-300 hover:bg-dead/10 hover:text-dead"
                    title="Delete"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
