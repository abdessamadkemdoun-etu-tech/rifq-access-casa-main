import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, XAxis, YAxis } from "recharts";

import { useT } from "@/lib/rifq/i18n";

interface DistrictRow {
  district: string;
  name: string;
  ramp: number;
  elevator: number;
  toilets: number;
}

export default function DistrictChart({ data }: { data: DistrictRow[] }) {
  const { t } = useT();
  return (
    <div className="card h-64 !p-2" dir="ltr" aria-hidden>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -24 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" stroke="var(--text)" tick={{ fill: "var(--text)", fontSize: 14 }} />
          <YAxis
            allowDecimals={false}
            stroke="var(--text)"
            tick={{ fill: "var(--text)", fontSize: 14 }}
          />
          <Legend wrapperStyle={{ color: "var(--text)", fontSize: 14 }} />
          <Bar dataKey="ramp" name={t("cr_ramp")} fill="var(--primary)" isAnimationActive={false} />
          <Bar
            dataKey="elevator"
            name={t("cr_elevator")}
            fill="var(--alert)"
            isAnimationActive={false}
          />
          <Bar
            dataKey="toilets"
            name={t("cr_toilets")}
            fill="var(--text-secondary)"
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
