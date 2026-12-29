// Default content. Holds no names, bookings or prices belonging to any traveller.
// Text arrays are [English, Hebrew, Arabic, Greek]. Coordinates are WGS84 and mark the place, not a specific gate.
export const TRIP = { start: '2026-12-29', end: '2027-01-04', tz: 'Europe/Athens' };
/** Photo and headline for each day. */
export const DAYS = {
  '2026-12-29': ['syntagma', ['Hello, Athens!', 'שלום, אתונה!', 'مرحباً أثينا!', 'Γεια σου, Αθήνα!']],
  '2026-12-30': ['xmas-village', ['Christmas markets day', 'יום של שוקי חג מולד', 'يوم أسواق الميلاد', 'Ημέρα χριστουγεννιάτικων αγορών']],
  '2026-12-31': ['xmas-square', ['New Year’s Eve', 'ערב השנה החדשה', 'ليلة رأس السنة', 'Παραμονή Πρωτοχρονιάς']],
  '2027-01-01': ['xmas-factory', ['Sweets and Christmas Factory', 'מתוקים ומפעל חג המולד', 'حلويات وChristmas Factory', 'Γλυκά και Christmas Factory']],
  '2027-01-02': ['zoo', ['Animals and lights', 'חיות ואורות', 'حيوانات وأضواء', 'Ζώα και φώτα']],
  '2027-01-03': ['flisvos', ['Views, sea and skating', 'נוף, ים והחלקה', 'إطلالات وبحر وتزلج', 'Θέα, θάλασσα και πατινάζ']],
  '2027-01-04': ['airport', ['Time to fly home', 'חוזרים הביתה', 'العودة إلى البيت', 'Ώρα για το σπίτι']],
};
/** Photos that set a mood instead of showing the exact place. */
import { fillMeals } from './meals.js';
export const MOOD = ['xmas-village', 'xmas-park'];
export const DATES = ['2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04'];

export const PLACES = [
  { id: 'acropolis-museum', icon: 'amphora', lat: 37.9685, lon: 23.7285, name: ['Acropolis Museum', 'מוזיאון האקרופוליס', 'متحف الأكروبوليس', 'Μουσείο Ακρόπολης'],
    info: ['Mon–Thu 09:00–17:00, Fri 09:00–22:00, Sat–Sun 09:00–20:00. 31 December until 15:00. Closed 1 January. Separate €20 ticket.', 'שני–חמישי 09:00–17:00, שישי 09:00–22:00, שבת–ראשון 09:00–20:00. ב־31 בדצמבר עד 15:00. סגור ב־1 בינואר. כרטיס נפרד: €20.', 'الاثنين–الخميس 09:00–17:00، الجمعة 09:00–22:00، السبت–الأحد 09:00–20:00. في 31 ديسمبر حتى 15:00. مغلق في 1 يناير. تذكرة منفصلة ‎€20.', 'Δευ–Πέμ 09:00–17:00, Παρ 09:00–22:00, Σαβ–Κυρ 09:00–20:00. 31/12 έως 15:00. Κλειστά 1/1. Ξεχωριστό εισιτήριο €20.'],
    url: 'https://www.theacropolismuseum.gr/en', src: 'https://greekcitytimes.com/2026/12/16/acropolis-museum-festive-christmas/' },
  { id: 'plaka', icon: 'house', lat: 37.9726, lon: 23.7303, name: ['Plaka', 'פלאקה', 'بلاكا', 'Πλάκα'],
    info: ['The old quarter below the Acropolis, with tavernas and small shops. Many lanes have steps and uneven stone.', 'הרובע העתיק למרגלות האקרופוליס, עם טברנות וחנויות קטנות. בסמטאות רבות יש מדרגות ואבן לא ישרה.', 'الحي القديم أسفل الأكروبوليس، فيه مطاعم ومتاجر صغيرة. في كثير من الأزقة درج وحجارة غير مستوية.', 'Η παλιά συνοικία κάτω από την Ακρόπολη, με ταβέρνες και μαγαζιά. Πολλά στενά έχουν σκαλιά.'] },
  { id: 'syntagma', icon: 'tree-pine', lat: 37.9755, lon: 23.7348, name: ['Syntagma Square', 'כיכר סינטגמה', 'ساحة سينتاغما', 'Πλατεία Συντάγματος'],
    info: ['The city’s Christmas tree and the free New Year’s Eve concert are here. Metro lines 2 and 3.', 'כאן עץ חג המולד של העיר וקונצרט ערב השנה החדשה, בכניסה חופשית. מטרו קווים 2 ו־3.', 'هنا شجرة الميلاد وحفل ليلة رأس السنة المجاني. المترو خطا 2 و3.', 'Το χριστουγεννιάτικο δέντρο και η δωρεάν συναυλία της Πρωτοχρονιάς. Μετρό γραμμές 2 και 3.'], src: 'https://insightsgreece.com/best-festive-performances-athens-december-2026/' },
  { id: 'ermou', icon: 'shopping-bag', lat: 37.9766, lon: 23.7300, name: ['Ermou Street', 'רחוב ארמו', 'شارع إرمو', 'Οδός Ερμού'],
    info: ['Pedestrian shopping street from Syntagma to Monastiraki. Many shops close early on 31 December and are advised to stay shut on 1 and 2 January.', 'מדרחוב קניות מסינטגמה עד מונסטיראקי. חנויות רבות נסגרות מוקדם ב־31 בדצמבר והמלצת איגוד הסוחרים היא לסגור גם ב־1 וגם ב־2 בינואר.', 'شارع تسوق للمشاة من سينتاغما إلى موناستيراكي. تغلق متاجر كثيرة مبكراً في 31 ديسمبر ويُنصح بإغلاقها في 1 و2 يناير.', 'Πεζόδρομος αγορών από Σύνταγμα έως Μοναστηράκι. Πολλά καταστήματα κλείνουν νωρίς 31/12 και προτείνεται να μείνουν κλειστά 1 και 2/1.'] },
  { id: 'monastiraki', icon: 'store', lat: 37.9761, lon: 23.7257, name: ['Monastiraki', 'מונסטיראקי', 'موناستيراكي', 'Μοναστηράκι'],
    info: ['Market streets and a busy square. Keep phones and wallets zipped away in crowds. Metro lines 1 and 3.', 'רחובות שוק וכיכר הומה. שמרו טלפונים וארנקים בתיק סגור. מטרו קווים 1 ו־3.', 'شوارع سوق وساحة مزدحمة. أبقوا الهواتف والمحافظ في حقيبة مغلقة. المترو خطا 1 و3.', 'Αγορά και πολυσύχναστη πλατεία. Προσοχή στα προσωπικά αντικείμενα. Μετρό γραμμές 1 και 3.'] },
  { id: 'little-kook', icon: 'cake-slice', lat: 37.9777, lon: 23.7243, name: ['Little Kook', 'ליטל קוק', 'ليتل كوك', 'Little Kook'],
    info: ['Fairy-tale dessert café at Karaiskaki 17. Listed hours 09:00–00:00. Expect a queue. +30 210 321 4144', 'קפה קינוחים בסגנון אגדות, קראיסקאקי 17. שעות מפורסמות 09:00–00:00. צפוי תור. ‎+30 210 321 4144', 'مقهى حلويات بأجواء خيالية، Karaiskaki 17. الساعات المعلنة 09:00–00:00. توقعوا طابوراً. ‎+30 210 321 4144', 'Παραμυθένιο καφέ, Καραϊσκάκη 17. Ώρες 09:00–00:00. Αναμένεται ουρά. +30 210 321 4144'], url: 'https://littlekook.gr', src: 'https://littlekook.gr/visit-us-contact/' },
  { id: 'national-garden', icon: 'trees', lat: 37.9735, lon: 23.7373, name: ['National Garden', 'הגן הלאומי', 'الحديقة الوطنية', 'Εθνικός Κήπος'],
    info: ['Free, shady park beside Syntagma. It closes around sunset.', 'פארק מוצל בכניסה חופשית ליד סינטגמה. נסגר בסביבות השקיעה.', 'حديقة مظللة ومجانية بجوار سينتاغما. تغلق قرب الغروب.', 'Δωρεάν πάρκο δίπλα στο Σύνταγμα. Κλείνει γύρω στη δύση.'] },
  { id: 'stadium', icon: 'medal', lat: 37.9683, lon: 23.7411, name: ['Panathenaic Stadium', 'האצטדיון הפנאתנאי', 'الملعب الباناثينايكي', 'Παναθηναϊκό Στάδιο'],
    info: ['Open 08:00–17:00 in winter. €12 with audio guide, children under 6 free. Closed 1 January.', 'בחורף 08:00–17:00. €12 כולל מדריך קולי, חינם עד גיל 6. סגור ב־1 בינואר.', 'شتاءً 08:00–17:00. ‎€12 مع دليل صوتي، ومجاناً لمن دون 6 سنوات. مغلق في 1 يناير.', 'Χειμώνας 08:00–17:00. €12 με ηχητική ξενάγηση, δωρεάν κάτω των 6. Κλειστά 1/1.'], url: 'https://www.panathenaicstadium.gr/en/', src: 'https://vacatis.com/panathenaic-stadium' },
  { id: 'flisvos', icon: 'sailboat', lat: 37.9318, lon: 23.6846, name: ['Flisvos Marina', 'מרינה פליסבוס', 'مارينا فليسفوس', 'Μαρίνα Φλοίσβου'],
    info: ['Seafront walk with cafés and a playground nearby. The coastal tram stops here; holiday timetable on 1 January.', 'טיילת לחוף הים עם בתי קפה וגן שעשועים בקרבת מקום. הטראם עוצר כאן; ב־1 בינואר לוח זמנים של חג.', 'ممشى بحري مع مقاهٍ وملعب أطفال قريب. يتوقف الترام هنا؛ جدول العطلة في 1 يناير.', 'Παραλιακός περίπατος με καφέ και παιδική χαρά. Στάση τραμ· εορταστικά δρομολόγια 1/1.'] },
  { id: 'zoo', icon: 'paw-print', lat: 37.9812, lon: 23.9074, name: ['Attica Zoological Park', 'גן החיות של אטיקה', 'حديقة حيوان أتيكا', 'Αττικό Ζωολογικό Πάρκο'],
    info: ['Open every day of the year from 09:00 until sunset. In Spata near the airport, so plan a taxi or car. +30 210 663 4724', 'פתוח בכל ימות השנה מ־09:00 עד השקיעה. בספאטה ליד שדה התעופה, תכננו מונית או רכב. ‎+30 210 663 4724', 'مفتوحة كل أيام السنة من 09:00 حتى الغروب. في سباتا قرب المطار، فخططوا لتاكسي أو سيارة. ‎+30 210 663 4724', 'Ανοιχτά όλο τον χρόνο 09:00 έως τη δύση. Στα Σπάτα, κοντά στο αεροδρόμιο. +30 210 663 4724'], url: 'https://atticapark.com/en/', src: 'https://atticapark.com/en/azp-access' },
  { id: 'lycabettus', icon: 'mountain', lat: 37.9819, lon: 23.7431, name: ['Lycabettus Hill', 'גבעת ליקביטוס', 'تلة ليكابيتوس', 'Λυκαβηττός'],
    info: ['Highest viewpoint in the centre. The cable car leaves Kolonaki from 09:00, about every 30 minutes: €13 return, €10 one way.', 'התצפית הגבוהה ביותר במרכז. הרכבל יוצא מקולונאקי מ־09:00, כל 30 דקות בערך: €13 הלוך ושוב, €10 לכיוון.', 'أعلى نقطة مشاهدة في الوسط. ينطلق التلفريك من كولوناكي من 09:00 كل 30 دقيقة تقريباً: ‎€13 ذهاباً وإياباً، ‎€10 باتجاه واحد.', 'Η ψηλότερη θέα του κέντρου. Τελεφερίκ από Κολωνάκι από 09:00, περίπου ανά 30 λεπτά: €13 με επιστροφή, €10 απλό.'], url: 'https://www.orizonteslycabettus.gr/en/information-en/access', src: 'https://www.orizonteslycabettus.gr/en/information-en/access' },
  { id: 'snfcc', icon: 'snowflake', lat: 37.9397, lon: 23.6917, name: ['SNFCC and ice rink', 'מרכז סטאברוס ניארכוס ומחליקיים', 'مركز نيارخوس وحلبة التزلج', 'ΚΠΙΣΝ και παγοδρόμιο'],
    info: ['Free Christmas park with light displays. Ice rink daily 10:00–22:00 until 7 January, free, ages 5 and up, weather permitting; book online if you can. Live piano at the rink 17:00–19:00 on 2, 3 and 4 January.', 'פארק חג מולד חינם עם מיצגי אור. משטח החלקה מדי יום 10:00–22:00 עד 7 בינואר, חינם, מגיל 5, בכפוף למזג האוויר; כדאי להזמין באתר. פסנתר חי ליד המשטח 17:00–19:00 ב־2, 3 ו־4 בינואר.', 'حديقة ميلادية مجانية بعروض ضوئية. حلبة التزلج يومياً 10:00–22:00 حتى 7 يناير، مجاناً، من عمر 5 سنوات، حسب الطقس؛ يُفضل الحجز عبر الموقع. عزف بيانو 17:00–19:00 في 2 و3 و4 يناير.', 'Δωρεάν χριστουγεννιάτικο πάρκο με φώτα. Παγοδρόμιο καθημερινά 10:00–22:00 έως 7/1, δωρεάν, από 5 ετών, ανάλογα με τον καιρό. Πιάνο 17:00–19:00 στις 2, 3 και 4/1.'], url: 'https://www.snfcc.org/en/event/ice-rink-by-the-canal/', src: 'https://www.snfcc.org/en/event/ice-rink-by-the-canal/' },
  { id: 'xmas-village', icon: 'ferris-wheel', lat: 37.9925, lon: 23.7332, name: ['Christmas Village, Pedion tou Areos', 'כפר חג המולד, פדיון טו אראוס', 'قرية الميلاد، بيديون تو آريوس', 'Χριστουγεννιάτικο Χωριό, Πεδίον του Άρεως'],
    info: ['The biggest free Christmas village in the centre: wooden stalls, carousel (€5, ages 3–10), Ferris wheel (€8, up to age 4 free with an adult), ice rink (listed at €15) and light shows 17:00–22:00. Until 7 January. Its own site says 10:00–22:30 daily, but the Region lists weekdays from 16:30, so go after 16:30 on weekdays. Main entrance: Mavrommateon and Alexandras.', 'כפר חג המולד הגדול במרכז, בכניסה חופשית: דוכני עץ, קרוסלה (€5, גילאי 3–10), גלגל ענק (€8, חינם עד גיל 4 עם מבוגר), משטח החלקה (לפי הפרסום €15) ומופעי אור 17:00–22:00. עד 7 בינואר. באתר הכפר כתוב 10:00–22:30 בכל יום, אך המחוז מפרסם פתיחה ב־16:30 בימי חול, לכן בימי חול הגיעו אחרי 16:30. כניסה ראשית: מברומטאון פינת אלכסנדרס.', 'أكبر قرية ميلادية مجانية في الوسط: أكشاك خشبية، دوامة خيل (‎€5 لأعمار 3–10)، عجلة دوارة (‎€8، ومجاناً حتى 4 سنوات مع بالغ)، حلبة تزلج (‎€15 حسب المنشور) وعروض ضوئية 17:00–22:00. حتى 7 يناير. يذكر موقعها 10:00–22:30 يومياً، لكن المقاطعة تذكر الفتح 16:30 في أيام الأسبوع، لذا اذهبوا بعد 16:30. المدخل الرئيسي: Mavrommateon وAlexandras.', 'Το μεγαλύτερο δωρεάν χωριό στο κέντρο: ξύλινα σπιτάκια, καρουζέλ (€5, 3–10 ετών), ρόδα (€8, έως 4 ετών δωρεάν με ενήλικα), παγοδρόμιο (€15) και φώτα 17:00–22:00. Έως 7/1. Τις καθημερινές πηγαίνετε μετά τις 16:30. Είσοδος: Μαυρομματαίων και Αλεξάνδρας.'],
    url: 'https://www.stayinkypseli.com/pedion-areos', src: 'https://thesquarehotel.gr/athens-christmas-markets-2026/' },
  { id: 'xmas-factory', icon: 'gift', lat: 37.9780, lon: 23.7135, name: ['Christmas Factory, Technopolis', 'מפעל חג המולד, טכנופוליס', 'Christmas Factory، تكنوبوليس', 'Christmas Factory, Τεχνόπολη'],
    info: ['Christmas park in the old gasworks at Gazi, with a market, children’s workshops, rides and an ice rink. Until 6 January: Mon–Thu and Sun 10:00–22:00, Fri–Sat 10:00–23:00, 31 December 10:00–19:00, 1 January 12:00–23:00. About €10 each, free up to age 3; family ticket for 2 adults and 2 children from €36. Rides cost extra. Metro Kerameikos.', 'פארק חג מולד במפעל הגז הישן בגאזי, עם שוק, סדנאות לילדים, מתקנים ומשטח החלקה. עד 6 בינואר: ראשון–חמישי 10:00–22:00, שישי–שבת 10:00–23:00, 31 בדצמבר 10:00–19:00, 1 בינואר 12:00–23:00. כ־€10 לאדם, חינם עד גיל 3; כרטיס משפחתי לשני מבוגרים ושני ילדים מ־€36. מתקנים בתוספת תשלום. מטרו קרמיקוס.', 'حديقة ميلادية في مصنع الغاز القديم في غازي، فيها سوق وورش للأطفال وألعاب وحلبة تزلج. حتى 6 يناير: الأحد–الخميس 10:00–22:00، الجمعة–السبت 10:00–23:00، 31 ديسمبر 10:00–19:00، 1 يناير 12:00–23:00. نحو ‎€10 للشخص، مجاناً حتى 3 سنوات؛ تذكرة عائلية لبالغين وطفلين من ‎€36. الألعاب بتكلفة إضافية. مترو Kerameikos.', 'Πάρκο στο παλιό Γκάζι με αγορά, εργαστήρια, παιχνίδια και παγοδρόμιο. Έως 6/1: Κυρ–Πέμ 10:00–22:00, Παρ–Σαβ 10:00–23:00, 31/12 10:00–19:00, 1/1 12:00–23:00. Περίπου €10, δωρεάν έως 3 ετών, οικογενειακό 2+2 από €36. Μετρό Κεραμεικός.'],
    src: 'https://thesquarehotel.gr/athens-christmas-markets-2026/' },
  { id: 'kypseli', icon: 'store', lat: 38.0011, lon: 23.7382, name: ['Open Market, Kypseli', 'השוק הפתוח בקיפסלי', 'السوق المفتوح في كيبسيلي', 'The Open Market, Κυψέλη'],
    info: ['Only until 30 December, 10:00–21:00, free. Small makers and gifts in the old municipal market at 42 Fokionos Negri, a car-free street with cafés.', 'רק עד 30 בדצמבר, 10:00–21:00, חינם. יוצרים קטנים ומתנות בשוק העירוני הישן, פוקיונוס נגרי 42, מדרחוב עם בתי קפה.', 'حتى 30 ديسمبر فقط، 10:00–21:00، مجاناً. حرفيون وهدايا في السوق البلدي القديم، Fokionos Negri 42، شارع مشاة فيه مقاهٍ.', 'Μόνο έως 30/12, 10:00–21:00, δωρεάν. Δημοτική Αγορά, Φωκίωνος Νέγρη 42.'], url: 'https://www.thisisathens.org/events/christmas-in-athens-kypseli-municipal-market-2026', src: 'https://www.travel.gr/en/experiences-ee/christmas-in-athens-2026-festive-villages-light-shows-and-holiday-celebrations/' },
  { id: 'airport', icon: 'plane', lat: 37.9364, lon: 23.9445, name: ['Athens Airport (ATH)', 'שדה התעופה אתונה', 'مطار أثينا (ATH)', 'Αεροδρόμιο Αθηνών (ATH)'],
    info: ['Metro line 3, bus X95 and the taxi rank are outside arrivals. Fares are on the Transport page.', 'מטרו קו 3, אוטובוס X95 ותחנת מוניות מחוץ לאולם הנכנסים. המחירים בעמוד התחבורה.', 'مترو الخط 3 وحافلة X95 وموقف التاكسي خارج صالة الوصول. الأسعار في صفحة المواصلات.', 'Μετρό γραμμή 3, λεωφορείο X95 και ταξί έξω από τις αφίξεις. Τιμές στη σελίδα Μετακίνηση.'], url: 'https://www.aia.gr/en' },
];

const A = (date, time, icon, title, place, note) => ({ date, time, icon, title, place: place || '', note: note || '', done: false });
const bf = ['Breakfast', 'ארוחת בוקר', 'فطور', 'Πρωινό'], lunch = ['Lunch', 'ארוחת צהריים', 'غداء', 'Μεσημεριανό'], din = ['Dinner', 'ארוחת ערב', 'عشاء', 'Δείπνο'], rest = ['Rest at the hotel', 'מנוחה במלון', 'استراحة في الفندق', 'Ξεκούραση στο ξενοδοχείο'];
const [d1, d2, d3, d4, d5, d6, d7] = DATES;
export const PLAN = [
  A(d1, '', 'plane-landing', ['Fly to Athens, collect luggage, transfer to the hotel', 'טיסה לאתונה, איסוף מזוודות והגעה למלון', 'السفر إلى أثينا واستلام الأمتعة والانتقال إلى الفندق', 'Πτήση, αποσκευές, μεταφορά στο ξενοδοχείο'], 'airport'),
  A(d1, '18:15', 'tree-pine', ['Syntagma: the big Christmas tree', 'סינטגמה: עץ חג המולד הגדול', 'سينتاغما: شجرة الميلاد الكبيرة', 'Σύνταγμα: το μεγάλο δέντρο'], 'syntagma', ['First family photo of the trip.', 'תמונה משפחתית ראשונה בטיול.', 'أول صورة عائلية في الرحلة.', 'Η πρώτη οικογενειακή φωτογραφία.']),
  A(d1, '18:45', 'shopping-bag', ['Christmas shopping on Ermou Street', 'קניות חג ברחוב ארמו', 'تسوق ميلادي في شارع إرمو', 'Ψώνια στην Ερμού'], 'ermou', ['Shops are open until about 21:00 tonight and tomorrow. They are advised to close on 1 and 2 January, so buy gifts now.', 'החנויות פתוחות הערב ומחר עד 21:00 בערך. ב־1 וב־2 בינואר מומלץ להן להיות סגורות, לכן קנו מתנות עכשיו.', 'المتاجر مفتوحة الليلة وغداً حتى نحو 21:00. ويُنصح بإغلاقها في 1 و2 يناير، فاشتروا الهدايا الآن.', 'Ανοιχτά έως περίπου 21:00 σήμερα και αύριο. 1 και 2/1 προτείνεται να είναι κλειστά.']),
  A(d1, '19:30', 'utensils', ['Easy dinner, early night', 'ארוחת ערב קלילה ולישון מוקדם', 'عشاء خفيف ونوم مبكر', 'Ελαφρύ δείπνο, νωρίς για ύπνο']),
  A(d2, '09:00', 'coffee', bf),
  A(d2, '10:15', 'car-taxi-front', ['Taxi to Kypseli', 'מונית לקיפסלי', 'تاكسي إلى كيبسيلي', 'Ταξί για Κυψέλη'], '', ['A short ride north of the centre. Six people need two taxis.', 'נסיעה קצרה צפונית למרכז. שישה אנשים צריכים שתי מוניות.', 'مسافة قصيرة شمال الوسط. ستة أشخاص يحتاجون سيارتين.', 'Σύντομη διαδρομή. Έξι άτομα χρειάζονται δύο ταξί.']),
  A(d2, '10:30', 'store', ['The Open Market: Christmas gifts', 'השוק הפתוח: מתנות חג', 'السوق المفتوح: هدايا الميلاد', 'The Open Market: χριστουγεννιάτικα δώρα'], 'kypseli', ['Today is its last day. Let each child choose a gouri, the Greek New Year lucky charm.', 'היום היום האחרון. כל ילד בוחר גוּרי, קמע המזל היווני לשנה החדשה.', 'اليوم آخر يوم. ليختر كل طفل «غوري»، تميمة الحظ اليونانية للسنة الجديدة.', 'Σήμερα είναι η τελευταία μέρα. Κάθε παιδί διαλέγει ένα γούρι.']),
  A(d2, '11:45', 'coffee', ['Hot chocolate on Fokionos Negri', 'שוקו חם בפוקיונוס נגרי', 'شوكولاتة ساخنة في فوكيونوس نيغري', 'Ζεστή σοκολάτα στη Φωκίωνος Νέγρη'], 'kypseli', ['The market is on this car-free street with trees, fountains and cafés. Space for the children to run.', 'השוק נמצא במדרחוב הזה, עם עצים, מזרקות ובתי קפה. יש לילדים מקום לרוץ.', 'السوق في شارع المشاة هذا، وفيه أشجار ونوافير ومقاهٍ. مساحة ليركض الأطفال.', 'Πεζόδρομος με δέντρα, σιντριβάνια και καφέ. Χώρος για να τρέξουν τα παιδιά.']),
  A(d2, '13:00', 'utensils', ['Lunch on Fokionos Negri', 'צהריים בפוקיונוס נגרי', 'غداء في فوكيونوس نيغري', 'Φαγητό στη Φωκίωνος Νέγρη'], 'kypseli'),
  A(d2, '15:00', 'bed', rest),
  A(d2, '17:00', 'ferris-wheel', ['Christmas Village: carousel, Ferris wheel, market', 'כפר חג המולד: קרוסלה, גלגל ענק ושוק', 'قرية الميلاد: دوامة خيل وعجلة دوارة وسوق', 'Χριστουγεννιάτικο Χωριό: καρουζέλ, ρόδα, αγορά'], 'xmas-village', ['Free entry; lights 17:00–22:00. A free concert is planned for 17:30.', 'כניסה חופשית; אורות 17:00–22:00. ב־17:30 מתוכנן קונצרט חינם.', 'الدخول مجاني؛ الأضواء 17:00–22:00. حفل مجاني مقرر عند 17:30.', 'Δωρεάν είσοδος, φώτα 17:00–22:00. Δωρεάν συναυλία στις 17:30.']),
  A(d2, '19:15', 'utensils', din),
  A(d3, '09:00', 'coffee', bf),
  A(d3, '10:15', 'trees', ['National Garden: ducks and playground', 'הגן הלאומי: ברווזים וגן שעשועים', 'الحديقة الوطنية: البط وملعب الأطفال', 'Εθνικός Κήπος: πάπιες και παιδική χαρά'], 'national-garden', ['You may hear children singing carols with triangles this morning. It’s usual to give a coin.', 'בבוקר אפשר לפגוש ילדים ששרים שירי חג עם משולשים. נהוג לתת מטבע.', 'قد تسمعون أطفالاً ينشدون أغاني العيد صباحاً. من المعتاد إعطاؤهم قطعة نقدية.', 'Το πρωί τα παιδιά λένε τα κάλαντα. Κρατήστε κέρματα.']),
  A(d3, '11:45', 'medal', ['Panathenaic Stadium: family race', 'האצטדיון הפנאתנאי: מרוץ משפחתי', 'الملعب الباناثينايكي: سباق عائلي', 'Παναθηναϊκό Στάδιο: οικογενειακός αγώνας'], 'stadium', ['Race on the track and take photos on the podium.', 'מרוץ על המסלול ותמונות על הפודיום.', 'سباق على المضمار وصور على منصة التتويج.', 'Τρέξιμο στον στίβο και φωτογραφίες στο βάθρο.']),
  A(d3, '13:15', 'utensils', lunch),
  A(d3, '14:30', 'shopping-basket', ['Last shopping before the holiday', 'קניות אחרונות לפני החג', 'آخر تسوق قبل العطلة', 'Τελευταία ψώνια'], '', ['Shops close around 18:00. Buy water, snacks and milk for two days.', 'החנויות נסגרות בסביבות 18:00. קנו מים, חטיפים וחלב ליומיים.', 'تغلق المتاجر نحو 18:00. اشتروا ماء ووجبات خفيفة وحليباً ليومين.', 'Κλείνουν περίπου στις 18:00. Νερό, σνακ και γάλα για δύο μέρες.']),
  A(d3, '15:15', 'bed', ['Long nap for everyone', 'שנת צהריים ארוכה לכולם', 'قيلولة طويلة للجميع', 'Μεγάλος μεσημεριανός ύπνος'], '', ['This is what makes midnight possible for the children.', 'זה מה שיאפשר לילדים להחזיק עד חצות.', 'هذا ما يجعل السهر حتى منتصف الليل ممكناً للأطفال.', 'Έτσι θα αντέξουν τα παιδιά έως τα μεσάνυχτα.']),
  A(d3, '19:00', 'utensils', ['Festive dinner', 'ארוחה חגיגית', 'عشاء احتفالي', 'Γιορτινό δείπνο'], '', ['Reserve ahead. Ask for vasilopita, the New Year cake with a lucky coin inside. Check slices for the coin before the children eat.', 'הזמינו מראש. בקשו וסילופיטה, עוגת השנה החדשה עם מטבע מזל בפנים. בדקו שאין מטבע בפרוסה לפני שהילדים אוכלים.', 'احجزوا مسبقاً. اطلبوا فاسيلوبيتا، كعكة رأس السنة وفيها قطعة نقدية للحظ. تأكدوا من خلو قطعة الطفل من القطعة النقدية قبل الأكل.', 'Κάντε κράτηση. Βασιλόπιτα με φλουρί· ελέγξτε τα κομμάτια των παιδιών πρώτα.']),
  A(d3, '22:00', 'party-popper', ['Syntagma: free New Year concert', 'סינטגמה: קונצרט חינם לשנה החדשה', 'سينتاغما: حفل رأس السنة المجاني', 'Σύνταγμα: συναυλία Πρωτοχρονιάς'], 'syntagma', ['Stay at the edge of the crowd and agree on a meeting point. The metro stops early, so plan to walk back.', 'הישארו בשולי הקהל וקבעו נקודת מפגש. המטרו מפסיק מוקדם, תכננו לחזור ברגל.', 'ابقوا على أطراف الحشد واتفقوا على نقطة لقاء. يتوقف المترو مبكراً فخططوا للعودة مشياً.', 'Μείνετε στην άκρη και ορίστε σημείο συνάντησης. Το μετρό σταματά νωρίς.']),
  A(d3, '23:00', 'moon', ['Tired children? One or two adults take them back', 'הילדים עייפים? מבוגר או שניים חוזרים איתם', 'الأطفال متعبون؟ يعود معهم بالغ أو اثنان', 'Κουρασμένα παιδιά; Επιστροφή με έναν ή δύο ενήλικες'], '', ['Do a family countdown before you split up. The others stay until midnight.', 'עשו ספירה לאחור משפחתית לפני שמתפצלים. השאר נשארים עד חצות.', 'قوموا بعدّ تنازلي عائلي قبل الافتراق. يبقى الآخرون حتى منتصف الليل.', 'Κάντε οικογενειακή αντίστροφη μέτρηση πριν χωριστείτε.']),
  A(d4, '10:00', 'coffee', bf),
  A(d4, '11:15', 'cake-slice', ['Little Kook: fairy-tale Christmas café', 'ליטל קוק: קפה חג מולד מהאגדות', 'ليتل كوك: مقهى ميلادي خيالي', 'Little Kook: παραμυθένιο καφέ'], 'little-kook', ['Museums and shops are closed today, so this is a good first stop. Holiday hours may differ; call first. The decorated street is free to see.', 'היום מוזיאונים וחנויות סגורים, אז זו התחלה טובה. ייתכנו שעות חג שונות; התקשרו לפני. הרחוב המקושט חינם.', 'المتاحف والمتاجر مغلقة اليوم، فهذه بداية جيدة. قد تختلف ساعات العيد؛ اتصلوا أولاً. مشاهدة الشارع المزيّن مجانية.', 'Μουσεία και μαγαζιά κλειστά σήμερα. Τηλεφωνήστε πρώτα για το ωράριο.']),
  A(d4, '12:15', 'footprints', ['Stroll through Monastiraki and Plaka', 'שיטוט במונסטיראקי ובפלאקה', 'نزهة في موناستيراكي وبلاكا', 'Βόλτα σε Μοναστηράκι και Πλάκα'], 'monastiraki'),
  A(d4, '13:30', 'utensils', lunch),
  A(d4, '15:00', 'bed', rest),
  A(d4, '17:00', 'gift', ['Christmas Factory: workshops, rides, market', 'מפעל חג המולד: סדנאות, מתקנים ושוק', 'Christmas Factory: ورش وألعاب وسوق', 'Christmas Factory: εργαστήρια, παιχνίδια, αγορά'], 'xmas-factory', ['Listed as open 12:00–23:00 on 1 January. Buy tickets online first.', 'לפי הפרסום פתוח ב־1 בינואר 12:00–23:00. קנו כרטיסים מראש באינטרנט.', 'مفتوح في 1 يناير 12:00–23:00 حسب المنشور. اشتروا التذاكر عبر الإنترنت أولاً.', 'Ανοιχτό 1/1 12:00–23:00. Αγοράστε εισιτήρια online.']),
  A(d4, '19:30', 'utensils', din),
  A(d5, '08:30', 'coffee', bf),
  A(d5, '09:30', 'car-taxi-front', ['Taxi or van to the zoo', 'מונית או ואן לגן החיות', 'تاكسي أو فان إلى حديقة الحيوان', 'Ταξί ή βαν για το πάρκο'], '', ['Agree the price and a pick-up time for the return.', 'סכמו מראש על המחיר ועל שעת איסוף לחזור.', 'اتفقوا مسبقاً على السعر وموعد العودة.', 'Συμφωνήστε τιμή και ώρα επιστροφής.']),
  A(d5, '10:15', 'paw-print', ['Attica Zoological Park', 'גן החיות של אטיקה', 'حديقة حيوان أتيكا', 'Αττικό Ζωολογικό Πάρκο'], 'zoo'),
  A(d5, '13:00', 'utensils', lunch),
  A(d5, '14:30', 'bed', rest),
  A(d5, '17:30', 'sparkles', ['Christmas lights in Psyrri and Monastiraki', 'אורות חג בפסירי ובמונסטיראקי', 'أضواء العيد في بسيري وموناستيراكي', 'Γιορτινά φώτα σε Ψυρρή και Μοναστηράκι'], 'monastiraki', ['Most shops will be closed; cafés and restaurants are the reason to go. If it rains, try the Museum of Illusions nearby and check its hours.', 'רוב החנויות יהיו סגורות; באים בשביל בתי הקפה והמסעדות. אם יורד גשם, מוזיאון האשליות קרוב; בדקו שעות.', 'معظم المتاجر ستكون مغلقة؛ المقصد هو المقاهي والمطاعم. إذا أمطرت فمتحف الخدع البصرية قريب؛ تحققوا من ساعاته.', 'Τα περισσότερα μαγαζιά κλειστά. Αν βρέχει, Μουσείο Ψευδαισθήσεων· ελέγξτε ωράριο.']),
  A(d5, '19:00', 'utensils', din),
  A(d6, '08:30', 'coffee', bf),
  A(d6, '09:45', 'mountain', ['Lycabettus cable car and view', 'רכבל ותצפית בליקביטוס', 'تلفريك وإطلالة ليكابيتوس', 'Τελεφερίκ και θέα στον Λυκαβηττό'], 'lycabettus'),
  A(d6, '11:45', 'sailboat', ['Flisvos Marina: boats and playground', 'מרינה פליסבוס: סירות וגן שעשועים', 'مارينا فليسفوس: قوارب وملعب أطفال', 'Μαρίνα Φλοίσβου: σκάφη και παιδική χαρά'], 'flisvos'),
  A(d6, '13:00', 'utensils', ['Lunch by the sea', 'צהריים מול הים', 'غداء على البحر', 'Φαγητό δίπλα στη θάλασσα'], 'flisvos'),
  A(d6, '14:30', 'snowflake', ['SNFCC: Makers’ Market and ice rink', 'מרכז ניארכוס: שוק היוצרים ומשטח החלקה', 'SNFCC: سوق الحرفيين وحلبة التزلج', 'ΚΠΙΣΝ: Makers’ Market και παγοδρόμιο'], 'snfcc', ['Skating is free, from age 5. Younger children can enjoy the market, playground and fountains.', 'החלקה חינם, מגיל 5. לקטנים יותר: השוק, גן השעשועים והמזרקות.', 'التزلج مجاني من عمر 5 سنوات. وللأصغر: السوق والملعب والنوافير.', 'Δωρεάν πατινάζ από 5 ετών. Για τα μικρότερα: αγορά, παιδική χαρά, σιντριβάνια.']),
  A(d6, '17:00', 'sparkles', ['SNFCC: the park lights up, live piano', 'מרכז ניארכוס: האורות נדלקים, פסנתר חי', 'SNFCC: إضاءة الحديقة وعزف بيانو', 'ΚΠΙΣΝ: ανάβουν τα φώτα, ζωντανό πιάνο'], 'snfcc'),
  A(d6, '18:00', 'utensils', ['Early dinner', 'ארוחת ערב מוקדמת', 'عشاء مبكر', 'Νωρίς για δείπνο']),
  A(d6, '19:30', 'luggage', ['Pack, check in online, children to bed by 20:30', 'אריזה, צ׳ק־אין מקוון, הילדים במיטה עד 20:30', 'حزم الأمتعة، تسجيل الدخول للرحلة، نوم الأطفال قبل 20:30', 'Βαλίτσες, online check-in, παιδιά για ύπνο έως 20:30']),
  A(d7, '', 'luggage', ['Check out and go to the airport', 'צ׳ק־אאוט ונסיעה לשדה התעופה', 'مغادرة الفندق والذهاب إلى المطار', 'Αναχώρηση για το αεροδρόμιο'], 'airport'),
];

/** Christmas markets running during the trip. Distances from the hotel are worked out on the phone. */
export const MARKETS = [
  { icon: 'ferris-wheel', place: 'xmas-village', best: d2 }, { icon: 'gift', place: 'xmas-factory', best: d4 },
  { icon: 'store', place: 'kypseli', best: d2 },
  { icon: 'snowflake', place: 'snfcc', best: d6, name: ['Makers’ Market, SNFCC', 'שוק היוצרים, מרכז ניארכוס', 'سوق الحرفيين، SNFCC', 'Makers’ Market, ΚΠΙΣΝ'], text: ['22 Greek makers in the park, 11:00–22:00 daily until 7 January; 31 December only until 16:00. Free. Next to the ice rink and lights, by the sea in Kallithea.', '22 יוצרים יוונים בפארק, 11:00–22:00 מדי יום עד 7 בינואר; ב־31 בדצמבר רק עד 16:00. חינם. ליד משטח ההחלקה והאורות, קרוב לים בקליתאה.', '22 حرفياً يونانياً في الحديقة، 11:00–22:00 يومياً حتى 7 يناير؛ في 31 ديسمبر حتى 16:00 فقط. مجاناً. بجوار حلبة التزلج والأضواء، قرب البحر في كاليثيا.', '22 δημιουργοί, 11:00–22:00 έως 7/1· 31/12 έως 16:00. Δωρεάν, δίπλα στο παγοδρόμιο.'], src: 'https://www.snfcc.org/en/events/' },
  { icon: 'trees', photo: 'xmas-park', lat: 38.0407, lon: 23.7211, name: ['Xmas West Park, Ilion', 'פארק חג המולד המערבי, איליון', 'Xmas West Park، إيليون', 'Xmas West Park, Ίλιον'], text: ['Free Christmas park until 7 January, about 6 km north of the centre in Antonis Tritsis Park. Weekdays 17:00–22:30; weekends, holidays and 31 December 10:00–22:30. A spare idea, not in the plan.', 'פארק חג מולד חינם עד 7 בינואר, כ־6 ק״מ צפונית למרכז, בפארק אנטוניס טריציס. ימי חול 17:00–22:30; סופי שבוע, חגים ו־31 בדצמבר 10:00–22:30. רעיון חלופי, לא בתוכנית.', 'حديقة ميلادية مجانية حتى 7 يناير، نحو 6 كم شمال الوسط في حديقة Antonis Tritsis. أيام الأسبوع 17:00–22:30؛ عطلة الأسبوع والأعياد و31 ديسمبر 10:00–22:30. فكرة بديلة وليست ضمن البرنامج.', 'Δωρεάν πάρκο έως 7/1 στο Πάρκο Τρίτση. Καθημερινές 17:00–22:30, Σ/Κ, αργίες και 31/12 10:00–22:30.'], src: 'https://www.travel.gr/en/experiences-ee/christmas-in-athens-2026-festive-villages-light-shows-and-holiday-celebrations/' },
];

export const TRANSPORT = [
  { icon: 'car-taxi-front', name: ['Taxi: airport and centre', 'מונית: שדה התעופה והמרכז', 'تاكسي: المطار والوسط', 'Ταξί: αεροδρόμιο – κέντρο'], text: ['Flat fare per car: €50 from 05:00 to midnight, €65 from midnight to 05:00. About 35–50 minutes. A standard taxi takes 4 passengers, so 6 people need two cars or a pre-booked van.', 'מחיר קבוע לרכב: €50 בין 05:00 לחצות, €65 בין חצות ל־05:00. כ־35–50 דקות. מונית רגילה לוקחת 4 נוסעים, לכן 6 אנשים צריכים שתי מוניות או ואן בהזמנה מראש.', 'سعر ثابت للسيارة: ‎€50 من 05:00 حتى منتصف الليل، و‎€65 من منتصف الليل حتى 05:00. نحو 35–50 دقيقة. التاكسي العادي يتسع لأربعة ركاب، لذا يحتاج 6 أشخاص إلى سيارتين أو فان محجوز.', 'Σταθερή τιμή ανά όχημα: €50 (05:00–24:00), €65 (00:00–05:00). Περίπου 35–50 λεπτά. Έως 4 επιβάτες, άρα 6 άτομα χρειάζονται δύο ταξί ή βαν.'], src: 'https://nearathensairport.com/getting-to-athens-airport/' },
  { icon: 'train-front', name: ['Metro line 3 to and from the airport', 'מטרו קו 3 משדה התעופה ואליו', 'المترو الخط 3 من المطار وإليه', 'Μετρό γραμμή 3, αεροδρόμιο'], text: ['€9 one way, €4.50 reduced. About 40 minutes to Syntagma, every 36 minutes. Usual times: first from Syntagma 05:53, first from the airport 06:10, last from the airport 23:34. Holiday timetables run until 6 January.', '€9 לכיוון, €4.50 מוזל. כ־40 דקות לסינטגמה, כל 36 דקות. זמנים רגילים: ראשון מסינטגמה 05:53, ראשון משדה התעופה 06:10, אחרון משדה התעופה 23:34. עד 6 בינואר פועלים לוחות זמנים של חג.', '‎€9 باتجاه واحد، ‎€4.50 مخفضة. نحو 40 دقيقة إلى سينتاغما، كل 36 دقيقة. الأوقات المعتادة: الأول من سينتاغما 05:53، الأول من المطار 06:10، الأخير من المطار 23:34. جداول العطلات سارية حتى 6 يناير.', '€9 απλό, €4,50 μειωμένο. Περίπου 40 λεπτά, ανά 36 λεπτά. Πρώτο από Σύνταγμα 05:53, από αεροδρόμιο 06:10, τελευταίο 23:34. Εορταστικά δρομολόγια έως 6/1.'], src: 'https://www.athenstourism.org/athens-airport-to-city-center-transport/' },
  { icon: 'bus', name: ['Bus X95, day and night', 'אוטובוס X95, יום ולילה', 'الحافلة X95 ليلاً ونهاراً', 'Λεωφορείο X95, όλο το 24ωρο'], text: ['Syntagma to the airport, 24 hours. €5.50, reduced €2.70. Allow 60–90 minutes.', 'סינטגמה–שדה התעופה, 24 שעות. €5.50, מוזל €2.70. הקציבו 60–90 דקות.', 'سينتاغما–المطار على مدار الساعة. ‎€5.50، ومخفضة ‎€2.70. خصصوا 60–90 دقيقة.', 'Σύνταγμα–αεροδρόμιο, 24 ώρες. €5,50, μειωμένο €2,70. Υπολογίστε 60–90 λεπτά.'], src: 'https://colorshotel.gr/en/athens-airport-to-city-centre/' },
  { icon: 'ticket', name: ['City ticket', 'כרטיס עירוני', 'تذكرة المدينة', 'Εισιτήριο πόλης'], text: ['€1.20 for metro, bus and tram in the city. It is not valid on the metro to the airport.', '€1.20 למטרו, אוטובוס וטראם בעיר. לא תקף במטרו לשדה התעופה.', '‎€1.20 للمترو والحافلة والترام داخل المدينة. لا تصلح لمترو المطار.', '€1,20 για μετρό, λεωφορείο και τραμ. Δεν ισχύει για το αεροδρόμιο.'], src: 'https://www.athenstravelguides.com/posts/athens-metro-guide/' },
  { icon: 'calendar-clock', name: ['Holiday service', 'תחבורה בחגים', 'المواصلات في العطلة', 'Εορταστικά δρομολόγια'], text: ['Metro and trams stop early on 31 December. Last year the final metro left Syntagma at 23:03. Buses run a Sunday timetable on 1 January.', 'ב־31 בדצמבר המטרו והטראם מפסיקים מוקדם. בשנה שעברה המטרו האחרון יצא מסינטגמה ב־23:03. ב־1 בינואר האוטובוסים פועלים לפי לוח יום ראשון.', 'يتوقف المترو والترام مبكراً في 31 ديسمبر. العام الماضي غادر آخر مترو سينتاغما عند 23:03. وتعمل الحافلات بجدول الأحد في 1 يناير.', 'Μετρό και τραμ σταματούν νωρίς στις 31/12. Πέρσι το τελευταίο μετρό έφυγε από Σύνταγμα στις 23:03. 1/1 δρομολόγια Κυριακής.'], src: 'https://www.news247.gr/en/public-transport-todays-bus-trolleybus-metro-and-tram-schedules-which-lines-will-run-around-the-clock/' },
];

export const FESTIVE = [
  { icon: 'party-popper', photo: 'xmas-square', place: 'syntagma', name: ['31 Dec: New Year at Syntagma', '31 בדצמבר: השנה החדשה בסינטגמה', '31 ديسمبر: رأس السنة في سينتاغما', '31/12: Πρωτοχρονιά στο Σύνταγμα'], text: ['Free. The city orchestra opens at 22:00, then Helena Paparizou, Christos Mastoras, Panos Mouzourakis and Paola. Quiet fireworks are reported for midnight. It gets very crowded.', 'חינם. תזמורת העיר פותחת ב־22:00, ואחריה הלנה פפריזו, כריסטוס מסטוראס, פאנוס מוזוראקיס ופאולה. לפי הפרסומים יהיו בחצות זיקוקים שקטים. צפוי צפוף מאוד.', 'مجاناً. تفتتح أوركسترا المدينة عند 22:00، ثم هيلينا باباريزو وخريستوس ماستوراس وبانوس موزوراكيس وباولا. ويُذكر أن ألعاباً نارية هادئة ستُطلق عند منتصف الليل. ازدحام شديد متوقع.', 'Δωρεάν. Φιλαρμονική στις 22:00, μετά Παπαρίζου, Μάστορας, Μουζουράκης, Πάολα. Αναφέρονται αθόρυβα πυροτεχνήματα. Πολύς κόσμος.'], src: 'https://www.travel.gr/en/experiences-ee/christmas-in-athens-2026-festive-villages-light-shows-and-holiday-celebrations/' },
  { icon: 'snowflake', place: 'snfcc', name: ['31 Dec: SNFCC party and ice rink', '31 בדצמבר: מסיבה ומשטח החלקה במרכז ניארכוס', '31 ديسمبر: حفل وحلبة تزلج في SNFCC', '31/12: Γιορτή στο ΚΠΙΣΝ'], text: ['Free music from 22:30 and midnight fireworks. The rink is listed as open until 02:00 that night. Children can go earlier; the lights come on at 17:00.', 'מוזיקה חינם מ־22:30 וזיקוקים בחצות. לפי הפרסום המשטח פתוח באותו לילה עד 02:00. אפשר להגיע עם ילדים מוקדם יותר; האורות נדלקים ב־17:00.', 'موسيقى مجانية من 22:30 وألعاب نارية عند منتصف الليل. الحلبة مفتوحة تلك الليلة حتى 02:00 حسب المنشور. يمكن الحضور مع الأطفال أبكر؛ تُضاء الأنوار عند 17:00.', 'Δωρεάν μουσική από 22:30 και πυροτεχνήματα. Παγοδρόμιο έως 02:00. Τα φώτα ανάβουν στις 17:00.'], src: 'https://www.snfcc.org/en/event/new-year-s-eve-party/' },
  { icon: 'calendar-x', place: '', name: ['1–2 Jan: what’s closed', '1–2 בינואר: מה סגור', '1–2 يناير: ما المغلق', '1–2/1: τι είναι κλειστό'], text: ['1 January: state museums, the stadium and shops are closed. 2 January: sights reopen, but the traders’ association advises shops to stay closed. Cafés, the seafront and the Christmas parks stay good options.', '1 בינואר: מוזיאוני המדינה, האצטדיון והחנויות סגורים. 2 בינואר: האתרים נפתחים, אך איגוד הסוחרים ממליץ לחנויות להישאר סגורות. בתי קפה, החוף ופארקי חג המולד הם אפשרויות טובות.', '1 يناير: المتاحف الحكومية والملعب والمتاجر مغلقة. 2 يناير: تفتح المعالم، لكن اتحاد التجار ينصح بإبقاء المتاجر مغلقة. المقاهي والواجهة البحرية وحدائق الميلاد خيارات جيدة.', '1/1: κρατικά μουσεία, Στάδιο και μαγαζιά κλειστά. 2/1: οι χώροι ανοίγουν, αλλά προτείνεται τα μαγαζιά να μείνουν κλειστά.'], src: 'https://inbox.gr/eortastiko-orario-pos-leitoyrgoyn-ta-katastimata-mechri-tin-protochronia/' },
  { icon: 'info', place: '', name: ['Not running for you', 'לא פועלים בתאריכים שלכם', 'غير متاحة في تواريخكم', 'Δεν λειτουργούν τότε'], text: ['Kotzia Square had a market last year, but no 2026 dates were found. The Meet Market ended on 20 December.', 'בכיכר קוציה היה שוק בשנה שעברה, אך לא נמצאו תאריכים ל־2026. ”מיט מרקט” הסתיים ב־20 בדצמבר.', 'كان في ساحة كوتزيا سوق العام الماضي، لكن لم يُعثر على تواريخ لعام 2026. وانتهى The Meet Market في 20 ديسمبر.', 'Στην πλατεία Κοτζιά υπήρχε αγορά πέρσι, αλλά δεν βρέθηκαν ημερομηνίες για φέτος. Το Meet Market τελείωσε 20/12.'], src: 'https://greekcitytimes.com/2026/12/04/athens-christmas-markets-2026/' },
];

// Greek | say it | English | Hebrew | Arabic
export const PHRASES = `Γεια σας|YA sas|Hello|שלום|مرحباً|יא סאס
Ευχαριστώ|ef-ha-ri-STO|Thank you|תודה|شكراً|אפחריסטו
Παρακαλώ|pa-ra-ka-LO|Please / you’re welcome|בבקשה|من فضلك / عفواً|פארקאלו
Ναι|ne|Yes|כן|نعم|נה
Όχι|O-hi|No|לא|لا|אוחי
Συγγνώμη|sig-NO-mi|Sorry / excuse me|סליחה|عذراً|סיגנומי
Καλημέρα|ka-li-ME-ra|Good morning|בוקר טוב|صباح الخير|קלימרה
Καλησπέρα|ka-lis-PE-ra|Good evening|ערב טוב|مساء الخير|קליספרה
Καλή χρονιά!|ka-LI hro-NIA|Happy New Year!|שנה טובה!|سنة سعيدة!|קלי חרוניה
Μιλάτε αγγλικά;|mi-LA-te an-gli-KA|Do you speak English?|האם אתם מדברים אנגלית?|هل تتحدثون الإنجليزية؟|מילאטה אנגליקה?
Δεν καταλαβαίνω|then ka-ta-la-VE-no|I don’t understand|אני לא מבין/ה|لا أفهم|דן קטלבנו
Πόσο κάνει;|PO-so KA-ni|How much is it?|כמה זה עולה?|كم السعر؟|פוסו קאני?
Τον λογαριασμό, παρακαλώ|ton lo-ga-rias-MO, pa-ra-ka-LO|The bill, please|את החשבון, בבקשה|الحساب من فضلك|טון לוגריאזמו, פארקאלו
Ένα τραπέζι για έξι|E-na tra-PE-zi ya E-xi|A table for six|שולחן לשישה|طاولة لستة أشخاص|אנה טרפזי יה אקסי
Νερό|ne-RO|Water|מים|ماء|נרו
Χωρίς χοιρινό|ho-RIS hi-ri-NO|Without pork|בלי חזיר|بدون لحم خنزير|חוריס חירינו
Χωρίς κρέας|ho-RIS KRE-as|Without meat|בלי בשר|بدون لحم|חוריס קראס
Έχω αλλεργία σε…|E-ho a-ler-YI-a se|I’m allergic to…|יש לי אלרגיה ל…|لدي حساسية من…|אחו אלריה סה…
Πού είναι η τουαλέτα;|pu I-ne i tua-LE-ta|Where is the toilet?|איפה השירותים?|أين الحمام؟|פו אינה אי טואלטה?
Πού είναι το μετρό;|pu I-ne to me-TRO|Where is the metro?|איפה המטרו?|أين المترو؟|פו אינה טו מטרו?
Στο αεροδρόμιο, παρακαλώ|sto a-e-ro-THRO-mio, pa-ra-ka-LO|To the airport, please|לשדה התעופה, בבקשה|إلى المطار من فضلك|סטו אארודרומיו, פארקאלו
Σε αυτή τη διεύθυνση, παρακαλώ|se af-TI ti thi-EF-thin-si, pa-ra-ka-LO|To this address, please|לכתובת הזאת, בבקשה|إلى هذا العنوان من فضلك|סה אפטי טי דיאפתינסי, פארקאלו
Βοήθεια!|vo-I-thi-a|Help!|הצילו!|النجدة!|וואיתיה!
Χρειάζομαι γιατρό|hri-A-zo-me ya-TRO|I need a doctor|אני צריך/ה רופא|أحتاج إلى طبيب|חריאזומה יאטרו
Χάθηκε το παιδί μου|HA-thi-ke to pe-THI mu|My child is lost|הילד/ה שלי הלך/ה לאיבוד|ضاع طفلي|חתיקה טו פדי מו
Πού είναι το φαρμακείο;|pu I-ne to far-ma-KI-o|Where is the pharmacy?|איפה בית המרקחת?|أين الصيدلية؟|פו אינה טו פרמקיו?`.split('\n').map(l => l.split('|'));

export const CHECK = [
  ['Passports for everyone', 'דרכונים לכולם', 'جوازات سفر للجميع', 'Διαβατήρια'], ['Boarding passes saved in Documents', 'כרטיסי עלייה למטוס שמורים במסמכים', 'بطاقات الصعود محفوظة في المستندات', 'Κάρτες επιβίβασης στα Έγγραφα'],
  ['Travel insurance details', 'פרטי ביטוח נסיעות', 'تفاصيل تأمين السفر', 'Ταξιδιωτική ασφάλεια'], ['Hotel address saved in the app', 'כתובת המלון שמורה באפליקציה', 'عنوان الفندق محفوظ في التطبيق', 'Διεύθυνση ξενοδοχείου στην εφαρμογή'],
  ['Offline map downloaded', 'המפה הורדה לשימוש ללא אינטרנט', 'تنزيل الخريطة بدون إنترنت', 'Λήψη χάρτη'],
  ['Medicines in hand luggage', 'תרופות בתיק היד', 'الأدوية في حقيبة اليد', 'Φάρμακα στη χειραποσκευή'], ['Phone chargers and a power bank', 'מטענים וסוללה ניידת', 'شواحن وبطارية متنقلة', 'Φορτιστές και power bank'],
  ['Warm coats and an umbrella', 'מעילים חמים ומטרייה', 'معاطف دافئة ومظلة', 'Παλτά και ομπρέλα'], ['Shoes with good grip', 'נעליים לא מחליקות', 'أحذية مانعة للانزلاق', 'Αντιολισθητικά παπούτσια'], ['Roaming or eSIM set up', 'חבילת גלישה או כרטיס סים דיגיטלי', 'التجوال أو eSIM', 'Roaming ή eSIM'],
];

/** To-do list per day. */
export const TODO = [
  [d1, ['12:00: reserve the free SNFCC ice rink for Sunday. Booking opens on Tuesdays at noon.', '12:00: להזמין מקום חינם במשטח ההחלקה במרכז ניארכוס ליום ראשון. ההזמנות נפתחות בימי שלישי ב־12:00.', '12:00: حجز حلبة SNFCC المجانية ليوم الأحد. يفتح الحجز أيام الثلاثاء عند 12:00.', '12:00: κράτηση για το παγοδρόμιο ΚΠΙΣΝ την Κυριακή. Ανοίγει κάθε Τρίτη στις 12:00.']],
  [d1, ['Ask the hotel for breakfast boxes for 4 January', 'לבקש מהמלון ארוחות בוקר ארוזות ל־4 בינואר', 'طلب فطور معلب من الفندق ليوم 4 يناير', 'Πρωινό σε πακέτο για 4/1']],
  [d2, ['Book the New Year’s Eve dinner', 'להזמין מקום לארוחת ערב השנה החדשה', 'حجز عشاء ليلة رأس السنة', 'Κράτηση για το δείπνο της παραμονής']],
  [d2, ['Buy Christmas Factory tickets for 1 January', 'לקנות כרטיסים למפעל חג המולד ל־1 בינואר', 'شراء تذاكر Christmas Factory ليوم 1 يناير', 'Εισιτήρια Christmas Factory για 1/1']],
  [d3, ['Buy water, snacks and milk before 18:00', 'לקנות מים, חטיפים וחלב לפני 18:00', 'شراء ماء ووجبات خفيفة وحليب قبل 18:00', 'Νερό, σνακ και γάλα πριν τις 18:00']],
  [d3, ['Save a meeting point and put a phone number in each child’s pocket', 'לשמור נקודת מפגש ולשים מספר טלפון בכיס של כל ילד', 'حفظ نقطة لقاء ووضع رقم هاتف في جيب كل طفل', 'Σημείο συνάντησης και τηλέφωνο στην τσέπη κάθε παιδιού']],
  [d3, ['Charge phones and pack warm hats', 'לטעון טלפונים ולקחת כובעים חמים', 'شحن الهواتف وأخذ قبعات دافئة', 'Φόρτιση κινητών, ζεστά σκουφιά']],
  [d4, ['Call Little Kook to check today’s hours', 'להתקשר לליטל קוק ולבדוק שעות פתיחה', 'الاتصال بليتل كوك للتأكد من الساعات', 'Τηλέφωνο στο Little Kook για το ωράριο']],
  [d4, ['Book a van for the zoo tomorrow', 'להזמין ואן לגן החיות למחר', 'حجز فان لحديقة الحيوان غداً', 'Κράτηση βαν για αύριο']],
  [d5, ['Book the van for the airport on 4 January', 'להזמין ואן לשדה התעופה ל־4 בינואר', 'حجز فان إلى المطار ليوم 4 يناير', 'Κράτηση βαν για το αεροδρόμιο 4/1']],
  [d6, ['Confirm the airport van and the breakfast boxes', 'לאשר את הוואן ואת ארוחות הבוקר הארוזות', 'تأكيد الفان والفطور المعلب', 'Επιβεβαίωση βαν και πρωινού']],
  [d6, ['Check in online and save the boarding passes', 'לעשות צ׳ק־אין מקוון ולשמור כרטיסי עלייה למטוס', 'تسجيل الدخول للرحلة وحفظ بطاقات الصعود', 'Online check-in και κάρτες επιβίβασης']],
  [d6, ['Lay out tomorrow’s clothes', 'להכין בגדים למחר', 'تجهيز ملابس الغد', 'Ετοιμάστε τα αυριανά ρούχα']],
  [d7, ['Passports, chargers, favourite toys', 'דרכונים, מטענים, צעצועים אהובים', 'جوازات السفر والشواحن والألعاب المفضلة', 'Διαβατήρια, φορτιστές, αγαπημένα παιχνίδια']],
];

const COL = ['#4FA8FF', '#FF7EB6', '#4FD39B', '#F5C84C', '#B69CFF', '#FF9D5C'];
export const colour = i => COL[i % COL.length];
let n = 0;
export const uid = () => Date.now().toString(36) + (n++).toString(36) + Math.random().toString(36).slice(2, 6);
export function defaults() {
  const nm = (en, he, ar, el) => [en, he, ar, el];
  return fillMeals({
    app: 'athens-live', v: 1, rev: 4, lang: '', me: '',
    members: [1, 2, 3, 4, 5, 6].map((i, k) => ({ id: 'm' + i, name: k < 4 ? nm(`Adult ${i}`, `מבוגר ${i}`, `بالغ ${i}`, `Ενήλικας ${i}`) : nm(`Child ${i - 4}`, `ילד/ה ${i - 4}`, `طفل ${i - 4}`, `Παιδί ${i - 4}`), kind: k < 4 ? 'adult' : 'child', phone: '', color: colour(k) })),
    flights: [{ id: 'out', dir: 'outbound', no: '', from: 'TLV', to: 'ATH', dep: '', arr: '', ref: '' }, { id: 'in', dir: 'inbound', no: '', from: 'ATH', to: 'TLV', dep: '', arr: '', ref: '' }],
    hotel: { name: '', address: '', phone: '', ref: '', note: '', lat: null, lon: null, checkin: '2026-12-29', checkout: '2027-01-04' },
    plan: PLAN.map(a => ({ id: uid(), ...a })), photos: [], shared: [], maxWalk: 15, expenses: [], rate: { v: null, ts: 0 }, target: null,
    meeting: [], locs: {}, contacts: [], check: [...CHECK.map(title => ({ id: uid(), title, done: false })), ...TODO.map(([date, title]) => ({ id: uid(), date, title, done: false }))], favs: [], weather: null, theme: 'light', avoidSteps: false, voice: false, installSeen: false, booked: {}, under6: 0,
  });
}

/** Plan changes for trips already saved on a phone. Each runs once. */
export function update(o, from) {
  if (from < 1) {
    const en = x => Array.isArray(x.title) ? x.title[0] : x.title, day = o.plan.filter(a => a.date === d2), had = day.some(a => a.place === 'acropolis');
    const gone = ['Acropolis', 'Acropolis Museum', 'Acropolis Playground', 'Metro to the Acropolis', ...(had ? ['Lunch in Plaka'] : [])];
    o.plan = o.plan.filter(a => !(a.date === d2 && (a.place === 'acropolis' || gone.includes(en(a)) || (had && en(a) === 'Breakfast' && a.time === '08:00'))));
    if (had) o.plan.push(...PLAN.filter(a => a.date === d2 && a.time < '15:00').map(a => ({ id: uid(), ...a })));
    o.check = o.check.filter(c => !/^(Acropolis tickets booked|Take the children’s passports for free Acropolis entry)$/.test(en(c)));
    o.favs = o.favs.filter(f => f !== 'acropolis');
  }
  if (from < 2) {
    // Hebrew everywhere: the app's language, and the names that were still in English inside saved plans.
    const he = s => s.replace(/([בלומ])־(?=Christmas Factory|SNFCC)/g, '$1').replaceAll('Christmas Factory', 'מפעל חג המולד').replaceAll('SNFCC', 'מרכז ניארכוס').replace('או eSIM', 'או כרטיס סים דיגיטלי'), fix = x => Array.isArray(x) && x[1] ? x.map((v, i) => i === 1 ? he(v) : v) : x;
    o.plan = o.plan.map(a => ({ ...a, title: fix(a.title), note: fix(a.note) })); o.check = o.check.map(c => ({ ...c, title: fix(c.title) })); o.lang = 'he';
  }
  if (from < 3) {
    // The airport ride: metro with return tickets is the main plan, a van is the backup.
    const en = x => Array.isArray(x.title) ? x.title[0] : x.title;
    o.plan = o.plan.map(a => en(a) === 'Transfer to the hotel' ? { ...a, icon: 'train-front', go: 'airport', note: ['Metro with return tickets, about one hour. Tap the train for the steps.', 'מטרו עם כרטיסי הלוך־חזור, כשעה. הקישו על הרכבת לכל השלבים.', 'مترو بتذاكر ذهاب وإياب، نحو ساعة. اضغطوا على القطار للخطوات.', 'Μετρό με επιστροφή, περίπου μία ώρα. Πατήστε το τρένο για οδηγίες.'] }
      : en(a) === 'Check out and leave for the airport' || en(a) === 'Check out and go to the airport' ? { ...a, go: 'airport', note: ['Metro with the same return tickets: train from Syntagma at 06:30. Or a van booked the night before.', 'מטרו עם אותם כרטיסי הלוך־חזור: רכבת מסינטגמה ב־06:30. או ואן שהוזמן ערב קודם.', 'المترو بالتذاكر نفسها: قطار 06:30 من سينتاغما. أو فان محجوز مسبقاً.', 'Μετρό με τα ίδια εισιτήρια: 06:30 από Σύνταγμα. Ή βαν με κράτηση.'] } : a);
  }
  if (from < 4) fillMeals(o); // every meal gets a real place
  o.rev = 4;
  return o;
}
