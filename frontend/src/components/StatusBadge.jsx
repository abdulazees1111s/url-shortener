export default function StatusBadge({ link }) {
  let label = "Active";
  let dotClass = "bg-live";
  let textClass = "text-live";

  if (link.isExpired) {
    label = "Expired";
    dotClass = "bg-dead";
    textClass = "text-dead";
  } else if (!link.isActive) {
    label = "Disabled";
    dotClass = "bg-ink-400";
    textClass = "text-ink-300";
  }

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${textClass}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
      {label}
    </span>
  );
}
