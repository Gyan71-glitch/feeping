import { BusinessVertical } from './types';

export interface VerticalConfig {
  id: BusinessVertical;
  slug: string;
  name: string;
  shortName: string;
  unitLabel: string;
  unitPlaceholder: string;
  defaultBizName: string;
  heroHeadline: string;
  heroSubheadline: string;
  typicalFee: number;
  painPoints: string[];
  faqs: { q: string; a: string }[];
  sampleMembers: Array<{
    name: string;
    phone: string;
    unit: string;
    feeAmount: number;
    dueDay: number;
    paidRatio?: boolean;
  }>;
}

export const VERTICALS: Record<BusinessVertical, VerticalConfig> = {
  pg: {
    id: 'pg',
    slug: 'pg-hostel',
    name: 'PG & Hostel Rent',
    shortName: 'PG / Hostel',
    unitLabel: 'Room / Bed',
    unitPlaceholder: 'Room 204 - Bed B',
    defaultBizName: 'Shree Sai Residency PG',
    heroHeadline: 'Collect PG & Hostel rent on time via UPI — zero commission.',
    heroSubheadline:
      'Replace messy registers and WhatsApp payment screenshots. Send amount-locked UPI QRs, 1-tap Hindi/English reminders, and instant rent receipts.',
    typicalFee: 6500,
    painPoints: [
      'Tenants send partial amounts on static QR codes instead of exact room rent + electricity.',
      'Chasing 30–80 beds on the 5th of every month wastes 4+ hours on WhatsApp.',
      'Hard to verify who paid when parents transfer rent from a different UPI ID.',
    ],
    faqs: [
      {
        q: 'Does FeePing charge any percentage on PG rent?',
        a: 'Zero percent. Money goes directly from tenant GPay/PhonePe/Paytm to your bank via NPCI UPI.',
      },
      {
        q: 'Can I send reminders in Hindi or Hinglish?',
        a: 'Yes — 1-tap templates in English, Hinglish, and Hindi (Devanagari) with the exact room number and payment link.',
      },
    ],
    sampleMembers: [
      { name: 'Aarav Sharma', phone: '9876543210', unit: 'Room 101 - Bed A', feeAmount: 7500, dueDay: 5, paidRatio: true },
      { name: 'Rohan Verma', phone: '9820112233', unit: 'Room 104 - Bed B', feeAmount: 6500, dueDay: 5, paidRatio: false },
      { name: 'Karan Mehta', phone: '9765432109', unit: 'Room 202 - Single', feeAmount: 9500, dueDay: 3, paidRatio: false },
      { name: 'Vivek Gupta', phone: '9811223344', unit: 'Room 205 - Bed A', feeAmount: 6500, dueDay: 10, paidRatio: true },
    ],
  },
  library: {
    id: 'library',
    slug: 'reading-library',
    name: 'Reading Library & Study Hall',
    shortName: 'Library / Study Hall',
    unitLabel: 'Seat & Shift',
    unitPlaceholder: 'Seat 14 (Full Day)',
    defaultBizName: 'Sankalp Study Library',
    heroHeadline: 'Seat-wise fee tracking & UPI reminders for Reading Libraries.',
    heroSubheadline:
      'Know which seat is paid, pending, or overdue in 5 seconds. Send seat-specific UPI links and digital receipts straight to students on WhatsApp.',
    typicalFee: 1200,
    painPoints: [
      'Morning, afternoon, and full-day shifts make register tracking confusing.',
      'Students delay ₹800–₹1,500 monthly renewals until reminded individually.',
      'Manual paper receipts get lost when students ask for renewal proof.',
    ],
    faqs: [
      {
        q: 'Can I track reserved seat numbers and shifts?',
        a: 'Yes, every student row tracks their exact Seat & Shift (e.g., Seat 14 - Morning) and prints it on the PDF receipt.',
      },
      {
        q: 'How fast can I add 100+ library students?',
        a: 'Paste your Excel/Google Sheet as CSV into the Import tab and load everyone in under 30 seconds.',
      },
    ],
    sampleMembers: [
      { name: 'Priya Singh', phone: '9910223344', unit: 'Seat 07 (Full Day)', feeAmount: 1500, dueDay: 5, paidRatio: true },
      { name: 'Aman Yadav', phone: '9899112233', unit: 'Seat 12 (Morning)', feeAmount: 900, dueDay: 4, paidRatio: false },
      { name: 'Neha Kumari', phone: '9871234560', unit: 'Seat 19 (Reserved AC)', feeAmount: 1800, dueDay: 2, paidRatio: false },
      { name: 'Harsh Tiwari', phone: '9711223355', unit: 'Seat 24 (Evening)', feeAmount: 1000, dueDay: 10, paidRatio: true },
    ],
  },
  gym: {
    id: 'gym',
    slug: 'gym-fitness',
    name: 'Gym & Fitness Studio',
    shortName: 'Gym / Fitness',
    unitLabel: 'Plan / Batch',
    unitPlaceholder: 'Monthly Strength',
    defaultBizName: 'IronCore Fitness Club',
    heroHeadline: 'Stop losing gym renewals — collect fees via 1-tap UPI.',
    heroSubheadline:
      'Track active, pending, and overdue memberships without expensive ₹15,000/yr gym software. Send instant UPI payment slips on WhatsApp.',
    typicalFee: 1500,
    painPoints: [
      'Members keep working out past their renewal date because nobody tracks due dates daily.',
      'Heavy gym ERP software is bloated and expensive for independent gyms.',
      'Members ask for proper GST-ready or branded receipts for corporate fitness claims.',
    ],
    faqs: [
      {
        q: 'Do I need to install an app on my phone?',
        a: 'No. FeePing runs in any mobile or desktop browser and works offline with local backup.',
      },
      {
        q: 'Can members pay with GPay, PhonePe, or Paytm?',
        a: 'Yes! Your amount-locked UPI QR and /pay link open directly in any Indian UPI app.',
      },
    ],
    sampleMembers: [
      { name: 'Siddharth Nair', phone: '9845012345', unit: 'Strength + Cardio', feeAmount: 1800, dueDay: 5, paidRatio: true },
      { name: 'Ankit Chauhan', phone: '9818765432', unit: 'Morning Batch', feeAmount: 1200, dueDay: 3, paidRatio: false },
      { name: 'Meera Joshi', phone: '9822334455', unit: 'Personal Training', feeAmount: 4500, dueDay: 5, paidRatio: false },
      { name: 'Kabir Malhotra', phone: '9810998877', unit: 'Quarterly Plan', feeAmount: 3600, dueDay: 12, paidRatio: true },
    ],
  },
  tuition: {
    id: 'tuition',
    slug: 'coaching-tuition',
    name: 'Coaching & Tuition Classes',
    shortName: 'Coaching / Tuition',
    unitLabel: 'Batch / Class',
    unitPlaceholder: 'Class 12 Maths (5 PM)',
    defaultBizName: 'Vidya Coaching Classes',
    heroHeadline: 'Polite WhatsApp fee reminders & receipts for Parents.',
    heroSubheadline:
      'Teachers shouldn’t feel awkward asking parents for monthly tuition fees. Send respectful Hindi/English WhatsApp links and instant receipts.',
    typicalFee: 2000,
    painPoints: [
      'Teachers hate chasing parents awkwardly on calls for monthly tuition fees.',
      'Parents ask for itemized receipts at year-end or for multiple siblings.',
      'Managing different fee amounts per batch gets messy in notebooks.',
    ],
    faqs: [
      {
        q: 'Can parents pay directly from the WhatsApp message?',
        a: 'Yes. Each reminder includes a direct FeePing /pay link showing student name, batch, month, and exact UPI QR.',
      },
      {
        q: 'Is there any monthly subscription?',
        a: 'Free up to 10 students forever. Pro is a single ₹499 one-time unlock for unlimited students.',
      },
    ],
    sampleMembers: [
      { name: 'Ananya Kulkarni', phone: '9823011223', unit: 'Class 10 Science', feeAmount: 2200, dueDay: 5, paidRatio: true },
      { name: 'Devansh Patel', phone: '9898112233', unit: 'Class 12 Physics', feeAmount: 2800, dueDay: 4, paidRatio: false },
      { name: 'Riya Bansal', phone: '9811445566', unit: 'JEE Foundation', feeAmount: 3500, dueDay: 5, paidRatio: false },
      { name: 'Samarth Jain', phone: '9755667788', unit: 'Class 9 Maths', feeAmount: 1800, dueDay: 10, paidRatio: true },
    ],
  },
  tiffin: {
    id: 'tiffin',
    slug: 'tiffin-service',
    name: 'Home Tiffin & Mess',
    shortName: 'Tiffin / Mess',
    unitLabel: 'Meal Plan',
    unitPlaceholder: 'Lunch + Dinner (Veg)',
    defaultBizName: 'Annapurna Home Tiffin',
    heroHeadline: 'Collect monthly mess & tiffin bills in 1 click via UPI.',
    heroSubheadline:
      'Track every customer’s tiffin plan, send polite Hindi/Hinglish WhatsApp bills, and avoid awkward payment delays.',
    typicalFee: 3200,
    painPoints: [
      'Monthly tiffin payments slip by 10–15 days when customers forget.',
      'Tracking who has 1-time vs 2-time tiffin plans in notebooks causes billing mistakes.',
    ],
    faqs: [
      {
        q: 'Can I customize the payment amount per customer?',
        a: 'Yes, each member has their own fee amount and due date.',
      },
    ],
    sampleMembers: [
      { name: 'Nikhil Rao', phone: '9880112233', unit: '2-Time Veg Tiffin', feeAmount: 3400, dueDay: 5, paidRatio: true },
      { name: 'Pooja Nair', phone: '9845667788', unit: 'Office Lunch Plan', feeAmount: 2100, dueDay: 3, paidRatio: false },
      { name: 'Gaurav Saxena', phone: '9911887766', unit: 'Full Thali + Curd', feeAmount: 3800, dueDay: 5, paidRatio: false },
    ],
  },
};

export const SEO_VERTICAL_SLUGS = [
  'pg-hostel',
  'reading-library',
  'gym-fitness',
  'coaching-tuition',
] as const;

export function getVerticalBySlug(slug: string): VerticalConfig | null {
  const found = Object.values(VERTICALS).find((v) => v.slug === slug);
  return found ?? null;
}

export function isBusinessVertical(val: string | null | undefined): val is BusinessVertical {
  return Boolean(val && val in VERTICALS);
}
