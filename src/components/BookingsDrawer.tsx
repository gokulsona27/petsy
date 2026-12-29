import { useMemo, useState } from 'react';
import { CalendarPlus, Trash2, X, CalendarClock } from 'lucide-react';
import {
  TIME_SLOTS,
  formatCurrency,
  formatDisplayDate,
  getUpcomingDates,
  type BookingRecord,
} from '../data/petsyData';
import { downloadBookingIcs } from '../utils/storage';

interface BookingsDrawerProps {
  open: boolean;
  bookings: BookingRecord[];
  onClose: () => void;
  onCancelBooking: (id: string) => void;
  onRescheduleBooking: (id: string, nextDate: string, nextTimeSlot: string) => void;
  onStartNewBooking: () => void;
}

export function BookingsDrawer({
  open,
  bookings,
  onClose,
  onCancelBooking,
  onRescheduleBooking,
  onStartNewBooking,
}: BookingsDrawerProps) {
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [rescheduleId, setRescheduleId] = useState<string | null>(null);
  const [draftDate, setDraftDate] = useState<string>('');
  const [draftTime, setDraftTime] = useState<string>('');

  const upcomingDates = useMemo(() => getUpcomingDates(14).filter((d) => !d.closed), []);

  if (!open) return null;

  const openReschedule = (booking: BookingRecord) => {
    setConfirmCancelId(null);
    setRescheduleId(booking.id);
    setDraftDate(booking.date);
    setDraftTime(booking.timeSlot);
  };

  const isSlotTakenByOther = (booking: BookingRecord, date: string, slot: string) => {
    return bookings.some(
      (b) =>
        b.id !== booking.id &&
        b.stylistId === booking.stylistId &&
        b.date === date &&
        b.timeSlot === slot
    );
  };

  const handleSaveReschedule = (booking: BookingRecord) => {
    if (!draftDate || !draftTime || isSlotTakenByOther(booking, draftDate, draftTime)) return;
    onRescheduleBooking(booking.id, draftDate, draftTime);
    setRescheduleId(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bookings-drawer-title"
    >
      <div
        className="fixed inset-0 bg-ink/35 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg bg-canvas h-full flex flex-col border-l border-hairline shadow-xl animate-drawer-in">
        <div className="px-6 py-5 border-b border-hairline flex items-center justify-between gap-4">
          <div>
            <h2 id="bookings-drawer-title" className="font-serif text-2xl font-normal text-ink">
              My Bookings
            </h2>
            <p className="text-xs text-ink-subtle mt-0.5 tabular-nums">
              {bookings.length === 0
                ? 'No upcoming grooming visits saved'
                : `${bookings.length} upcoming ${bookings.length === 1 ? 'visit' : 'visits'} saved on this device`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close My Bookings"
            className="w-10 h-10 inline-flex items-center justify-center rounded-full text-ink hover:bg-blush transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {bookings.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
              <CalendarClock className="w-9 h-9 text-ink-subtle/70 mb-4" aria-hidden="true" />
              <p className="font-serif text-xl text-ink">No appointments yet</p>
              <p className="mt-2 text-sm text-ink-muted max-w-[30ch]">
                Reserve a calm grooming visit online and manage or reschedule it right here anytime.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartNewBooking();
                }}
                className="mt-6 px-6 py-2.5 text-sm font-medium text-white bg-clay hover:bg-clay-hover rounded-full transition-colors cursor-pointer"
              >
                Book Grooming
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {bookings.map((booking) => {
                const isRescheduling = rescheduleId === booking.id;
                const isConfirmingCancel = confirmCancelId === booking.id;
                return (
                  <article
                    key={booking.id}
                    className="bg-canvas-elevated border border-hairline rounded-[20px] p-5"
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-xs text-sage font-medium">Confirmed · {booking.id}</span>
                      <span className="text-sm font-medium text-ink tabular-nums">
                        {formatCurrency(booking.totalPrice)}
                      </span>
                    </div>

                    <h3 className="mt-1.5 font-serif text-xl font-normal text-ink">
                      {booking.petName} — {booking.serviceName}
                    </h3>

                    <p className="mt-1 text-sm text-ink-muted tabular-nums">
                      {formatDisplayDate(booking.date)} at {booking.timeSlot}
                    </p>
                    <p className="text-xs text-ink-subtle mt-1">
                      Stylist: {booking.stylistName} <span aria-hidden="true">·</span> {booking.durationMinutes} min
                    </p>

                    {booking.addOnNames.length > 0 ? (
                      <p className="text-xs text-ink-muted mt-2">
                        Add-ons: {booking.addOnNames.join(' · ')}
                      </p>
                    ) : null}

                    {isRescheduling ? (
                      <div className="mt-4 pt-4 border-t border-hairline space-y-3">
                        <label className="block text-xs font-medium text-ink">
                          Choose New Date
                          <select
                            value={draftDate}
                            onChange={(e) => setDraftDate(e.target.value)}
                            className="mt-1 w-full px-3 py-2 text-sm bg-canvas border border-hairline-strong rounded-lg text-ink"
                          >
                            {upcomingDates.map((d) => (
                              <option key={d.iso} value={d.iso}>
                                {d.weekday}, {d.month} {d.dayNum}
                              </option>
                            ))}
                          </select>
                        </label>

                        <div>
                          <span className="block text-xs font-medium text-ink mb-1.5">
                            Choose New Time
                          </span>
                          <div className="grid grid-cols-3 gap-1.5">
                            {TIME_SLOTS.map((slot) => {
                              const taken = isSlotTakenByOther(booking, draftDate, slot);
                              const active = draftTime === slot && !taken;
                              return (
                                <button
                                  key={slot}
                                  type="button"
                                  disabled={taken}
                                  onClick={() => setDraftTime(slot)}
                                  className={`py-2 px-2 text-xs rounded-lg border tabular-nums transition-colors ${
                                    taken
                                      ? 'border-hairline/50 text-ink-subtle/50 cursor-not-allowed'
                                      : active
                                        ? 'bg-clay text-white border-clay cursor-pointer'
                                        : 'bg-canvas border-hairline text-ink hover:border-clay cursor-pointer'
                                  }`}
                                >
                                  {slot}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setRescheduleId(null)}
                            className="px-3.5 py-2 text-xs text-ink-muted hover:text-ink cursor-pointer"
                          >
                            Keep Current
                          </button>
                          <button
                            type="button"
                            disabled={isSlotTakenByOther(booking, draftDate, draftTime)}
                            onClick={() => handleSaveReschedule(booking)}
                            className="px-4 py-2 text-xs font-medium text-white bg-clay hover:bg-clay-hover disabled:opacity-50 rounded-full cursor-pointer"
                          >
                            Save New Time
                          </button>
                        </div>
                      </div>
                    ) : isConfirmingCancel ? (
                      <div className="mt-4 pt-4 border-t border-hairline flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs text-ink font-medium">Cancel this visit?</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(null)}
                            className="px-3 py-1.5 text-xs text-ink-muted hover:text-ink cursor-pointer"
                          >
                            Keep
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onCancelBooking(booking.id);
                              setConfirmCancelId(null);
                            }}
                            className="px-3.5 py-1.5 text-xs font-medium text-white bg-clay hover:bg-clay-hover rounded-full cursor-pointer"
                          >
                            Yes, Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-4 pt-3.5 border-t border-hairline flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => downloadBookingIcs(booking)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-ink bg-blush hover:bg-hairline rounded-full transition-colors cursor-pointer"
                        >
                          <CalendarPlus className="w-3.5 h-3.5" aria-hidden="true" />
                          Calendar
                        </button>
                        <button
                          type="button"
                          onClick={() => openReschedule(booking)}
                          className="px-3 py-1.5 text-xs font-medium text-ink bg-blush-soft hover:bg-blush rounded-full transition-colors cursor-pointer"
                        >
                          Reschedule
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRescheduleId(null);
                            setConfirmCancelId(booking.id);
                          }}
                          className="ml-auto inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-ink-subtle hover:text-clay transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Cancel
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
