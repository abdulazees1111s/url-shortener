import { useEffect, useState } from "react";
import { useParams, Link as RouterLink } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { api } from "../api/client";
import StatCard from "../components/StatCard";

const CHART_COLORS = ["#FFB020", "#34D399", "#60A5FA", "#F472B6", "#A78BFA", "#F87171"];

function Breakdown({ title, rows, labelKey }) {
  const max = Math.max(...rows.map((r) => r.count), 1);
  return (
    <div className="rounded-lg border border-ink-700 bg-ink-900 p-5">
      <h3 className="font-display text-sm font-semibold text-ink-100">{title}</h3>
      {rows.length === 0 ? (
        <p className="mt-3 text-xs text-ink-400">No data yet.</p>
      ) : (
        <div className="mt-4 space-y-2.5">
          {rows.slice(0, 6).map((row, i) => (
            <div key={row[labelKey]} className="flex items-center gap-3 text-xs">
              <span className="w-20 shrink-0 truncate text-ink-300">{row[labelKey]}</span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink-800">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${(row.count / max) * 100}%`,
                    backgroundColor: CHART_COLORS[i % CHART_COLORS.length],
                  }}
                />
              </div>
              <span className="w-6 shrink-0 text-right font-mono text-ink-400">{row.count}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Analytics() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getAnalytics(id)
      .then(setData)
      .catch(() => setError("Couldn't load analytics for this link."));
  }, [id]);

  if (error) {
    return (
      <div className="py-16 text-center">
        <p className="text-sm text-dead">{error}</p>
        <RouterLink to="/" className="mt-3 inline-block text-sm text-signal hover:text-signal-soft">
          Back to dashboard
        </RouterLink>
      </div>
    );
  }

  if (!data) {
    return <p className="py-16 text-center text-sm text-ink-400">Loading analytics…</p>;
  }

  const { link } = data;

  return (
    <div>
      <RouterLink to="/" className="inline-flex items-center gap-1.5 text-sm text-ink-400 hover:text-ink-100">
        <ArrowLeft size={14} />
        Back to dashboard
      </RouterLink>

      <div className="mt-3">
        <h1 className="font-display text-2xl font-semibold text-ink-100">
          {link.title || "Untitled link"}
        </h1>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
          <span className="font-mono text-signal">{link.shortUrl}</span>
          <span className="text-ink-500">→</span>
          <span className="truncate text-ink-400">{link.originalUrl}</span>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Total clicks" value={data.totalClicks} accent />
        <StatCard label="Top referrer" value={data.topReferrers[0]?.referrer ?? "—"} />
        <StatCard label="Top browser" value={data.browsers[0]?.browser ?? "—"} />
        <StatCard label="Top country" value={data.countries[0]?.country ?? "—"} />
      </div>

      <div className="mt-6 rounded-lg border border-ink-700 bg-ink-900 p-5">
        <h3 className="font-display text-sm font-semibold text-ink-100">Clicks over time</h3>
        <div className="mt-4 h-64">
          {data.dailyClicks.length === 0 ? (
            <p className="text-xs text-ink-400">No clicks recorded yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.dailyClicks}>
                <CartesianGrid strokeDasharray="3 3" stroke="#20242E" />
                <XAxis dataKey="date" stroke="#5A6072" fontSize={11} />
                <YAxis stroke="#5A6072" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ background: "#171B23", border: "1px solid #2A2F3B", fontSize: 12 }}
                  labelStyle={{ color: "#C3C8D4" }}
                />
                <Line type="monotone" dataKey="count" stroke="#FFB020" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Breakdown title="Top referrers" rows={data.topReferrers} labelKey="referrer" />
        <Breakdown title="Browsers" rows={data.browsers} labelKey="browser" />
        <Breakdown title="Devices" rows={data.devices} labelKey="device" />
        <Breakdown title="Countries" rows={data.countries} labelKey="country" />
      </div>
    </div>
  );
}
