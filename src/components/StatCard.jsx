import { Brain, Briefcase, CalendarClock, CheckCircle2 } from "lucide-react";

const iconComponents = {
  Brain,
  Briefcase,
  CalendarClock,
  CheckCircle2,
};

const colorMap = {
  indigo: "bg-indigo-50 text-indigo-600",
  violet: "bg-violet-50 text-violet-600",
  amber: "bg-amber-50 text-amber-600",
  emerald: "bg-emerald-50 text-emerald-600",
  rose: "bg-rose-50 text-rose-600",
  sky: "bg-sky-50 text-sky-600",
};

export default function StatCard({
  title,
  value,
  description,
  icon,
  color = "indigo",
}) {
  const Icon = iconComponents[icon];
  const colorClass = colorMap[color] || colorMap.indigo;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <h3 className="mt-2 text-3xl font-bold text-gray-900">{value}</h3>
        </div>

        {Icon && (
          <div className={`rounded-lg p-2.5 ${colorClass}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>

      {description && (
        <p className="mt-3 text-sm text-gray-500">{description}</p>
      )}
    </div>
  );
}
