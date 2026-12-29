import { useState } from 'react';
import { Plus, ShoppingBag, Check } from 'lucide-react';
import {
  SHOP_PRODUCTS,
  formatCurrency,
  type ProductCategory,
  type ShopProduct,
} from '../data/petsyData';
import { SafeImage } from './SafeImage';

interface ShopSectionProps {
  bagCount: number;
  onAddToBag: (product: ShopProduct) => void;
  onOpenBag: () => void;
}

const CATEGORIES: Array<{ value: ProductCategory; label: string }> = [
  { value: 'all', label: 'All Goods' },
  { value: 'bath', label: 'Bath & Care' },
  { value: 'home', label: 'Home & Bowls' },
  { value: 'comfort', label: 'Comfort & Treats' },
];

export function ShopSection({ bagCount, onAddToBag, onOpenBag }: ShopSectionProps) {
  const [category, setCategory] = useState<ProductCategory>('all');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const visibleProducts = SHOP_PRODUCTS.filter(
    (p) => category === 'all' || p.category === category
  );
  const photoProducts = visibleProducts.filter((p) => Boolean(p.image));
  const shelfProducts = visibleProducts.filter((p) => !p.image);

  const handleAdd = (product: ShopProduct) => {
    onAddToBag(product);
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1200);
  };

  return (
    <section id="shop" className="border-b border-hairline bg-canvas">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-20 lg:py-24">
        {/* Header + Filter + Inline Shopping Bag Trigger */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-hairline">
          <div className="max-w-xl">
            <p className="text-sm text-ink-subtle mb-2.5">petsy Boutique</p>
            <h2 className="font-serif font-normal text-3xl md:text-4xl text-ink tracking-[-0.015em]">
              Calm daily essentials for home.
            </h2>
          </div>

          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4">
            <div
              role="tablist"
              aria-label="Filter shop products"
              className="inline-flex items-center gap-1 p-1 bg-blush rounded-full overflow-x-auto max-w-full"
            >
              {CATEGORIES.map((cat) => {
                const active = category === cat.value;
                return (
                  <button
                    key={cat.value}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(cat.value)}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-canvas-elevated text-ink shadow-xs'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onOpenBag}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-ink border border-hairline-strong hover:border-clay rounded-full bg-canvas-elevated transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              Bag ({bagCount})
            </button>
          </div>
        </div>

        {/* Flagship 3-column studio photography cards */}
        {photoProducts.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-7 lg:gap-8">
            {photoProducts.map((product) => {
              const added = justAddedId === product.id;
              return (
                <article
                  key={product.id}
                  className="flex flex-col h-full group"
                >
                  <div className="aspect-[4/3] rounded-[20px] overflow-hidden bg-blush mb-4 transition-transform duration-200 group-hover:-translate-y-0.5">
                    <SafeImage
                      src={product.image ?? ''}
                      alt={product.alt ?? product.name}
                      fallbackLabel={product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <p className="text-xs text-ink-subtle">
                    {product.categoryLabel} <span aria-hidden="true">·</span> {product.stockNote}
                  </p>

                  <div className="mt-1 flex items-baseline justify-between gap-3">
                    <h3 className="font-serif text-xl font-normal text-ink">
                      {product.name}
                    </h3>
                    <span className="text-[15px] font-medium text-ink tabular-nums shrink-0">
                      {formatCurrency(product.price)}
                    </span>
                  </div>

                  <p className="mt-2 text-sm text-ink-muted leading-relaxed flex-1">
                    {product.description}
                  </p>

                  <div className="mt-4 pt-3 border-t border-hairline flex items-center justify-between gap-3">
                    <span className="text-xs text-ink-subtle">{product.sizeNote}</span>
                    <button
                      type="button"
                      onClick={() => handleAdd(product)}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        added
                          ? 'bg-sage text-white'
                          : 'bg-blush-soft text-ink hover:bg-clay hover:text-white'
                      }`}
                    >
                      {added ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          Added
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          Add to Bag
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : null}

        {/* Hairline-divided small-batch apothecary list */}
        {shelfProducts.length > 0 ? (
          <div className="mt-14 pt-10 border-t border-hairline">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
              <h3 className="font-serif text-2xl font-normal text-ink">
                Small-batch apothecary &amp; pantry
              </h3>
              <p className="text-xs text-ink-subtle">
                Available for pickup at your grooming visit or local delivery
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 divide-y divide-hairline border-y border-hairline md:border-b-0">
              {shelfProducts.map((product) => {
                const added = justAddedId === product.id;
                return (
                  <div
                    key={product.id}
                    className="py-5 flex items-start justify-between gap-4 md:border-b md:border-hairline"
                  >
                    <div className="min-w-0">
                      <p className="text-xs text-ink-subtle">
                        {product.categoryLabel} <span aria-hidden="true">·</span> {product.sizeNote}
                      </p>
                      <h4 className="mt-1 font-medium text-base text-ink">{product.name}</h4>
                      <p className="mt-1 text-sm text-ink-muted leading-relaxed">
                        {product.description}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-2.5 shrink-0">
                      <span className="text-sm font-medium text-ink tabular-nums">
                        {formatCurrency(product.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAdd(product)}
                        className={`inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          added
                            ? 'bg-sage text-white'
                            : 'bg-blush-soft text-ink hover:bg-clay hover:text-white'
                        }`}
                      >
                        {added ? (
                          <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            Added
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            Add
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
