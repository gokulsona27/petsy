import type { BagItem, BookingRecord, OrderRecord } from '../data/petsyData';

const BOOKINGS_KEY = 'petsy_bookings_v1';
const BAG_KEY = 'petsy_bag_v1';
const ORDERS_KEY = 'petsy_orders_v1';

export function loadBookings(): BookingRecord[] {
  try {
    const raw = localStorage.getItem(BOOKINGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveBookings(bookings: BookingRecord[]): void {
  try {
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadBag(): BagItem[] {
  try {
    const raw = localStorage.getItem(BAG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveBag(items: BagItem[]): void {
  try {
    localStorage.setItem(BAG_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage errors
  }
}

export function loadOrders(): OrderRecord[] {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveOrders(orders: OrderRecord[]): void {
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  } catch {
    // Ignore storage errors
  }
}

export function generateReference(prefix: string): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${num}`;
}

function parseTimeToHoursMinutes(slot: string): { hours: number; minutes: number } {
  const match = slot.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return { hours: 10, minutes: 0 };
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const meridiem = match[3].toUpperCase();
  if (meridiem === 'PM' && hours < 12) hours += 12;
  if (meridiem === 'AM' && hours === 12) hours = 0;
  return { hours, minutes };
}

function formatIcsDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(date.getHours())}${pad(date.getMinutes())}00`;
}

export function downloadBookingIcs(booking: BookingRecord): void {
  const [year, month, day] = booking.date.split('-').map(Number);
  const { hours, minutes } = parseTimeToHoursMinutes(booking.timeSlot);
  const start = new Date(year, month - 1, day, hours, minutes);
  const end = new Date(start.getTime() + booking.durationMinutes * 60_000);

  const descriptionParts = [
    `Reference: ${booking.id}`,
    `Service: ${booking.serviceName}`,
    booking.addOnNames.length > 0 ? `Add-ons: ${booking.addOnNames.join(', ')}` : '',
    `Stylist: ${booking.stylistName}`,
    `Pet: ${booking.petName}${booking.petBreed ? ` (${booking.petBreed})` : ''}`,
    `Total estimate: $${booking.totalPrice}`,
  ].filter(Boolean);

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//petsy//Grooming Salon//EN',
    'BEGIN:VEVENT',
    `UID:${booking.id}@petsysalon.com`,
    `DTSTAMP:${formatIcsDate(new Date())}`,
    `DTSTART:${formatIcsDate(start)}`,
    `DTEND:${formatIcsDate(end)}`,
    `SUMMARY:petsy Grooming — ${booking.petName} (${booking.serviceName})`,
    `DESCRIPTION:${descriptionParts.join('\\n')}`,
    'LOCATION:214 Meadow Lane, Willowbrook',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `petsy-grooming-${booking.id}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
