export default function StatCard({ label, value, accent = false }) {
  return (
    <div className="rounded-lg border border-ink-700 bg-ink-900 px-5 py-4">
      <p className="font-mono text-xs uppercase tracking-wider text-ink-400">{label}</p>
      <p
        className={`mt-2 font-display text-3xl font-semibold ${
          accent ? "text-signal" : "text-ink-100"
        }`}
      >
        {value}
      </p>
    </div>
  );
}
