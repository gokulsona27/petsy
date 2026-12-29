import heroDogImg from '../assets/images/hero_petsy_dog_1798551840426.jpg';
import studioInteriorImg from '../assets/images/studio_petsy_interior_1798551840535.jpg';
import catGroomImg from '../assets/images/service_cat_groom_1798551843446.jpg';
import oatShampooImg from '../assets/images/product_oat_shampoo_1798551841073.jpg';
import ceramicBowlImg from '../assets/images/product_ceramic_bowl_1798551841132.jpg';
import linenBedImg from '../assets/images/product_linen_bed_1798551841995.jpg';

export type PetType = 'dog' | 'cat';
export type PetSize = 'small' | 'medium' | 'large';
export type ServiceFilter = 'all' | 'dog' | 'cat' | 'puppy';
export type ProductCategory = 'all' | 'bath' | 'home' | 'comfort';

export interface GroomingService {
  id: string;
  number: string;
  name: string;
  category: Exclude<ServiceFilter, 'all'>;
  petTypes: PetType[];
  durationMinutes: number;
  prices: Record<PetSize, number>;
  summary: string;
  includes: string[];
  featuredNote?: string;
}

export interface GroomingAddOn {
  id: string;
  name: string;
  durationMinutes: number;
  price: number;
  description: string;
}

export interface Stylist {
  id: string;
  name: string;
  role: string;
  specialty: string;
  experience: string;
  availableDays: number[]; // 0 = Sun, 1 = Mon, ... 6 = Sat
}

export interface ShopProduct {
  id: string;
  name: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  sizeNote: string;
  price: number;
  description: string;
  image?: string;
  alt?: string;
  stockNote: string;
}

export interface BookingRecord {
  id: string;
  petType: PetType;
  petSize: PetSize;
  serviceId: string;
  serviceName: string;
  addOnIds: string[];
  addOnNames: string[];
  stylistId: string;
  stylistName: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // HH:mm display label
  durationMinutes: number;
  totalPrice: number;
  petName: string;
  petBreed: string;
  petNotes: string;
  ownerName: string;
  ownerPhone: string;
  ownerEmail: string;
  createdAt: string;
}

export interface BagItem {
  productId: string;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  items: Array<{ productId: string; name: string; price: number; quantity: number }>;
  subtotal: number;
  fulfillment: 'pickup' | 'delivery';
  deliveryFee: number;
  total: number;
  customerName: string;
  customerPhone: string;
  address?: string;
  createdAt: string;
}

export const MEDIA = {
  heroDog: heroDogImg,
  studioInterior: studioInteriorImg,
  catGroom: catGroomImg,
  oatShampoo: oatShampooImg,
  ceramicBowl: ceramicBowlImg,
  linenBed: linenBedImg,
} as const;

export const STUDIO_INFO = {
  name: 'petsy',
  address: '214 Meadow Lane, Willowbrook',
  hoursShort: 'Tue – Sun, 9:00 AM – 6:30 PM',
  hoursDetail: 'Closed Mondays for deep cleaning',
  phone: '(503) 555-0194',
  email: 'hello@petsysalon.com',
};

export const GROOMING_SERVICES: GroomingService[] = [
  {
    id: 'full-groom',
    number: '01',
    name: 'Signature Full Groom',
    category: 'dog',
    petTypes: ['dog'],
    durationMinutes: 105,
    prices: { small: 68, medium: 86, large: 112 },
    summary: 'Complete coat styling, soothing oat bath, and calm hand-blow dry tailored to your dog’s coat type.',
    includes: ['Double botanical wash', 'Breed or teddy haircut', 'Sanitary & paw tidy', 'Nail trim & ear cleanse'],
    featuredNote: 'Most booked',
  },
  {
    id: 'bath-tidy',
    number: '02',
    name: 'Warm Bath & Face Tidy',
    category: 'dog',
    petTypes: ['dog'],
    durationMinutes: 65,
    prices: { small: 48, medium: 62, large: 82 },
    summary: 'An in-between refresh that lifts odor, softens dry skin, and trims around the eyes, paws, and tail.',
    includes: ['Chamomile soak', 'Quiet fluff dry', 'Eye & fringe trim', 'Paw balm massage'],
  },
  {
    id: 'cat-comfort-spa',
    number: '03',
    name: 'Cat Comfort Brush & Spa',
    category: 'cat',
    petTypes: ['cat'],
    durationMinutes: 75,
    prices: { small: 64, medium: 74, large: 88 },
    summary: 'Conducted in our hushed separate cat suite with gentle de-matting, waterless mist, or warm rinse options.',
    includes: ['Low-noise suite session', 'Full undercoat comb-out', 'Claw tip trim', 'Warm cloth ear & face wipe'],
    featuredNote: 'Quiet suite',
  },
  {
    id: 'puppy-intro',
    number: '04',
    name: 'Puppy First Salon Visit',
    category: 'puppy',
    petTypes: ['dog', 'cat'],
    durationMinutes: 45,
    prices: { small: 38, medium: 44, large: 52 },
    summary: 'A unhurried positive introduction for pets under 6 months to build lifelong confidence with grooming.',
    includes: ['Warm tearless bath', 'Low-airflow dry test', 'Paws & eye corners', 'Gentle brush introduction'],
  },
  {
    id: 'shed-control',
    number: '05',
    name: 'De-Shed & Coat Revival',
    category: 'dog',
    petTypes: ['dog', 'cat'],
    durationMinutes: 85,
    prices: { small: 56, medium: 74, large: 96 },
    summary: 'Rich omega mask and gentle carding brush-out designed to release loose seasonal undercoat safely.',
    includes: ['Warm towel compress', 'Deshedding coat mask', 'Undercoat carding', 'Nail filing & pad trim'],
  },
  {
    id: 'express-tidy',
    number: '06',
    name: 'Express Paw, Nail & Face',
    category: 'dog',
    petTypes: ['dog', 'cat'],
    durationMinutes: 25,
    prices: { small: 26, medium: 30, large: 34 },
    summary: 'A quick standing touch-up to keep paws neat, nails rounded, and vision clear between full appointments.',
    includes: ['Nail clip & smooth file', 'Pad fur neatening', 'Shea paw butter', 'Quick comb-through'],
  },
];

export const GROOMING_ADDONS: GroomingAddOn[] = [
  {
    id: 'blueberry-facial',
    name: 'Blueberry & Oat Facial',
    durationMinutes: 10,
    price: 12,
    description: 'Tear-free antioxidant cleanse that softens chin and eye-corner staining.',
  },
  {
    id: 'paw-balm',
    name: 'Warm Paw & Nose Balm',
    durationMinutes: 10,
    price: 10,
    description: 'Organic beeswax and shea butter wrap for dry pads and noses.',
  },
  {
    id: 'teeth-brush',
    name: 'Mint Botanical Teeth Brush',
    durationMinutes: 10,
    price: 14,
    description: 'Gentle enzymatic gel brushing with a soft single-use brush.',
  },
  {
    id: 'nail-file',
    name: 'Smooth Diamond Nail Filing',
    durationMinutes: 10,
    price: 9,
    description: 'Quiet rotary rounding so nails glide smoothly across hardwood floors.',
  },
];

export const STYLISTS: Stylist[] = [
  {
    id: 'maya',
    name: 'Maya Patel',
    role: 'Lead Stylist',
    specialty: 'Curly coats, poodles & teddy trims',
    experience: '8 yrs experience',
    availableDays: [2, 3, 4, 5, 6],
  },
  {
    id: 'claire',
    name: 'Claire Bennett',
    role: 'Senior Groomer',
    specialty: 'Sensitive dogs & puppy introductions',
    experience: '6 yrs experience',
    availableDays: [2, 3, 5, 6, 0],
  },
  {
    id: 'noah',
    name: 'Noah Lind',
    role: 'Feline & Coat Specialist',
    specialty: 'Quiet cat grooming & seasonal de-shed',
    experience: '7 yrs experience',
    availableDays: [3, 4, 5, 6, 0],
  },
];

export const TIME_SLOTS = [
  '09:00 AM',
  '10:30 AM',
  '12:00 PM',
  '01:30 PM',
  '03:00 PM',
  '04:30 PM',
];

export const SHOP_PRODUCTS: ShopProduct[] = [
  {
    id: 'oat-chamomile-wash',
    name: 'Oat & Chamomile Coat Wash',
    category: 'bath',
    categoryLabel: 'Bath & Care',
    sizeNote: '500 ml frosted glass',
    price: 28,
    description: 'Sulfate-free salon wash milled with colloidal oat, chamomile flower water, and gentle coconut cleansers.',
    image: MEDIA.oatShampoo,
    alt: 'Matte cream frosted pump bottle of oat and chamomile pet shampoo on a warm travertine slab beside dried chamomile and linen towel',
    stockNote: 'In stock',
  },
  {
    id: 'speckled-ceramic-bowls',
    name: 'Speckled Stoneware Bowl Duo',
    category: 'home',
    categoryLabel: 'Home & Bowls',
    sizeNote: 'Set of 2 · 650 ml each',
    price: 46,
    description: 'Wheel-thrown heavy ceramic food and water bowls glazed in warm ivory and muted sage so they stay put while eating.',
    image: MEDIA.ceramicBowl,
    alt: 'Pair of handmade speckled cream and muted sage ceramic pet bowls on a blush sandstone mat',
    stockNote: 'Small batch',
  },
  {
    id: 'braided-linen-bed',
    name: 'Braided Linen Nest Bed',
    category: 'comfort',
    categoryLabel: 'Comfort & Treats',
    sizeNote: 'Medium · 68 cm diameter',
    price: 94,
    description: 'Hand-braided dusty rose organic bolster surrounding a removable, machine-washable unbleached linen cushion.',
    image: MEDIA.linenBed,
    alt: 'Round braided dusty rose and oat linen pet bed with a cotton rope toy on pale oak flooring',
    stockNote: 'In stock',
  },
  {
    id: 'beechwood-brush',
    name: 'Beechwood Bristle & Pin Brush',
    category: 'bath',
    categoryLabel: 'Bath & Care',
    sizeNote: 'Double-sided · oiled wood',
    price: 24,
    description: 'Rounded natural pins for detangling paired with soft boar-free bristles to lift dust and distribute coat oils.',
    stockNote: 'In stock',
  },
  {
    id: 'shea-paw-balm',
    name: 'Calendula & Shea Paw Balm',
    category: 'bath',
    categoryLabel: 'Bath & Care',
    sizeNote: '60 g recyclable tin',
    price: 18,
    description: 'Fragrance-free protective salve brewed with calendula petals, raw shea butter, and cold-pressed jojoba oil.',
    stockNote: 'In stock',
  },
  {
    id: 'cotton-tug-rope',
    name: 'Unbleached Cotton Knot Toy',
    category: 'comfort',
    categoryLabel: 'Comfort & Treats',
    sizeNote: 'Hand-tied · 32 cm',
    price: 16,
    description: 'Dye-free twisted cotton tug crafted for gentle indoor fetch and soothing puppy teething.',
    stockNote: 'In stock',
  },
  {
    id: 'wild-salmon-bites',
    name: 'Freeze-Dried Wild Salmon Bites',
    category: 'comfort',
    categoryLabel: 'Comfort & Treats',
    sizeNote: '110 g resealable pouch',
    price: 19,
    description: 'Single-ingredient Alaskan salmon cubes gently freeze-dried to hold peak aroma for training rewards.',
    stockNote: 'In stock',
  },
  {
    id: 'linen-treat-mat',
    name: 'Woven Sandstone Feeding Mat',
    category: 'home',
    categoryLabel: 'Home & Bowls',
    sizeNote: '50 × 35 cm · washable',
    price: 32,
    description: 'Absorbent natural cotton-linen floor mat dyed in warm blush sand to catch splashes gracefully.',
    stockNote: 'In stock',
  },
  {
    id: 'waffle-drying-towel',
    name: 'Blush Waffle Drying Towel',
    category: 'home',
    categoryLabel: 'Home & Bowls',
    sizeNote: '100 × 65 cm · heavy cotton',
    price: 34,
    description: 'Plush quick-dry honeycomb weave towel identical to the warm wraps used in our bathing suite.',
    stockNote: 'In stock',
  },
];

export const CLIENT_STORIES = [
  {
    quote: 'Biscuit used to tremble every time we parked outside a groomer. At Petsy, Maya sat on the floor with him for five minutes first—he walked out calm, soft, and genuinely happy.',
    name: 'Hannah Alvarez',
    pet: 'Biscuit, Mini Goldendoodle',
    service: 'Signature Full Groom',
  },
  {
    quote: 'Finding a quiet suite specifically for cats changed everything. No barking in the next room, zero rushed handling, and Miso came home completely mat-free with neatly rounded claws.',
    name: 'David Okafor',
    pet: 'Miso, Cream British Shorthair',
    service: 'Cat Comfort Brush & Spa',
  },
  {
    quote: 'Booking online took less than a minute and our reminder dropped straight into my calendar. We also picked up the oat shampoo and stoneware bowls on our way out.',
    name: 'Sofia Lindholm',
    pet: 'Clover, Cavalier King Charles',
    service: 'Warm Bath & Face Tidy',
  },
];

export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(0)}`;
}

export function formatPetSize(size: PetSize): string {
  switch (size) {
    case 'small':
      return 'Small (under 20 lb)';
    case 'medium':
      return 'Medium (20–45 lb)';
    case 'large':
      return 'Large (45+ lb)';
  }
}

export function getUpcomingDates(count = 14): Array<{
  iso: string;
  weekday: string;
  dayNum: string;
  month: string;
  dayOfWeek: number;
  closed: boolean;
}> {
  const result = [];
  const base = new Date();
  // Start tomorrow for clean advance scheduling
  base.setDate(base.getDate() + 1);
  for (let i = 0; i < count; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const dayOfWeek = d.getDay();
    result.push({
      iso,
      weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNum: String(d.getDate()),
      month: d.toLocaleDateString('en-US', { month: 'short' }),
      dayOfWeek,
      closed: dayOfWeek === 1, // Closed Mondays
    });
  }
  return result;
}

export function formatDisplayDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dateObj = new Date(y, (m || 1) - 1, d || 1);
  return dateObj.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}
