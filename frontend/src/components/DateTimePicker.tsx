import type { TimeSlot } from '../api/types';

interface Props {
  date: string;
  timeSlot: TimeSlot;
  onDateChange: (date: string) => void;
  onTimeSlotChange: (slot: TimeSlot) => void;
  onPresetSelect?: (preset: 'DECEMBER' | 'JULY') => void;
}

const SLOT_LABELS: { slot: TimeSlot; label: string }[] = [
  { slot: 'MORNING', label: 'Morning' },
  { slot: 'AFTERNOON', label: 'Afternoon' },
  { slot: 'EVENING', label: 'Evening' },
];

export function DateTimePicker({
  date,
  timeSlot,
  onDateChange,
  onTimeSlotChange,
  onPresetSelect,
}: Props) {
  return (
    <div className="card">
      <div className="date-time-row">
        <label className="field-label">
          Date
          <input
            type="date"
            className="field-input"
            value={date}
            onChange={(e) => onDateChange(e.target.value)}
          />
        </label>
        {onPresetSelect && (
          <div className="preset-buttons">
            <span className="field-label">Quick presets</span>
            <div className="button-group">
              <button type="button" onClick={() => onPresetSelect('DECEMBER')}>
                End of December (Afternoon)
              </button>
              <button type="button" onClick={() => onPresetSelect('JULY')}>
                Mid-July (Afternoon)
              </button>
            </div>
          </div>
        )}
      </div>
      <div className="time-slot-row">
        <span className="field-label">Time slot</span>
        <div className="button-group">
          {SLOT_LABELS.map(({ slot, label }) => (
            <button
              key={slot}
              type="button"
              className={timeSlot === slot ? 'button-primary' : 'button-secondary'}
              onClick={() => onTimeSlotChange(slot)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

