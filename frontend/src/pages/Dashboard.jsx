import { useEffect, useState, useCallback } from "react";
import { Plus, Search } from "lucide-react";
import { api } from "../api/client";
import StatCard from "../components/StatCard";
import LinksTable from "../components/LinksTable";
import CreateLinkModal from "../components/CreateLinkModal";
import EditLinkModal from "../components/EditLinkModal";

const STATUS_TABS = [
  { value: "", label: "All" },
  { value: "active", label: "Active" },
  { value: "disabled", label: "Disabled" },
  { value: "expired", label: "Expired" },
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [links, setLinks] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editingLink, setEditingLink] = useState(null);

  const loadLinks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.listLinks({ search: search || undefined, status: status || undefined, page, limit: 10 });
      setLinks(res.data);
      setPagination(res.pagination);
    } finally {
      setLoading(false);
    }
  }, [search, status, page]);

  const loadStats = useCallback(async () => {
    const res = await api.getStats();
    setStats(res);
  }, []);

  useEffect(() => {
    loadLinks();
  }, [loadLinks]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  async function handleToggle(link) {
    await api.toggleLink(link.id);
    loadLinks();
    loadStats();
  }

  async function handleDelete(link) {
    if (!window.confirm(`Delete "${link.title || link.shortCode}"? This can't be undone from the dashboard.`)) {
      return;
    }
    await api.deleteLink(link.id);
    loadLinks();
    loadStats();
  }

  function handleCreated() {
    setShowCreate(false);
    setPage(1);
    loadLinks();
    loadStats();
  }

  function handleUpdated() {
    setEditingLink(null);
    loadLinks();
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink-100">Dashboard</h1>
          <p className="mt-1 text-sm text-ink-400">
            Track every campaign link from one place.
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-1.5 rounded-md bg-signal px-4 py-2 text-sm font-semibold text-ink-950 hover:bg-signal-soft"
        >
          <Plus size={16} />
          New link
        </button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Total links" value={stats?.totalLinks ?? "—"} />
        <StatCard label="Total clicks" value={stats?.totalClicks ?? "—"} accent />
        <StatCard label="Active links" value={stats?.activeLinks ?? "—"} />
        <StatCard label="Expired links" value={stats?.expiredLinks ?? "—"} />
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by title or URL"
            className="w-full rounded-md border border-ink-600 bg-ink-900 py-2 pl-9 pr-3 text-sm text-ink-100 placeholder:text-ink-400 focus:border-signal"
          />
        </div>

        <div className="flex gap-1 rounded-md border border-ink-700 bg-ink-900 p-1">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => {
                setStatus(tab.value);
                setPage(1);
              }}
              className={`rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                status === tab.value
                  ? "bg-signal text-ink-950"
                  : "text-ink-300 hover:text-ink-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        {loading ? (
          <p className="py-16 text-center text-sm text-ink-400">Loading links…</p>
        ) : (
          <LinksTable
            links={links}
            onToggle={handleToggle}
            onDelete={handleDelete}
            onEdit={setEditingLink}
          />
        )}
      </div>

      {pagination.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3 text-sm text-ink-300">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded px-2 py-1 hover:bg-ink-800 disabled:opacity-30"
          >
            Previous
          </button>
          <span className="font-mono text-xs text-ink-400">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="rounded px-2 py-1 hover:bg-ink-800 disabled:opacity-30"
          >
            Next
          </button>
        </div>
      )}

      {showCreate && (
        <CreateLinkModal onClose={() => setShowCreate(false)} onCreated={handleCreated} />
      )}
      {editingLink && (
        <EditLinkModal
          link={editingLink}
          onClose={() => setEditingLink(null)}
          onUpdated={handleUpdated}
        />
      )}
    </div>
  );
}
