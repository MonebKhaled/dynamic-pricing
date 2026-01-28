import type { Ticket } from '../api/types';

interface Props {
  tickets: Ticket[];
  selectedPlu: string | null;
  onChange: (plu: string) => void;
}

export function PluSelector({ tickets, selectedPlu, onChange }: Props) {
  return (
    <div className="card">
      <label className="field-label">
        Ticket (PLU)
        <select
          className="field-input"
          value={selectedPlu ?? ''}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="" disabled>
            Select a ticket
          </option>
          {tickets.map((t) => (
            <option key={t.plu} value={t.plu}>
              {t.name} ({t.plu}) – {t.base_price.toFixed(2)}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

