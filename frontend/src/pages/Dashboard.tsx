import { useEffect, useState } from 'react';
import { fetchCalendar, fetchQuote, fetchTickets } from '../api/client';
import type { PricingResponse, Ticket, TimeSlot } from '../api/types';
import { PluSelector } from '../components/PluSelector';
import { DateTimePicker } from '../components/DateTimePicker';
import { PricingSummary } from '../components/PricingSummary';
import { PricingCalendar } from '../components/PricingCalendar';
import { PricingCharts } from '../components/PricingCharts';

const TODAY = new Date().toISOString().slice(0, 10);

function endOfDecemberThisYear(): string {
  const year = new Date().getFullYear();
  return new Date(year, 11, 28).toISOString().slice(0, 10);
}

function midJulyThisYear(): string {
  const year = new Date().getFullYear();
  return new Date(year, 6, 15).toISOString().slice(0, 10);
}

export function Dashboard() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [ticketsError, setTicketsError] = useState<string | null>(null);
  const [loadingTickets, setLoadingTickets] = useState(false);

  const [selectedPlu, setSelectedPlu] = useState<string | null>(null);
  const [date, setDate] = useState<string>(TODAY);
  const [timeSlot, setTimeSlot] = useState<TimeSlot>('AFTERNOON');

  const [quote, setQuote] = useState<PricingResponse | null>(null);
  const [loadingQuote, setLoadingQuote] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  const [calendarItems, setCalendarItems] = useState<PricingResponse[]>([]);
  const [loadingCalendar, setLoadingCalendar] = useState(false);
  const [calendarError, setCalendarError] = useState<string | null>(null);

  const [daysInView, setDaysInView] = useState(7);
  const [ticketsPerDay, setTicketsPerDay] = useState(100);

  useEffect(() => {
    setLoadingTickets(true);
    fetchTickets()
      .then((data) => {
        setTickets(data);
        if (!selectedPlu && data.length > 0) {
          setSelectedPlu(data[0].plu);
        }
      })
      .catch((err) => setTicketsError(err.message || 'Failed to load tickets'))
      .finally(() => setLoadingTickets(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!selectedPlu || !date || !timeSlot) {
      return;
    }
    setLoadingQuote(true);
    setQuoteError(null);
    fetchQuote({ plu: selectedPlu, date, time_slot: timeSlot })
      .then(setQuote)
      .catch((err) => setQuoteError(err.message || 'Failed to get quote'))
      .finally(() => setLoadingQuote(false));
  }, [selectedPlu, date, timeSlot]);

  const loadCalendar = (startDateOverride?: string, daysOverride?: number) => {
    if (!selectedPlu || !date) return;
    const startDate = startDateOverride ?? date;
    const days = daysOverride ?? daysInView;
    setLoadingCalendar(true);
    setCalendarError(null);
    fetchCalendar({ plu: selectedPlu, start_date: startDate, days, time_slot: timeSlot })
      .then(setCalendarItems)
      .catch((err) => setCalendarError(err.message || 'Failed to load calendar'))
      .finally(() => setLoadingCalendar(false));
  };

  const handlePresetSelect = (preset: 'DECEMBER' | 'JULY') => {
    const d = preset === 'DECEMBER' ? endOfDecemberThisYear() : midJulyThisYear();
    setDate(d);
    setTimeSlot('AFTERNOON');
    loadCalendar(d);
  };

  return (
    <div>
      <header className="header">
        <h1>EEG Dynamic Pricing Demo</h1>
        <p>Simulation of rules-based ticket pricing and revenue impact across dates and time slots.</p>
      </header>

      {loadingTickets && <p>Loading tickets…</p>}
      {ticketsError && <p className="card-error">{ticketsError}</p>}

      <PluSelector
        tickets={tickets}
        selectedPlu={selectedPlu}
        onChange={(plu) => setSelectedPlu(plu)}
      />

      <DateTimePicker
        date={date}
        timeSlot={timeSlot}
        onDateChange={setDate}
        onTimeSlotChange={setTimeSlot}
        onPresetSelect={handlePresetSelect}
      />

      <PricingSummary quote={quote} loading={loadingQuote} error={quoteError} />

      <div className="card">
        <div className="date-time-row">
          <label className="field-label">
            Days in view
            <input
              className="field-input"
              type="number"
              min={1}
              max={60}
              value={daysInView}
              onChange={(e) => setDaysInView(Math.max(1, Math.min(60, Number(e.target.value) || 1)))}
            />
          </label>
          <label className="field-label">
            Tickets sold per day
            <input
              className="field-input"
              type="number"
              min={1}
              value={ticketsPerDay}
              onChange={(e) =>
                setTicketsPerDay(Math.max(1, Number(e.target.value) || ticketsPerDay))
              }
            />
          </label>
        </div>
        <button type="button" onClick={() => loadCalendar()}>
          Show week from selected date
        </button>
      </div>

      <PricingCalendar items={calendarItems} loading={loadingCalendar} error={calendarError} />

      <PricingCharts items={calendarItems} ticketsPerDay={ticketsPerDay} />
    </div>
  );
}

