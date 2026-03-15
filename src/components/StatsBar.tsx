import GlassCard from "./GlassCard";

const stats = [
  {
    label: "Total Proposals",
    value: "0",
    sub: "Start generating",
    accent: true,
  },
  {
    label: "URLs Processed",
    value: "0",
    sub: "No data yet",
    accent: false,
  },
  {
    label: "Recent Activity",
    value: "-",
    sub: "No proposals yet",
    accent: false,
  },
];

export default function StatsBar() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {stats.map((stat) => (
        <GlassCard
          key={stat.label}
          className={
            stat.accent
              ? "!bg-green-900/90 !border-green-800/50 text-white"
              : ""
          }
        >
          <div className="flex items-center justify-between">
            <p
              className={`text-sm font-semibold ${
                stat.accent ? "text-green-200" : "text-gray-500"
              }`}
            >
              {stat.label}
            </p>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={stat.accent ? "text-green-400" : "text-gray-400"}
            >
              <line x1="7" y1="17" x2="17" y2="7" />
              <polyline points="7 7 17 7 17 17" />
            </svg>
          </div>
          <p
            className={`mt-2 text-3xl font-bold ${
              stat.accent ? "text-white" : "text-gray-900"
            }`}
          >
            {stat.value}
          </p>
          <p
            className={`mt-1 text-xs ${
              stat.accent ? "text-green-300/70" : "text-gray-400"
            }`}
          >
            {stat.sub}
          </p>
        </GlassCard>
      ))}
    </div>
  );
}
