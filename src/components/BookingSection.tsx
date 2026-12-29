import { useEffect, useMemo, useState } from 'react';
import { CalendarPlus, Check, ChevronLeft, ChevronRight, Copy, CheckCircle2 } from 'lucide-react';
import {
  GROOMING_ADDONS,
  GROOMING_SERVICES,
  STYLISTS,
  TIME_SLOTS,
  formatCurrency,
  formatDisplayDate,
  formatPetSize,
  getUpcomingDates,
  type BookingRecord,
  type PetSize,
  type PetType,
} from '../data/petsyData';
import { downloadBookingIcs, generateReference } from '../utils/storage';

interface BookingSectionProps {
  preselectedServiceId: string | null;
  preselectedPetType: PetType | null;
  existingBookings: BookingRecord[];
  onCreateBooking: (booking: BookingRecord) => void;
  onOpenMyBookings: () => void;
  onClearPreselect: () => void;
}

type BookingStep = 1 | 2 | 3;

interface FormErrors {
  petName?: string;
  ownerName?: string;
  ownerPhone?: string;
  ownerEmail?: string;
  timeSlot?: string;
}

export function BookingSection({
  preselectedServiceId,
  preselectedPetType,
  existingBookings,
  onCreateBooking,
  onOpenMyBookings,
  onClearPreselect,
}: BookingSectionProps) {
  const upcomingDates = useMemo(() => getUpcomingDates(14), []);
  const firstOpenDate = useMemo(
    () => upcomingDates.find((d) => !d.closed)?.iso ?? upcomingDates[0].iso,
    [upcomingDates]
  );

  const [step, setStep] = useState<BookingStep>(1);
  const [petType, setPetType] = useState<PetType>('dog');
  const [petSize, setPetSize] = useState<PetSize>('medium');
  const [serviceId, setServiceId] = useState<string>(GROOMING_SERVICES[0].id);
  const [addOnIds, setAddOnIds] = useState<string[]>([]);
  const [stylistId, setStylistId] = useState<string>('first-available');
  const [selectedDate, setSelectedDate] = useState<string>(firstOpenDate);
  const [timeSlot, setTimeSlot] = useState<string>('');

  const [petName, setPetName] = useState('');
  const [petBreed, setPetBreed] = useState('');
  const [petNotes, setPetNotes] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  // Apply preselected service from Services menu click
  useEffect(() => {
    if (!preselectedServiceId) return;
    const svc = GROOMING_SERVICES.find((s) => s.id === preselectedServiceId);
    if (svc) {
      setConfirmedBooking(null);
      setServiceId(svc.id);
      if (preselectedPetType && svc.petTypes.includes(preselectedPetType)) {
        setPetType(preselectedPetType);
      } else if (!svc.petTypes.includes(petType)) {
        setPetType(svc.petTypes[0]);
      }
      setStep(1);
    }
    onClearPreselect();
  }, [preselectedServiceId, preselectedPetType, petType, onClearPreselect]);

  // Available services filtered by pet type
  const availableServices = useMemo(
    () => GROOMING_SERVICES.filter((s) => s.petTypes.includes(petType)),
    [petType]
  );

  // Ensure selected service always matches chosen petType
  const activeService = useMemo(() => {
    return availableServices.find((s) => s.id === serviceId) ?? availableServices[0];
  }, [availableServices, serviceId]);

  const selectedAddOns = useMemo(
    () => GROOMING_ADDONS.filter((a) => addOnIds.includes(a.id)),
    [addOnIds]
  );

  const totalPrice = useMemo(() => {
    const base = activeService.prices[petSize];
    const extras = selectedAddOns.reduce((sum, a) => sum + a.price, 0);
    return base + extras;
  }, [activeService, petSize, selectedAddOns]);

  const totalDuration = useMemo(() => {
    const base = activeService.durationMinutes;
    const extras = selectedAddOns.reduce((sum, a) => sum + a.durationMinutes, 0);
    return base + extras;
  }, [activeService, selectedAddOns]);

  const selectedDateMeta = useMemo(
    () => upcomingDates.find((d) => d.iso === selectedDate),
    [upcomingDates, selectedDate]
  );

  // Check slot availability against user's existing bookings in localStorage
  const isSlotTaken = (dateIso: string, slot: string): boolean => {
    return existingBookings.some((b) => {
      if (b.date !== dateIso || b.timeSlot !== slot) return false;
      if (stylistId === 'first-available') {
        // Only mark completely full if every working stylist on that day is booked
        const workingIds = STYLISTS.filter((s) =>
          selectedDateMeta ? s.availableDays.includes(selectedDateMeta.dayOfWeek) : true
        ).map((s) => s.id);
        const bookedIds = existingBookings
          .filter((eb) => eb.date === dateIso && eb.timeSlot === slot)
          .map((eb) => eb.stylistId);
        return workingIds.length > 0 && workingIds.every((id) => bookedIds.includes(id));
      }
      return b.stylistId === stylistId;
    });
  };

  // Clear time slot if it becomes unavailable when changing date/stylist
  useEffect(() => {
    if (stylistId !== 'first-available') {
      const stylist = STYLISTS.find((s) => s.id === stylistId);
      const currentMeta = upcomingDates.find((d) => d.iso === selectedDate);
      if (stylist && currentMeta && !stylist.availableDays.includes(currentMeta.dayOfWeek)) {
        const nextOpen = upcomingDates.find(
          (d) => !d.closed && stylist.availableDays.includes(d.dayOfWeek)
        );
        if (nextOpen) {
          setSelectedDate(nextOpen.iso);
          setTimeSlot('');
          return;
        }
      }
    }
    if (timeSlot && isSlotTaken(selectedDate, timeSlot)) {
      setTimeSlot('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate, stylistId, existingBookings]);

  const handleToggleAddOn = (id: string) => {
    setAddOnIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handlePetTypeChange = (nextType: PetType) => {
    setPetType(nextType);
    const matching = GROOMING_SERVICES.filter((s) => s.petTypes.includes(nextType));
    if (!matching.some((s) => s.id === serviceId)) {
      setServiceId(matching[0].id);
    }
  };

  const handleNextFromStep2 = () => {
    if (!timeSlot) {
      setErrors({ timeSlot: 'Please pick an available appointment time to continue.' });
      return;
    }
    setErrors({});
    setStep(3);
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: FormErrors = {};

    if (!petName.trim()) {
      nextErrors.petName = 'Please enter your pet’s name.';
    }
    if (!ownerName.trim()) {
      nextErrors.ownerName = 'Please enter your full name.';
    }
    const phoneDigits = ownerPhone.replace(/\D/g, '');
    if (phoneDigits.length < 7) {
      nextErrors.ownerPhone = 'Enter a valid phone number so we can send text updates.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ownerEmail.trim())) {
      nextErrors.ownerEmail = 'Enter a valid email address for your receipt.';
    }
    if (!timeSlot || isSlotTaken(selectedDate, timeSlot)) {
      nextErrors.timeSlot = 'Please pick an available time slot.';
      setStep(2);
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});

    // Assign real stylist when "First available" is chosen
    let assignedStylist = STYLISTS.find((s) => s.id === stylistId);
    if (!assignedStylist) {
      const working = STYLISTS.filter((s) =>
        selectedDateMeta ? s.availableDays.includes(selectedDateMeta.dayOfWeek) : true
      );
      const bookedIds = existingBookings
        .filter((b) => b.date === selectedDate && b.timeSlot === timeSlot)
        .map((b) => b.stylistId);
      assignedStylist =
        working.find((s) => !bookedIds.includes(s.id)) ?? working[0] ?? STYLISTS[0];
    }

    const newBooking: BookingRecord = {
      id: generateReference('PSY'),
      petType,
      petSize,
      serviceId: activeService.id,
      serviceName: activeService.name,
      addOnIds: selectedAddOns.map((a) => a.id),
      addOnNames: selectedAddOns.map((a) => a.name),
      stylistId: assignedStylist.id,
      stylistName: assignedStylist.name,
      date: selectedDate,
      timeSlot,
      durationMinutes: totalDuration,
      totalPrice,
      petName: petName.trim(),
      petBreed: petBreed.trim(),
      petNotes: petNotes.trim(),
      ownerName: ownerName.trim(),
      ownerPhone: ownerPhone.trim(),
      ownerEmail: ownerEmail.trim(),
      createdAt: new Date().toISOString(),
    };

    onCreateBooking(newBooking);
    setConfirmedBooking(newBooking);
    setTimeSlot('');
  };

  const handleCopyConfirmation = async (booking: BookingRecord) => {
    const text = `petsy Grooming Confirmation\nReference: ${booking.id}\nPet: ${booking.petName}\nService: ${booking.serviceName}\nWhen: ${formatDisplayDate(booking.date)} at ${booking.timeSlot}\nStylist: ${booking.stylistName}\nTotal Estimate: ${formatCurrency(booking.totalPrice)}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedRef(true);
      window.setTimeout(() => setCopiedRef(false), 2200);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleResetForAnother = () => {
    setConfirmedBooking(null);
    setStep(1);
    setPetName('');
    setPetBreed('');
    setPetNotes('');
    setAddOnIds([]);
    setErrors({});
  };

  const selectedStylistLabel =
    stylistId === 'first-available'
      ? 'First available stylist'
      : STYLISTS.find((s) => s.id === stylistId)?.name ?? 'First available stylist';

  return (
    <section id="booking" className="border-b border-hairline bg-blush-soft">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-20 lg:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-xl">
            <p className="text-sm text-ink-subtle mb-2.5">Online Scheduling</p>
            <h2 className="font-serif font-normal text-3xl md:text-4xl text-ink tracking-[-0.015em]">
              Reserve a grooming appointment.
            </h2>
          </div>

          {!confirmedBooking ? (
            <nav aria-label="Booking steps" className="flex items-center gap-2 sm:gap-5 text-sm">
              {[
                { num: 1 as BookingStep, label: '01. Service' },
                { num: 2 as BookingStep, label: '02. Date & Time' },
                { num: 3 as BookingStep, label: '03. Details' },
              ].map((item, idx) => {
                const isCurrent = step === item.num;
                const isDone = step > item.num;
                return (
                  <div key={item.num} className="flex items-center gap-2 sm:gap-5">
                    <button
                      type="button"
                      onClick={() => {
                        if (item.num <= step || (item.num === 2 && activeService)) {
                          setStep(item.num);
                        }
                      }}
                      className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer pb-1 border-b-2 ${
                        isCurrent
                          ? 'text-ink font-medium border-clay'
                          : isDone
                            ? 'text-sage font-medium border-transparent hover:text-ink'
                            : 'text-ink-subtle border-transparent cursor-default'
                      }`}
                    >
                      {item.label}
                    </button>
                    {idx < 2 ? (
                      <span className="text-hairline-strong" aria-hidden="true">/</span>
                    ) : null}
                  </div>
                );
              })}
            </nav>
          ) : null}
        </div>

        {confirmedBooking ? (
          /* Confirmation Receipt View */
          <div className="max-w-3xl mx-auto bg-canvas-elevated border border-hairline rounded-[24px] p-8 md:p-12 animate-soft-in">
            <div className="flex items-center gap-3 text-sage mb-4">
              <CheckCircle2 className="w-6 h-6 shrink-0" aria-hidden="true" />
              <span className="text-sm font-medium">Appointment confirmed</span>
            </div>

            <h3 className="font-serif text-3xl font-normal text-ink">
              We can’t wait to welcome {confirmedBooking.petName}.
            </h3>
            <p className="mt-2.5 text-sm md:text-base text-ink-muted">
              A copy of your visit summary is saved in My Bookings on this device. No deposit is charged today—pay comfortably at pick-up.
            </p>

            <dl className="mt-8 pt-6 border-t border-hairline grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 text-sm">
              <div>
                <dt className="text-xs text-ink-subtle mb-1">Booking Reference</dt>
                <dd className="font-medium text-ink tabular-nums">{confirmedBooking.id}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-subtle mb-1">Date &amp; Time</dt>
                <dd className="font-medium text-ink tabular-nums">
                  {formatDisplayDate(confirmedBooking.date)} at {confirmedBooking.timeSlot}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-subtle mb-1">Service &amp; Duration</dt>
                <dd className="font-medium text-ink tabular-nums">
                  {confirmedBooking.serviceName} · approx. {confirmedBooking.durationMinutes} min
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-subtle mb-1">Assigned Stylist</dt>
                <dd className="font-medium text-ink">{confirmedBooking.stylistName}</dd>
              </div>
              {confirmedBooking.addOnNames.length > 0 ? (
                <div className="sm:col-span-2">
                  <dt className="text-xs text-ink-subtle mb-1">Gentle Add-Ons</dt>
                  <dd className="font-medium text-ink">{confirmedBooking.addOnNames.join(' · ')}</dd>
                </div>
              ) : null}
              <div>
                <dt className="text-xs text-ink-subtle mb-1">Guest</dt>
                <dd className="font-medium text-ink">
                  {confirmedBooking.petName}
                  {confirmedBooking.petBreed ? ` (${confirmedBooking.petBreed})` : ''} · {formatPetSize(confirmedBooking.petSize)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-subtle mb-1">Estimated Total</dt>
                <dd className="text-base font-medium text-ink tabular-nums">
                  {formatCurrency(confirmedBooking.totalPrice)}
                </dd>
              </div>
            </dl>

            <div className="mt-9 pt-6 border-t border-hairline flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => downloadBookingIcs(confirmedBooking)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-clay hover:bg-clay-hover rounded-full transition-colors cursor-pointer"
              >
                <CalendarPlus className="w-4 h-4" aria-hidden="true" />
                Add to Calendar (.ics)
              </button>

              <button
                type="button"
                onClick={() => handleCopyConfirmation(confirmedBooking)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-ink bg-blush hover:bg-hairline rounded-full transition-colors cursor-pointer"
              >
                {copiedRef ? (
                  <>
                    <Check className="w-4 h-4 text-sage" aria-hidden="true" />
                    Copied Summary
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    Copy Details
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenMyBookings}
                className="px-4 py-2.5 text-sm font-medium text-ink underline underline-offset-4 decoration-hairline-strong hover:decoration-clay cursor-pointer"
              >
                Manage Bookings
              </button>

              <button
                type="button"
                onClick={handleResetForAnother}
                className="ml-auto px-4 py-2.5 text-sm text-ink-muted hover:text-ink cursor-pointer"
              >
                Book Another Pet
              </button>
            </div>
          </div>
        ) : (
          /* Two-column interactive scheduler + live summary */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Main Interactive Form */}
            <div className="lg:col-span-8 bg-canvas-elevated border border-hairline rounded-[24px] p-6 sm:p-8 lg:p-10">
              {step === 1 ? (
                <div className="space-y-8 animate-soft-in">
                  {/* Pet type & size row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <p className="text-sm font-medium text-ink mb-3">Who is visiting?</p>
                      <div className="grid grid-cols-2 gap-2 p-1 bg-blush-soft rounded-xl border border-hairline">
                        {(['dog', 'cat'] as PetType[]).map((type) => {
                          const active = petType === type;
                          return (
                            <button
                              key={type}
                              type="button"
                              onClick={() => handlePetTypeChange(type)}
                              className={`py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                                active
                                  ? 'bg-canvas-elevated text-ink shadow-xs'
                                  : 'text-ink-muted hover:text-ink'
                              }`}
                            >
                              {type === 'dog' ? 'Dog' : 'Cat'}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-ink mb-3">Approximate Size</p>
                      <div className="grid grid-cols-3 gap-2 p-1 bg-blush-soft rounded-xl border border-hairline">
                        {(['small', 'medium', 'large'] as PetSize[]).map((size) => {
                          const active = petSize === size;
                          return (
                            <button
                              key={size}
                              type="button"
                              onClick={() => setPetSize(size)}
                              className={`py-2.5 text-sm font-medium rounded-lg transition-colors capitalize cursor-pointer ${
                                active
                                  ? 'bg-canvas-elevated text-ink shadow-xs'
                                  : 'text-ink-muted hover:text-ink'
                              }`}
                            >
                              {size}
                            </button>
                          );
                        })}
                      </div>
                      <p className="mt-1.5 text-xs text-ink-subtle">{formatPetSize(petSize)}</p>
                    </div>
                  </div>

                  {/* Grooming package selection */}
                  <div>
                    <p className="text-sm font-medium text-ink mb-3">Select a Grooming Service</p>
                    <div className="divide-y divide-hairline border-y border-hairline">
                      {availableServices.map((service) => {
                        const selected = activeService.id === service.id;
                        return (
                          <button
                            key={service.id}
                            type="button"
                            onClick={() => setServiceId(service.id)}
                            className={`w-full text-left py-4 px-3 -mx-3 rounded-xl flex items-start justify-between gap-4 transition-colors cursor-pointer ${
                              selected ? 'bg-blush/70' : 'hover:bg-blush-soft/80'
                            }`}
                          >
                            <div className="flex items-start gap-3.5">
                              <span
                                aria-hidden="true"
                                className={`mt-1 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                                  selected
                                    ? 'border-clay bg-clay'
                                    : 'border-hairline-strong bg-canvas-elevated'
                                }`}
                              >
                                {selected ? (
                                  <span className="w-1.5 h-1.5 rounded-full bg-white" />
                                ) : null}
                              </span>
                              <div>
                                <p className="text-sm sm:text-base font-medium text-ink">
                                  {service.name}
                                </p>
                                <p className="text-xs sm:text-sm text-ink-muted mt-0.5 max-w-[48ch]">
                                  {service.summary}
                                </p>
                              </div>
                            </div>
                            <div className="text-right shrink-0 tabular-nums">
                              <p className="text-sm sm:text-base font-medium text-ink">
                                {formatCurrency(service.prices[petSize])}
                              </p>
                              <p className="text-xs text-ink-subtle">
                                {service.durationMinutes} min
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Optional gentle add-ons */}
                  <div>
                    <p className="text-sm font-medium text-ink mb-3">
                      Optional Add-Ons <span className="font-normal text-ink-subtle">(select any)</span>
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {GROOMING_ADDONS.map((addon) => {
                        const checked = addOnIds.includes(addon.id);
                        return (
                          <button
                            key={addon.id}
                            type="button"
                            onClick={() => handleToggleAddOn(addon.id)}
                            aria-pressed={checked}
                            className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                              checked
                                ? 'bg-sage-soft border-sage/40'
                                : 'bg-canvas border-hairline hover:border-hairline-strong'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <span className="text-sm font-medium text-ink">{addon.name}</span>
                              <span className="text-sm font-medium text-ink tabular-nums shrink-0">
                                +{formatCurrency(addon.price)}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-ink-muted leading-relaxed">
                              {addon.description}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-clay hover:bg-clay-hover rounded-full transition-colors cursor-pointer"
                    >
                      Choose Date &amp; Time
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ) : null}

              {step === 2 ? (
                <div className="space-y-8 animate-soft-in">
                  {/* Stylist choice */}
                  <div>
                    <p className="text-sm font-medium text-ink mb-3">Preferred Stylist</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setStylistId('first-available')}
                        className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                          stylistId === 'first-available'
                            ? 'bg-blush border-clay/40'
                            : 'bg-canvas border-hairline hover:border-hairline-strong'
                        }`}
                      >
                        <p className="text-sm font-medium text-ink">First Available Stylist</p>
                        <p className="text-xs text-ink-muted mt-0.5">
                          Shows the widest set of open appointment times
                        </p>
                      </button>

                      {STYLISTS.map((stylist) => {
                        const active = stylistId === stylist.id;
                        return (
                          <button
                            key={stylist.id}
                            type="button"
                            onClick={() => setStylistId(stylist.id)}
                            className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                              active
                                ? 'bg-blush border-clay/40'
                                : 'bg-canvas border-hairline hover:border-hairline-strong'
                            }`}
                          >
                            <div className="flex items-baseline justify-between gap-2">
                              <p className="text-sm font-medium text-ink">{stylist.name}</p>
                              <span className="text-xs text-ink-subtle">{stylist.role}</span>
                            </div>
                            <p className="text-xs text-ink-muted mt-0.5">
                              {stylist.specialty} · {stylist.experience}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Date strip */}
                  <div>
                    <div className="flex items-baseline justify-between mb-3">
                      <p className="text-sm font-medium text-ink">Select a Date</p>
                      <span className="text-xs text-ink-subtle">Closed Mondays</span>
                    </div>
                    <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                      {upcomingDates.map((d) => {
                        const isSelected = selectedDate === d.iso;
                        const stylistOff =
                          stylistId !== 'first-available' &&
                          !(
                            STYLISTS.find((s) => s.id === stylistId)?.availableDays.includes(
                              d.dayOfWeek
                            ) ?? true
                          );
                        const disabled = d.closed || stylistOff;
                        return (
                          <button
                            key={d.iso}
                            type="button"
                            disabled={disabled}
                            onClick={() => {
                              setSelectedDate(d.iso);
                              setErrors((prev) => ({ ...prev, timeSlot: undefined }));
                            }}
                            className={`py-3 px-2 rounded-xl border text-center transition-colors tabular-nums ${
                              disabled
                                ? 'bg-canvas/50 border-hairline/60 text-ink-subtle/50 cursor-not-allowed line-through'
                                : isSelected
                                  ? 'bg-clay text-white border-clay cursor-pointer'
                                  : 'bg-canvas border-hairline text-ink hover:border-clay/50 cursor-pointer'
                            }`}
                          >
                            <span className="block text-[11px] opacity-80">{d.weekday}</span>
                            <span className="block text-base font-medium leading-tight my-0.5">
                              {d.dayNum}
                            </span>
                            <span className="block text-[11px] opacity-80">{d.month}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Time slots */}
                  <div>
                    <p className="text-sm font-medium text-ink mb-3">
                      Available Times for {formatDisplayDate(selectedDate)}
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {TIME_SLOTS.map((slot) => {
                        const taken = isSlotTaken(selectedDate, slot);
                        const active = timeSlot === slot && !taken;
                        return (
                          <button
                            key={slot}
                            type="button"
                            disabled={taken}
                            onClick={() => {
                              setTimeSlot(slot);
                              setErrors((prev) => ({ ...prev, timeSlot: undefined }));
                            }}
                            className={`py-3 px-4 rounded-xl border text-sm font-medium transition-colors tabular-nums ${
                              taken
                                ? 'bg-canvas/50 border-hairline/60 text-ink-subtle/60 cursor-not-allowed'
                                : active
                                  ? 'bg-clay text-white border-clay cursor-pointer'
                                  : 'bg-canvas border-hairline text-ink hover:border-clay/50 cursor-pointer'
                            }`}
                          >
                            {taken ? `${slot} · Booked` : slot}
                          </button>
                        );
                      })}
                    </div>
                    {errors.timeSlot ? (
                      <p role="alert" className="mt-2.5 text-sm text-clay font-medium">
                        {errors.timeSlot}
                      </p>
                    ) : null}
                  </div>

                  <div className="pt-4 flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-ink-muted hover:text-ink cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={handleNextFromStep2}
                      className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-clay hover:bg-clay-hover rounded-full transition-colors cursor-pointer"
                    >
                      Enter Pet &amp; Contact Details
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ) : null}

              {step === 3 ? (
                <form onSubmit={handleConfirm} noValidate className="space-y-6 animate-soft-in">
                  <div>
                    <h3 className="font-serif text-2xl font-normal text-ink">
                      Tell us about your companion
                    </h3>
                    <p className="text-sm text-ink-muted mt-1">
                      Sharing temperament notes helps your stylist prepare a calm, comfortable setup before you arrive.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="pet-name" className="block text-sm font-medium text-ink mb-1.5">
                        Pet’s Name <span className="text-clay">*</span>
                      </label>
                      <input
                        id="pet-name"
                        type="text"
                        value={petName}
                        onChange={(e) => {
                          setPetName(e.target.value);
                          if (errors.petName) setErrors((p) => ({ ...p, petName: undefined }));
                        }}
                        placeholder="e.g. Biscuit"
                        className="w-full px-4 py-2.5 text-sm bg-canvas border border-hairline-strong rounded-xl text-ink placeholder:text-ink-subtle/70 focus:border-clay focus:outline-none"
                      />
                      {errors.petName ? (
                        <p className="mt-1 text-xs text-clay">{errors.petName}</p>
                      ) : null}
                    </div>

                    <div>
                      <label htmlFor="pet-breed" className="block text-sm font-medium text-ink mb-1.5">
                        Breed / Coat Type
                      </label>
                      <input
                        id="pet-breed"
                        type="text"
                        value={petBreed}
                        onChange={(e) => setPetBreed(e.target.value)}
                        placeholder={petType === 'dog' ? 'e.g. Cavapoo, curly coat' : 'e.g. British Shorthair'}
                        className="w-full px-4 py-2.5 text-sm bg-canvas border border-hairline-strong rounded-xl text-ink placeholder:text-ink-subtle/70 focus:border-clay focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="pet-notes" className="block text-sm font-medium text-ink mb-1.5">
                      Sensitivities or Grooming Notes
                    </label>
                    <textarea
                      id="pet-notes"
                      rows={3}
                      value={petNotes}
                      onChange={(e) => setPetNotes(e.target.value)}
                      placeholder="Allergies, shy around dryers, preferred trim length, or senior joint care..."
                      className="w-full px-4 py-2.5 text-sm bg-canvas border border-hairline-strong rounded-xl text-ink placeholder:text-ink-subtle/70 focus:border-clay focus:outline-none resize-y"
                    />
                  </div>

                  <div className="pt-4 border-t border-hairline grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="sm:col-span-2">
                      <label htmlFor="owner-name" className="block text-sm font-medium text-ink mb-1.5">
                        Your Full Name <span className="text-clay">*</span>
                      </label>
                      <input
                        id="owner-name"
                        type="text"
                        value={ownerName}
                        onChange={(e) => {
                          setOwnerName(e.target.value);
                          if (errors.ownerName) setErrors((p) => ({ ...p, ownerName: undefined }));
                        }}
                        placeholder="e.g. Hannah Alvarez"
                        className="w-full px-4 py-2.5 text-sm bg-canvas border border-hairline-strong rounded-xl text-ink placeholder:text-ink-subtle/70 focus:border-clay focus:outline-none"
                      />
                      {errors.ownerName ? (
                        <p className="mt-1 text-xs text-clay">{errors.ownerName}</p>
                      ) : null}
                    </div>

                    <div>
                      <label htmlFor="owner-phone" className="block text-sm font-medium text-ink mb-1.5">
                        Mobile Phone <span className="text-clay">*</span>
                      </label>
                      <input
                        id="owner-phone"
                        type="tel"
                        value={ownerPhone}
                        onChange={(e) => {
                          setOwnerPhone(e.target.value);
                          if (errors.ownerPhone) setErrors((p) => ({ ...p, ownerPhone: undefined }));
                        }}
                        placeholder="(503) 555-0148"
                        className="w-full px-4 py-2.5 text-sm bg-canvas border border-hairline-strong rounded-xl text-ink placeholder:text-ink-subtle/70 focus:border-clay focus:outline-none"
                      />
                      {errors.ownerPhone ? (
                        <p className="mt-1 text-xs text-clay">{errors.ownerPhone}</p>
                      ) : null}
                    </div>

                    <div>
                      <label htmlFor="owner-email" className="block text-sm font-medium text-ink mb-1.5">
                        Email Address <span className="text-clay">*</span>
                      </label>
                      <input
                        id="owner-email"
                        type="email"
                        value={ownerEmail}
                        onChange={(e) => {
                          setOwnerEmail(e.target.value);
                          if (errors.ownerEmail) setErrors((p) => ({ ...p, ownerEmail: undefined }));
                        }}
                        placeholder="hannah@example.com"
                        className="w-full px-4 py-2.5 text-sm bg-canvas border border-hairline-strong rounded-xl text-ink placeholder:text-ink-subtle/70 focus:border-clay focus:outline-none"
                      />
                      {errors.ownerEmail ? (
                        <p className="mt-1 text-xs text-clay">{errors.ownerEmail}</p>
                      ) : null}
                    </div>
                  </div>

                  <div className="pt-4 flex flex-wrap items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-ink-muted hover:text-ink cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                      Back
                    </button>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-medium text-white bg-clay hover:bg-clay-hover rounded-full transition-colors cursor-pointer"
                    >
                      Confirm Appointment · {formatCurrency(totalPrice)}
                    </button>
                  </div>
                </form>
              ) : null}
            </div>

            {/* Live Sticky Summary Sidebar */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-canvas border border-hairline rounded-[24px] p-6 sm:p-7">
              <p className="text-xs font-medium text-ink-subtle mb-4">Appointment Summary</p>

              <div className="space-y-4 text-sm">
                <div className="pb-4 border-b border-hairline">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-ink">{activeService.name}</p>
                      <p className="text-xs text-ink-muted mt-0.5 capitalize">
                        {petType} · {formatPetSize(petSize)}
                      </p>
                    </div>
                    <span className="font-medium text-ink tabular-nums shrink-0">
                      {formatCurrency(activeService.prices[petSize])}
                    </span>
                  </div>
                </div>

                {selectedAddOns.length > 0 ? (
                  <div className="pb-4 border-b border-hairline space-y-2">
                    <p className="text-xs text-ink-subtle">Add-Ons</p>
                    {selectedAddOns.map((addon) => (
                      <div key={addon.id} className="flex items-center justify-between gap-3 text-ink-muted">
                        <span>{addon.name}</span>
                        <span className="tabular-nums text-ink">+{formatCurrency(addon.price)}</span>
                      </div>
                    ))}
                  </div>
                ) : null}

                <div className="pb-4 border-b border-hairline space-y-2.5 text-ink-muted">
                  <div className="flex justify-between gap-3">
                    <span>Stylist</span>
                    <span className="text-ink text-right">{selectedStylistLabel}</span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span>Date</span>
                    <span className="text-ink text-right tabular-nums">
                      {formatDisplayDate(selectedDate).replace(/,\s*\d{4}$/, '')}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span>Time</span>
                    <span className="text-ink text-right tabular-nums">
                      {timeSlot || 'Not selected yet'}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span>Est. Duration</span>
                    <span className="text-ink text-right tabular-nums">{totalDuration} min</span>
                  </div>
                </div>

                <div className="flex items-baseline justify-between pt-1">
                  <span className="text-sm font-medium text-ink">Estimated Total</span>
                  <span className="font-serif text-2xl text-ink tabular-nums">
                    {formatCurrency(totalPrice)}
                  </span>
                </div>
                <p className="text-xs text-ink-subtle leading-relaxed">
                  No upfront payment required. Free cancellation or rescheduling up to 12 hours before your visit.
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
