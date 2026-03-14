"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const MOCK_DATA = [
  { day: "Mon", volume: 2400, count: 12 },
  { day: "Tue", volume: 3200, count: 18 },
  { day: "Wed", volume: 2800, count: 15 },
  { day: "Thu", volume: 4100, count: 22 },
  { day: "Fri", volume: 3680, count: 20 },
  { day: "Sat", volume: 1900, count: 9 },
  { day: "Sun", volume: 2480, count: 14 },
];

const CHART_COLOR = "#3B82F6"; // accent-primary
const GRID_COLOR = "rgba(47, 60, 90, 0.5)"; // border

export function ActivityChart() {
  return (
    <div className="h-[240px] min-h-[200px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={MOCK_DATA}
          margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="volumeGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART_COLOR} stopOpacity={0.35} />
              <stop offset="100%" stopColor={CHART_COLOR} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} vertical={false} />
          <XAxis
            dataKey="day"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#7F8CA8", fontSize: 11 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#7F8CA8", fontSize: 11 }}
            tickFormatter={(v) => `$${(v / 1000).toFixed(1)}k`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#111728",
              border: "1px solid #2F3C5A",
              borderRadius: "10px",
              fontSize: "12px",
            }}
            labelStyle={{ color: "#B6C2D9" }}
            formatter={(value) => [`$${Number(value).toLocaleString()}`, "Volume"]}
            labelFormatter={(label) => label}
          />
          <Area
            type="monotone"
            dataKey="volume"
            stroke={CHART_COLOR}
            strokeWidth={2}
            fill="url(#volumeGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
