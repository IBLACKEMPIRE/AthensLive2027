// Taxi fares and links to the taxi apps. The apps publish no live price feed, so fares are worked out from the regulated Greek tariff.
import { dist } from './geo.js';
export const AIRPORT = { lat: 37.9364, lon: 23.9445 }, CENTRE = { lat: 37.9779, lon: 23.7310 };
/** Official tariff since September 2026: €1.80 start, €0.90 a km by day, €1.25 from 00:00 to 05:00, €4 minimum, flat airport–centre fare. */
export const TARIFF = { start: 1.8, day: .9, night: 1.25, min: 4, flatDay: 50, flatNight: 65, airport: 4, seats: 4, src: 'https://www.fortunegreece.com/article/allazoun-oi-xreoseis-sta-taxi-sta-50-evro-to-aerodromio-kentro-athinas/' };
export const cars = n => Math.max(1, Math.ceil(n / TARIFF.seats));
/** Price range for one car. Roads are longer than a straight line, and waiting in traffic is charged too. */
export function fare(a, b, night = false) {
  const air = [a, b].filter(p => dist(p, AIRPORT) < 2500).length, mid = [a, b].some(p => dist(p, CENTRE) < 3500);
  if (air === 1 && mid) { const v = night ? TARIFF.flatNight : TARIFF.flatDay; return { lo: v, hi: v, flat: true }; }
  const km = dist(a, b) / 1000, rate = night ? TARIFF.night : TARIFF.day, at = k => TARIFF.start + k * rate + (air ? TARIFF.airport : 0);
  return { lo: Math.round(Math.max(TARIFF.min, at(km * 1.2))), hi: Math.round(Math.max(TARIFF.min + 2, at(km * 1.5) * 1.25)), flat: false };
}
const E = encodeURIComponent, spot = (k, p) => `&${k}[latitude]=${p.lat}&${k}[longitude]=${p.lon}&${k}[nickname]=${E(p.name)}`;
/** Uber's documented universal link: opens the app with the trip already filled in. */
export const uber = (from, to) => `https://m.uber.com/ul/?action=setPickup${from ? spot('pickup', from) : '&pickup=my_location'}${spot('dropoff', to)}`;
export const store = (ios, apple, play) => ios ? `https://apps.apple.com/app/id${apple}` : `https://play.google.com/store/apps/details?id=${play}`;
export const APPS = [
  { id: 'uber', name: 'Uber', apple: '368677368', play: 'com.ubercab', text: ['Opens with your destination filled in. You see the price before you order.', 'נפתחת עם היעד כבר מוזן. רואים מחיר לפני שמזמינים.', 'يفتح والوجهة معبأة. ترون السعر قبل الطلب.', 'Ανοίγει με τον προορισμό έτοιμο. Βλέπετε τιμή πριν την κλήση.'] },
  { id: 'bolt', name: 'Bolt', apple: '675033630', play: 'ee.mtakso.client', text: ['Shows an estimate first. Often has a code for new customers.', 'מציגה הערכת מחיר מראש. לעיתים יש קוד הנחה ללקוחות חדשים.', 'يعرض تقديراً مسبقاً. أحياناً يوجد رمز خصم للعملاء الجدد.', 'Δείχνει εκτίμηση πρώτα. Συχνά έχει κωδικό για νέους πελάτες.'] },
  { id: 'freenow', name: 'Freenow', apple: '357852748', play: 'taxi.android.client', text: ['Has Taxi XL for up to 9 people: one car for the whole family. Adds a small booking fee.', 'יש בה Taxi XL עד 9 נוסעים: רכב אחד לכל המשפחה. גובה עמלת הזמנה קטנה.', 'فيه Taxi XL حتى 9 ركاب: سيارة واحدة لكل العائلة. يضيف رسم حجز صغيراً.', 'Έχει Taxi XL έως 9 άτομα: ένα όχημα για όλους. Μικρή χρέωση κράτησης.'] },
];
