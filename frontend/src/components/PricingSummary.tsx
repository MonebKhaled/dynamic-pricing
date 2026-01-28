import type { PricingResponse } from '../api/types';

interface Props {
  quote: PricingResponse | null;
  loading: boolean;
  error: string | null;
}

export function PricingSummary({ quote, loading, error }: Props) {
  if (loading) {
    return (
      <div className="card">
        <p>Calculating dynamic price…</p>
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

  if (!quote) {
    return (
      <div className="card">
        <p>Select a ticket, date, and time slot to see the suggested price.</p>
      </div>
    );
  }

  const changeSign = quote.total_delta > 0 ? '+' : '';
  const changeClass =
    quote.total_delta > 0 ? 'price-change-up' : quote.total_delta < 0 ? 'price-change-down' : '';

  return (
    <div className="card">
      <h2>Dynamic price suggestion</h2>
      <div className="price-row">
        <div>
          <div className="label">Base price</div>
          <div className="value">{quote.base_price.toFixed(2)}</div>
        </div>
        <div>
          <div className="label">Suggested price</div>
          <div className="value">{quote.suggested_price.toFixed(2)}</div>
        </div>
        <div>
          <div className="label">Change</div>
          <div className={`value ${changeClass}`}>
            {changeSign}
            {quote.total_delta.toFixed(2)} ({changeSign}
            {quote.total_percentage.toFixed(1)}%)
          </div>
        </div>
      </div>

      <h3>Why did the price change?</h3>
      <ul className="adjustment-list">
        {quote.adjustments.length === 0 && <li>No adjustments – base price applies.</li>}
        {quote.adjustments.map((adj, idx) => {
          const sign = adj.delta > 0 ? '+' : '';
          const cls = adj.delta > 0 ? 'price-change-up' : adj.delta < 0 ? 'price-change-down' : '';
          return (
            <li key={idx} className={cls}>
              <strong>{adj.reason}</strong>: {sign}
              {adj.delta.toFixed(2)} ({sign}
              {(adj.percentage * 100).toFixed(1)}%)
            </li>
          );
        })}
      </ul>
    </div>
  );
}

