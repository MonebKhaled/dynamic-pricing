import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
  CartesianGrid,
} from 'recharts';
import type { PricingResponse } from '../api/types';

interface Props {
  items: PricingResponse[];
  ticketsPerDay: number;
}

export function PricingCharts({ items, ticketsPerDay }: Props) {
  if (!items.length) {
    return null;
  }

  const chartData = items.map((item) => ({
    date: item.date.slice(5), // show MM-DD
    staticPrice: item.base_price,
    dynamicPrice: item.suggested_price,
    staticRevenue: item.base_price * ticketsPerDay,
    dynamicRevenue: item.suggested_price * ticketsPerDay,
  }));

  const totalStaticRevenue = chartData.reduce((sum, d) => sum + d.staticRevenue, 0);
  const totalDynamicRevenue = chartData.reduce((sum, d) => sum + d.dynamicRevenue, 0);
  const revenueDiff = totalDynamicRevenue - totalStaticRevenue;
  const revenuePct =
    totalStaticRevenue > 0 ? (revenueDiff / totalStaticRevenue) * 100 : 0;

  const diffSign = revenueDiff > 0 ? '+' : '';
  const diffClass =
    revenueDiff > 0 ? 'price-change-up' : revenueDiff < 0 ? 'price-change-down' : '';

  return (
    <div className="charts-layout">
      <div className="card">
        <h2>Static vs dynamic price over time</h2>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="staticPrice"
                name="Static price"
                stroke="#9ca3af"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="dynamicPrice"
                name="Dynamic price"
                stroke="#4f46e5"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h2>Revenue impact (per day)</h2>
        <div className="chart-and-summary">
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="staticRevenue"
                  name="Static revenue"
                  stroke="#9ca3af"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="dynamicRevenue"
                  name="Dynamic revenue"
                  stroke="#16a34a"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="revenue-card">
            <h3>Revenue summary</h3>
            <p className="revenue-row">
              <span>Static revenue</span>
              <span>{totalStaticRevenue.toFixed(2)}</span>
            </p>
            <p className="revenue-row">
              <span>Dynamic revenue</span>
              <span>{totalDynamicRevenue.toFixed(2)}</span>
            </p>
            <p className={`revenue-row ${diffClass}`}>
              <span>Difference</span>
              <span>
                {diffSign}
                {revenueDiff.toFixed(2)} ({diffSign}
                {revenuePct.toFixed(1)}%)
              </span>
            </p>
            <p className="revenue-note">
              Based on {ticketsPerDay} ticket(s) per day over {items.length} day(s) for the
              selected PLU and time slot.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

