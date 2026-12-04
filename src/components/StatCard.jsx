import { Brain, Briefcase, CalendarClock, CheckCircle2 } from "lucide-react";

const iconComponents = {
  Brain,
  Briefcase,
  CalendarClock,
  CheckCircle2,
};

export default function StatCard({ title, value, description, icon, code }) {
  const Icon = iconComponents[icon];

  return (
    <div className="rounded-xl border border-[#DDD9D0] bg-white p-5 transition hover:border-[#141413]/40">
      <div className="flex items-start justify-between">
        <div>
          {code && (
            <p className="font-mono text-[10px] font-semibold tracking-widest text-[#8E8C84]">
              {code}
            </p>
          )}
          <p className="mt-1 text-xs font-medium text-[#63625C]">{title}</p>
          <h3 className="mt-1.5 font-mono text-3xl font-bold text-[#141413]">
            {value}
          </h3>
        </div>

        {Icon && (
          <div className="rounded-md border border-[#E0DDD4] bg-[#F4F2ED] p-2 text-[#E04F26]">
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>

      {description && (
        <p className="mt-3 text-xs text-[#63625C]">{description}</p>
      )}
    </div>
  );
}
