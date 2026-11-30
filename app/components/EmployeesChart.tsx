"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Text,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

// Define the interfaces for the accepted data

export interface EmployeesData{
  area_name: string;
  active_employees: number;
  active_doors: number;
  accepted_access: number;
  rejected_access: number;
}

interface KpiChartProps {
  data: EmployeesData[];
}

interface CustomTickProps {
  x?: number;
  y?: number;
  payload?: { value: string };
}

function WrappedXAxisTick({
  x = 0, y = 0, payload
}: CustomTickProps) {
  return (
    <Text
      x={x}
      y={y}
      dy={10}
      width={80}
      textAnchor="middle"
      verticalAnchor="start"
      fill="#64748b"
      fontSize={12}
    >
      {payload?.value ?? ""}
    </Text>
  );
}

// Display the dynamic chart with the provided data.
export default function EmployeesChart({ data }: KpiChartProps) {
  return (
    <div className="rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground">
          Actividad de Empleados y Accesos (por Área)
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
              dataKey="area_name"
              height={50}
              interval={0}
              tick={<WrappedXAxisTick />}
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
            <Bar
              dataKey="active_employees"
              name="Empleados Activos"
              fill="var(--color-chart-black)"
              radius={[6, 6, 0, 0]}
            />
            <Bar
              dataKey="active_doors"
              name="Puertas Activas"
              fill="var(--color-ecu-gray)"
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
