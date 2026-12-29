import { useState } from 'react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import {
  SHOP_PRODUCTS,
  STUDIO_INFO,
  formatCurrency,
  type BagItem,
  type OrderRecord,
} from '../data/petsyData';
import { generateReference } from '../utils/storage';

interface BagDrawerProps {
  open: boolean;
  items: BagItem[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onCompleteOrder: (order: OrderRecord) => void;
}

export function BagDrawer({
  open,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onCompleteOrder,
}: BagDrawerProps) {
  const [fulfillment, setFulfillment] = useState<'pickup' | 'delivery'>('pickup');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [completedOrder, setCompletedOrder] = useState<OrderRecord | null>(null);

  if (!open) return null;

  const detailedItems = items
    .map((item) => {
      const product = SHOP_PRODUCTS.find((p) => p.id === item.productId);
      return product ? { product, quantity: item.quantity } : null;
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const subtotal = detailedItems.reduce(
    (sum, entry) => sum + entry.product.price * entry.quantity,
    0
  );
  const freeDeliveryThreshold = 60;
  const deliveryFee =
    fulfillment === 'delivery' && subtotal < freeDeliveryThreshold && subtotal > 0 ? 6 : 0;
  const total = subtotal + deliveryFee;

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setError('Please enter your name for this reservation.');
      return;
    }
    if (customerPhone.replace(/\D/g, '').length < 7) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (fulfillment === 'delivery' && !address.trim()) {
      setError('Please provide your neighborhood delivery address.');
      return;
    }

    setError('');
    const order: OrderRecord = {
      id: generateReference('ORD'),
      items: detailedItems.map((entry) => ({
        productId: entry.product.id,
        name: entry.product.name,
        price: entry.product.price,
        quantity: entry.quantity,
      })),
      subtotal,
      fulfillment,
      deliveryFee,
      total,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      address: fulfillment === 'delivery' ? address.trim() : undefined,
      createdAt: new Date().toISOString(),
    };

    onCompleteOrder(order);
    setCompletedOrder(order);
    setCustomerName('');
    setCustomerPhone('');
    setAddress('');
  };

  const handleClose = () => {
    setCompletedOrder(null);
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bag-drawer-title"
    >
      <div
        className="fixed inset-0 bg-ink/35 backdrop-blur-[2px]"
        onClick={handleClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md bg-canvas h-full flex flex-col border-l border-hairline shadow-xl animate-drawer-in">
        <div className="px-6 py-5 border-b border-hairline flex items-center justify-between gap-4">
          <h2 id="bag-drawer-title" className="font-serif text-2xl font-normal text-ink">
            Shopping Bag
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close Shopping Bag"
            className="w-10 h-10 inline-flex items-center justify-center rounded-full text-ink hover:bg-blush transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {completedOrder ? (
            <div className="py-8 animate-soft-in">
              <div className="flex items-center gap-2.5 text-sage mb-3">
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                <span className="text-sm font-medium">Order Reserved · {completedOrder.id}</span>
              </div>
              <h3 className="font-serif text-2xl font-normal text-ink">
                Thank you, {completedOrder.customerName}.
              </h3>
              <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                {completedOrder.fulfillment === 'pickup'
                  ? `We’ll set your items aside at ${STUDIO_INFO.address} for easy pickup during store hours or at your grooming visit.`
                  : 'We’ll text you when our Willowbrook courier heads to your door. Pay comfortably on pickup or delivery.'}
              </p>

              <div className="mt-6 pt-5 border-t border-hairline space-y-2.5 text-sm">
                {completedOrder.items.map((item) => (
                  <div key={item.productId} className="flex justify-between gap-3">
                    <span className="text-ink-muted">
                      {item.quantity} × {item.name}
                    </span>
                    <span className="tabular-nums text-ink">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
                <div className="pt-3 border-t border-hairline flex justify-between font-medium text-ink">
                  <span>Total Due at {completedOrder.fulfillment === 'pickup' ? 'Pickup' : 'Delivery'}</span>
                  <span className="tabular-nums">{formatCurrency(completedOrder.total)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                className="mt-8 w-full py-3 text-sm font-medium text-white bg-clay hover:bg-clay-hover rounded-full transition-colors cursor-pointer"
              >
                Continue Browsing
              </button>
            </div>
          ) : detailedItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-9 h-9 text-ink-subtle/70 mb-4" aria-hidden="true" />
              <p className="font-serif text-xl text-ink">Your bag is empty</p>
              <p className="mt-2 text-sm text-ink-muted max-w-[28ch]">
                Add botanical washes, ceramic bowls, or small-batch treats to pick up at your next visit.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-6 px-6 py-2.5 text-sm font-medium text-ink bg-blush hover:bg-hairline rounded-full transition-colors cursor-pointer"
              >
                Browse Shop
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="divide-y divide-hairline border-b border-hairline">
                {detailedItems.map(({ product, quantity }) => (
                  <div key={product.id} className="py-4 first:pt-0 flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-ink">{product.name}</p>
                      <p className="text-xs text-ink-subtle mt-0.5">{product.sizeNote}</p>

                      <div className="mt-3 flex items-center gap-3">
                        <div className="inline-flex items-center border border-hairline-strong rounded-full bg-canvas-elevated">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${product.name}`}
                            onClick={() => onUpdateQuantity(product.id, -1)}
                            className="w-7 h-7 inline-flex items-center justify-center text-ink hover:text-clay cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-6 text-center text-xs font-medium tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${product.name}`}
                            onClick={() => onUpdateQuantity(product.id, 1)}
                            className="w-7 h-7 inline-flex items-center justify-center text-ink hover:text-clay cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          aria-label={`Remove ${product.name}`}
                          onClick={() => onRemoveItem(product.id)}
                          className="text-ink-subtle hover:text-clay p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <span className="text-sm font-medium text-ink tabular-nums shrink-0">
                      {formatCurrency(product.price * quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <form onSubmit={handleCheckout} noValidate className="space-y-4">
                <div>
                  <p className="text-xs font-medium text-ink mb-2">Fulfillment</p>
                  <div className="grid grid-cols-2 gap-2 p-1 bg-blush-soft rounded-xl border border-hairline">
                    <button
                      type="button"
                      onClick={() => setFulfillment('pickup')}
                      className={`py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                        fulfillment === 'pickup'
                          ? 'bg-canvas-elevated text-ink shadow-xs'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      In-Studio Pickup
                    </button>
                    <button
                      type="button"
                      onClick={() => setFulfillment('delivery')}
                      className={`py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                        fulfillment === 'delivery'
                          ? 'bg-canvas-elevated text-ink shadow-xs'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      Local Delivery
                    </button>
                  </div>
                  {fulfillment === 'delivery' ? (
                    <p className="mt-1.5 text-xs text-ink-subtle tabular-nums">
                      {subtotal >= freeDeliveryThreshold
                        ? 'Complimentary local delivery applied.'
                        : `Add ${formatCurrency(freeDeliveryThreshold - subtotal)} more for free delivery (otherwise $6).`}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="bag-name" className="block text-xs font-medium text-ink mb-1">
                    Full Name
                  </label>
                  <input
                    id="bag-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Sofia Lindholm"
                    className="w-full px-3.5 py-2 text-sm bg-canvas-elevated border border-hairline-strong rounded-xl text-ink placeholder:text-ink-subtle/70 focus:border-clay focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="bag-phone" className="block text-xs font-medium text-ink mb-1">
                    Phone Number
                  </label>
                  <input
                    id="bag-phone"
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="(503) 555-0148"
                    className="w-full px-3.5 py-2 text-sm bg-canvas-elevated border border-hairline-strong rounded-xl text-ink placeholder:text-ink-subtle/70 focus:border-clay focus:outline-none"
                  />
                </div>

                {fulfillment === 'delivery' ? (
                  <div>
                    <label htmlFor="bag-address" className="block text-xs font-medium text-ink mb-1">
                      Street Address
                    </label>
                    <input
                      id="bag-address"
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="118 Oakridge Ave, Willowbrook"
                      className="w-full px-3.5 py-2 text-sm bg-canvas-elevated border border-hairline-strong rounded-xl text-ink placeholder:text-ink-subtle/70 focus:border-clay focus:outline-none"
                    />
                  </div>
                ) : null}

                {error ? (
                  <p role="alert" className="text-xs text-clay font-medium">
                    {error}
                  </p>
                ) : null}

                <div className="pt-3 border-t border-hairline space-y-2 text-sm">
                  <div className="flex justify-between text-ink-muted">
                    <span>Subtotal</span>
                    <span className="tabular-nums">{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-ink-muted">
                    <span>{fulfillment === 'pickup' ? 'Pickup' : 'Local Delivery'}</span>
                    <span className="tabular-nums">
                      {deliveryFee === 0 ? 'Free' : formatCurrency(deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-hairline font-medium text-ink text-base">
                    <span>Total (Pay on Collection)</span>
                    <span className="tabular-nums">{formatCurrency(total)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 text-sm font-medium text-white bg-clay hover:bg-clay-hover rounded-full transition-colors cursor-pointer"
                >
                  Reserve Order · {formatCurrency(total)}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
