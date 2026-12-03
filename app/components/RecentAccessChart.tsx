"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

// Define the interfaces for the accepted data

export interface AccessData{
  occurred_at: Date;
  accepted_access: number;
  rejected_access: number;
}

interface KpiChartProps {
  data: AccessData[];
}

function formatAccessDate(value: unknown): string {
  const date = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(date.getTime())) return String(value ?? "");

  return new Intl.DateTimeFormat("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

// Display the dynamic chart with the provided data.
export default function RecentAccessChart({ data }: KpiChartProps) {
  return (
    <div className="rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground">
          Actividad Reciente (Últimos 7 días)
        </h3>
      </div>

      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 16, left: -12, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e2e8f0"
            />
            <XAxis
              dataKey="occurred_at"
              angle={-35}
              textAnchor="end"
              height={70}
              interval={0}
              tickFormatter={formatAccessDate}
              tick={{ fontSize: 12, fill: "var(--color-muted)" }}
              axisLine={false}
              tickLine={false}              
            />
            <YAxis
              tick={{ fontSize: 12, fill: "#64748b" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: "rgba(148, 163, 184, 0.12)" }}
              labelFormatter={formatAccessDate}
              contentStyle={{
                borderRadius: "0.75rem",
                border: "1px solid #e2e8f0",
                fontSize: "0.875rem",
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: "0.875rem", paddingTop: "12px" }}
            />
            <Bar
              dataKey="accepted_access"
              name="Acceso concedido"
              fill="var(--color-chart-green)"
              radius={[6, 6, 0, 0]}
            />
            <Bar
              dataKey="rejected_access"
              name="Acceso denegado"
              fill="var(--color-ecu-red)"
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
