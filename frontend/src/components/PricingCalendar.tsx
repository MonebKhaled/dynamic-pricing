import type { PricingResponse } from '../api/types';

interface Props {
  items: PricingResponse[];
  loading: boolean;
  error: string | null;
}

export function PricingCalendar({ items, loading, error }: Props) {
  if (loading) {
    return (
      <div className="card">
        <p>Loading calendar…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card card-error">
        <p>{error}</p>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="card">
        <p>Select a PLU, date and time slot, then run a date range to see price evolution.</p>
      </div>
    );
  }

  return (
    <div className="card">
      <h2>Price evolution (single time slot)</h2>
      <table className="calendar-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Weekday</th>
            <th>Base price</th>
            <th>Suggested price</th>
            <th>Change</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const d = new Date(item.date);
            const weekday = d.toLocaleDateString(undefined, { weekday: 'short' });
            const delta = item.suggested_price - item.base_price;
            const sign = delta > 0 ? '+' : '';
            const cls = delta > 0 ? 'price-change-up' : delta < 0 ? 'price-change-down' : '';
            return (
              <tr key={item.date}>
                <td>{item.date}</td>
                <td>{weekday}</td>
                <td>{item.base_price.toFixed(2)}</td>
                <td>{item.suggested_price.toFixed(2)}</td>
                <td className={cls}>
                  {sign}
                  {delta.toFixed(2)} ({sign}
                  {item.total_percentage.toFixed(1)}%)
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="hint">
        Use this view with the charts to review how pricing and revenue change over the selected period.
      </p>
    </div>
  );
}

