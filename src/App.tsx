import { useCallback, useEffect, useState } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ServicesSection } from './components/ServicesSection';
import { BookingSection } from './components/BookingSection';
import { ShopSection } from './components/ShopSection';
import { StudioSection } from './components/StudioSection';
import { BookingsDrawer } from './components/BookingsDrawer';
import { BagDrawer } from './components/BagDrawer';
import { Footer } from './components/Footer';
import type {
  BagItem,
  BookingRecord,
  GroomingService,
  OrderRecord,
  PetType,
  ShopProduct,
} from './data/petsyData';
import {
  loadBag,
  loadBookings,
  loadOrders,
  saveBag,
  saveBookings,
  saveOrders,
} from './utils/storage';

export default function App() {
  const [bookings, setBookings] = useState<BookingRecord[]>(() => loadBookings());
  const [bag, setBag] = useState<BagItem[]>(() => loadBag());
  const [orders, setOrders] = useState<OrderRecord[]>(() => loadOrders());

  const [bookingsOpen, setBookingsOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);

  const [preselectedServiceId, setPreselectedServiceId] = useState<string | null>(null);
  const [preselectedPetType, setPreselectedPetType] = useState<PetType | null>(null);

  useEffect(() => {
    saveBookings(bookings);
  }, [bookings]);

  useEffect(() => {
    saveBag(bag);
  }, [bag]);

  useEffect(() => {
    saveOrders(orders);
  }, [orders]);

  // Close slide-over drawers on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setBookingsOpen(false);
        setBagOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const scrollToBooking = useCallback(() => {
    const el = document.getElementById('booking');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSelectService = useCallback(
    (service: GroomingService) => {
      setPreselectedServiceId(service.id);
      setPreselectedPetType(service.petTypes[0]);
      scrollToBooking();
    },
    [scrollToBooking]
  );

  const handleClearPreselect = useCallback(() => {
    setPreselectedServiceId(null);
    setPreselectedPetType(null);
  }, []);

  const handleCreateBooking = useCallback((booking: BookingRecord) => {
    setBookings((prev) => [booking, ...prev]);
  }, []);

  const handleCancelBooking = useCallback((id: string) => {
    setBookings((prev) => prev.filter((b) => b.id !== id));
  }, []);

  const handleRescheduleBooking = useCallback(
    (id: string, nextDate: string, nextTimeSlot: string) => {
      setBookings((prev) =>
        prev.map((b) =>
          b.id === id ? { ...b, date: nextDate, timeSlot: nextTimeSlot } : b
        )
      );
    },
    []
  );

  const handleAddToBag = useCallback((product: ShopProduct) => {
    setBag((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { productId: product.id, quantity: 1 }];
    });
  }, []);

  const handleUpdateQuantity = useCallback((productId: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((productId: string) => {
    setBag((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const handleCompleteOrder = useCallback((order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setBag([]);
  }, []);

  const bagCount = bag.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <Header
        bookingCount={bookings.length}
        onOpenBookings={() => setBookingsOpen(true)}
        onNavigateBooking={scrollToBooking}
      />

      <main className="flex-1">
        <Hero onBookNow={scrollToBooking} />

        <ServicesSection onSelectService={handleSelectService} />

        <BookingSection
          preselectedServiceId={preselectedServiceId}
          preselectedPetType={preselectedPetType}
          existingBookings={bookings}
          onCreateBooking={handleCreateBooking}
          onOpenMyBookings={() => setBookingsOpen(true)}
          onClearPreselect={handleClearPreselect}
        />

        <ShopSection
          bagCount={bagCount}
          onAddToBag={handleAddToBag}
          onOpenBag={() => setBagOpen(true)}
        />

        <StudioSection />
      </main>

      <Footer
        onOpenBookings={() => setBookingsOpen(true)}
        onBookNow={scrollToBooking}
      />

      <BookingsDrawer
        open={bookingsOpen}
        bookings={bookings}
        onClose={() => setBookingsOpen(false)}
        onCancelBooking={handleCancelBooking}
        onRescheduleBooking={handleRescheduleBooking}
        onStartNewBooking={scrollToBooking}
      />

      <BagDrawer
        open={bagOpen}
        items={bag}
        onClose={() => setBagOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onCompleteOrder={handleCompleteOrder}
      />
    </div>
  );
}
