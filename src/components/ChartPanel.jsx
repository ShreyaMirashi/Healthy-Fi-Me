import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

export default function ChartPanel({ title, data }) {
  // Convert array to Recharts-friendly format
  const chartData = data.map((value, index) => ({ name: index + 1, value }));

  return (
    <div className="bg-white border rounded-lg p-4 shadow">
      <h3 className="font-semibold mb-2">{title}</h3>

      {/* Chart container with fixed height */}
      <div className="h-48 w-full"> {/* Tailwind height: 12rem */}
        {data.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} dot />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center bg-slate-50 rounded">
            <span className="text-sm text-slate-500">No data</span>
          </div>
        )}
      </div>
    </div>
  );
}

