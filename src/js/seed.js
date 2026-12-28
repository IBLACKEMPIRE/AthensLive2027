// Default content. Holds no names, bookings or prices belonging to any traveller.
// Text arrays are [English, Hebrew, Arabic, Greek]. Coordinates are WGS84 and mark the place, not a specific gate.
export const TRIP = { start: '2026-12-29', end: '2027-01-04', tz: 'Europe/Athens' };
export const DATES = ['2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04'];

export const PLACES = [
  { id: 'acropolis', icon: 'landmark', lat: 37.9715, lon: 23.7257, name: ['Acropolis', 'האקרופוליס', 'الأكروبوليس', 'Ακρόπολη'],
    info: ['Open 08:00–17:00 in winter, last entry about 16:30. Closed 1 January. Timed ticket needed: €30, reduced €15. Under-18s from outside the EU are listed as free; bring passports. Entry is listed as free on Sunday 3 January, but official lists differ, so check first.', 'בחורף 08:00–17:00, כניסה אחרונה בערך ב־16:30. סגור ב־1 בינואר. נדרש כרטיס לשעה קבועה: €30, מוזל €15. לפי הפרסומים הכניסה חינם עד גיל 18 גם למי שאינם מהאיחוד האירופי; הביאו דרכונים. לפי חלק מהפרסומים הכניסה חינם ביום ראשון 3 בינואר, אך הרשימות הרשמיות אינן אחידות, לכן בדקו מראש.', 'شتاءً 08:00–17:00، آخر دخول نحو 16:30. مغلق في 1 يناير. يلزم تذكرة بموعد محدد: ‎€30، ومخفضة ‎€15. الدخول مجاني حسب المنشور لمن هم دون 18 من خارج الاتحاد الأوروبي؛ أحضروا الجوازات. ويُذكر أن الدخول مجاني يوم الأحد 3 يناير، لكن القوائم الرسمية تختلف، فتحققوا مسبقاً.', 'Χειμώνας 08:00–17:00, τελευταία είσοδος περίπου 16:30. Κλειστά 1 Ιανουαρίου. Εισιτήριο με ώρα: €30, μειωμένο €15. Αναφέρεται ελεύθερη είσοδος την Κυριακή 3 Ιανουαρίου, αλλά ελέγξτε πρώτα.'],
    url: 'https://tickets.hh.gr', src: 'https://www.athenstourism.org/acropolis-opening-hours/' },
  { id: 'acropolis-museum', icon: 'amphora', lat: 37.9685, lon: 23.7285, name: ['Acropolis Museum', 'מוזיאון האקרופוליס', 'متحف الأكروبوليس', 'Μουσείο Ακρόπολης'],
    info: ['Mon–Thu 09:00–17:00, Fri 09:00–22:00, Sat–Sun 09:00–20:00. 31 December until 15:00. Closed 1 January. Separate €20 ticket.', 'שני–חמישי 09:00–17:00, שישי 09:00–22:00, שבת–ראשון 09:00–20:00. ב־31 בדצמבר עד 15:00. סגור ב־1 בינואר. כרטיס נפרד: €20.', 'الاثنين–الخميس 09:00–17:00، الجمعة 09:00–22:00، السبت–الأحد 09:00–20:00. في 31 ديسمبر حتى 15:00. مغلق في 1 يناير. تذكرة منفصلة ‎€20.', 'Δευ–Πέμ 09:00–17:00, Παρ 09:00–22:00, Σαβ–Κυρ 09:00–20:00. 31/12 έως 15:00. Κλειστά 1/1. Ξεχωριστό εισιτήριο €20.'],
    url: 'https://www.theacropolismuseum.gr/en', src: 'https://greekcitytimes.com/2026/12/16/acropolis-museum-festive-christmas/' },
  { id: 'plaka', icon: 'house', lat: 37.9726, lon: 23.7303, name: ['Plaka', 'פלאקה', 'بلاكا', 'Πλάκα'],
    info: ['The old quarter below the Acropolis, with tavernas and small shops. Many lanes have steps and uneven stone.', 'הרובע העתיק למרגלות האקרופוליס, עם טברנות וחנויות קטנות. בסמטאות רבות יש מדרגות ואבן לא ישרה.', 'الحي القديم أسفل الأكروبوليس، فيه مطاعم ومتاجر صغيرة. في كثير من الأزقة درج وحجارة غير مستوية.', 'Η παλιά συνοικία κάτω από την Ακρόπολη, με ταβέρνες και μαγαζιά. Πολλά στενά έχουν σκαλιά.'] },
  { id: 'syntagma', icon: 'tree-pine', lat: 37.9755, lon: 23.7348, name: ['Syntagma Square', 'כיכר סינטגמה', 'ساحة سينتاغما', 'Πλατεία Συντάγματος'],
    info: ['The city’s Christmas tree and the free New Year’s Eve concert are here. Metro lines 2 and 3.', 'כאן עץ חג המולד של העיר וקונצרט ערב השנה החדשה, בכניסה חופשית. מטרו קווים 2 ו־3.', 'هنا شجرة الميلاد وحفل ليلة رأس السنة المجاني. المترو خطا 2 و3.', 'Το χριστουγεννιάτικο δέντρο και η δωρεάν συναυλία της Πρωτοχρονιάς. Μετρό γραμμές 2 και 3.'], src: 'https://insightsgreece.com/best-festive-performances-athens-december-2026/' },
  { id: 'ermou', icon: 'shopping-bag', lat: 37.9766, lon: 23.7300, name: ['Ermou Street', 'רחוב ארמו', 'شارع إرمو', 'Οδός Ερμού'],
    info: ['Pedestrian shopping street from Syntagma to Monastiraki. Many shops close early on 31 December and stay shut on 1 January.', 'מדרחוב קניות מסינטגמה עד מונסטיראקי. חנויות רבות נסגרות מוקדם ב־31 בדצמבר וסגורות ב־1 בינואר.', 'شارع تسوق للمشاة من سينتاغما إلى موناستيراكي. تغلق متاجر كثيرة مبكراً في 31 ديسمبر وتبقى مغلقة في 1 يناير.', 'Πεζόδρομος αγορών από Σύνταγμα έως Μοναστηράκι. Πολλά καταστήματα κλείνουν νωρίς 31/12 και μένουν κλειστά 1/1.'] },
  { id: 'monastiraki', icon: 'store', lat: 37.9761, lon: 23.7257, name: ['Monastiraki', 'מונסטיראקי', 'موناستيراكي', 'Μοναστηράκι'],
    info: ['Market streets and a busy square. Keep phones and wallets zipped away in crowds. Metro lines 1 and 3.', 'רחובות שוק וכיכר הומה. שמרו טלפונים וארנקים בתיק סגור. מטרו קווים 1 ו־3.', 'شوارع سوق وساحة مزدحمة. أبقوا الهواتف والمحافظ في حقيبة مغلقة. المترو خطا 1 و3.', 'Αγορά και πολυσύχναστη πλατεία. Προσοχή στα προσωπικά αντικείμενα. Μετρό γραμμές 1 και 3.'] },
  { id: 'little-kook', icon: 'cake-slice', lat: 37.9777, lon: 23.7243, name: ['Little Kook', 'ליטל קוק', 'ليتل كوك', 'Little Kook'],
    info: ['Fairy-tale dessert café at Karaiskaki 17. Listed hours 09:00–00:00. Expect a queue. +30 210 321 4144', 'קפה קינוחים בסגנון אגדות, Karaiskaki 17. שעות מפורסמות 09:00–00:00. צפוי תור. ‎+30 210 321 4144', 'مقهى حلويات بأجواء خيالية، Karaiskaki 17. الساعات المعلنة 09:00–00:00. توقعوا طابوراً. ‎+30 210 321 4144', 'Παραμυθένιο καφέ, Καραϊσκάκη 17. Ώρες 09:00–00:00. Αναμένεται ουρά. +30 210 321 4144'], url: 'https://littlekook.gr', src: 'https://littlekook.gr/visit-us-contact/' },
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
  { id: 'airport', icon: 'plane', lat: 37.9364, lon: 23.9445, name: ['Athens Airport (ATH)', 'שדה התעופה אתונה (ATH)', 'مطار أثينا (ATH)', 'Αεροδρόμιο Αθηνών (ATH)'],
    info: ['Metro line 3, bus X95 and the taxi rank are outside arrivals. Fares are on the Transport page.', 'מטרו קו 3, אוטובוס X95 ותחנת מוניות מחוץ לאולם הנכנסים. המחירים בעמוד התחבורה.', 'مترو الخط 3 وحافلة X95 وموقف التاكسي خارج صالة الوصول. الأسعار في صفحة المواصلات.', 'Μετρό γραμμή 3, λεωφορείο X95 και ταξί έξω από τις αφίξεις. Τιμές στη σελίδα Μετακίνηση.'], url: 'https://www.aia.gr/en' },
];

const A = (date, time, icon, title, place, note) => ({ date, time, icon, title, place: place || '', note: note || '', done: false });
const bf = ['Breakfast', 'ארוחת בוקר', 'فطور', 'Πρωινό'], lunch = ['Lunch', 'ארוחת צהריים', 'غداء', 'Μεσημεριανό'], din = ['Dinner', 'ארוחת ערב', 'عشاء', 'Δείπνο'], rest = ['Rest at the hotel', 'מנוחה במלון', 'استراحة في الفندق', 'Ξεκούραση στο ξενοδοχείο'];
const [d1, d2, d3, d4, d5, d6, d7] = DATES;
export const PLAN = [
  A(d1, '', 'plane-landing', ['Fly to Athens, collect luggage, transfer to the hotel', 'טיסה לאתונה, איסוף מזוודות והגעה למלון', 'السفر إلى أثينا واستلام الأمتعة والانتقال إلى الفندق', 'Πτήση, αποσκευές, μεταφορά στο ξενοδοχείο'], 'airport'),
  A(d1, '18:15', 'tree-pine', ['Syntagma Square and the Christmas tree', 'כיכר סינטגמה ועץ חג המולד', 'ساحة سينتاغما وشجرة الميلاد', 'Σύνταγμα και το δέντρο'], 'syntagma'),
  A(d1, '18:45', 'shopping-bag', ['Walk down Ermou Street', 'טיול ברחוב ארמו', 'نزهة في شارع إرمو', 'Βόλτα στην Ερμού'], 'ermou'),
  A(d1, '19:45', 'utensils', din),
  A(d2, '08:30', 'coffee', bf),
  A(d2, '09:30', 'landmark', ['Acropolis', 'האקרופוליס', 'الأكروبوليس', 'Ακρόπολη'], 'acropolis', ['Timed tickets needed. Wear shoes with grip; the marble is slippery when wet.', 'נדרשים כרטיסים לשעה קבועה. נעלו נעליים לא מחליקות, השיש חלק כשהוא רטוב.', 'تلزم تذاكر بموعد محدد. البسوا أحذية مانعة للانزلاق فالرخام زلق عند البلل.', 'Χρειάζονται εισιτήρια με ώρα. Αντιολισθητικά παπούτσια.']),
  A(d2, '11:30', 'amphora', ['Acropolis Museum', 'מוזיאון האקרופוליס', 'متحف الأكروبوليس', 'Μουσείο Ακρόπολης'], 'acropolis-museum'),
  A(d2, '13:30', 'utensils', ['Lunch in Plaka', 'צהריים בפלאקה', 'غداء في بلاكا', 'Φαγητό στην Πλάκα'], 'plaka'),
  A(d2, '15:00', 'bed', rest),
  A(d2, '17:00', 'cake-slice', ['Monastiraki, Psyrri and Little Kook', 'מונסטיראקי, פסירי וליטל קוק', 'موناستيراكي وبسيري وليتل كوك', 'Μοναστηράκι, Ψυρρή, Little Kook'], 'little-kook'),
  A(d2, '19:30', 'utensils', din),
  A(d3, '09:00', 'coffee', bf),
  A(d3, '10:30', 'trees', ['National Garden', 'הגן הלאומי', 'الحديقة الوطنية', 'Εθνικός Κήπος'], 'national-garden'),
  A(d3, '12:00', 'medal', ['Panathenaic Stadium', 'האצטדיון הפנאתנאי', 'الملعب الباناثينايكي', 'Παναθηναϊκό Στάδιο'], 'stadium'),
  A(d3, '13:30', 'utensils', lunch, '', ['Shops and museums start closing around 15:00 today.', 'היום חנויות ומוזיאונים מתחילים להיסגר בסביבות 15:00.', 'تبدأ المتاجر والمتاحف بالإغلاق نحو 15:00 اليوم.', 'Σήμερα πολλά κλείνουν γύρω στις 15:00.']),
  A(d3, '15:00', 'bed', rest),
  A(d3, '19:00', 'utensils', ['Festive dinner', 'ארוחה חגיגית', 'عشاء احتفالي', 'Γιορτινό δείπνο'], '', ['Reserve ahead for New Year’s Eve.', 'הזמינו מקום מראש לערב השנה החדשה.', 'احجزوا مسبقاً لليلة رأس السنة.', 'Κάντε κράτηση.']),
  A(d3, '22:30', 'party-popper', ['New Year at Syntagma Square', 'השנה החדשה בכיכר סינטגמה', 'رأس السنة في ساحة سينتاغما', 'Πρωτοχρονιά στο Σύνταγμα'], 'syntagma', ['Free concert from 22:00, countdown at midnight. Agree on a meeting point first. The metro stops early tonight, so plan to walk back. With younger children, visit the ice rink at SNFCC earlier instead.', 'קונצרט חינם מ־22:00 וספירה לאחור בחצות. קבעו נקודת מפגש מראש. המטרו מפסיק מוקדם, לכן תכננו לחזור ברגל. עם ילדים קטנים אפשר ללכת במקום זאת למשטח ההחלקה ב־SNFCC בשעה מוקדמת יותר.', 'حفل مجاني من 22:00 والعد التنازلي عند منتصف الليل. اتفقوا على نقطة لقاء أولاً. يتوقف المترو مبكراً الليلة فخططوا للعودة مشياً. مع الأطفال الصغار يمكن زيارة حلبة التزلج في SNFCC أبكر بدلاً من ذلك.', 'Δωρεάν συναυλία από 22:00. Ορίστε σημείο συνάντησης. Το μετρό σταματά νωρίς. Με μικρά παιδιά, πηγαίνετε νωρίτερα στο παγοδρόμιο του ΚΠΙΣΝ.']),
  A(d4, '10:00', 'coffee', bf),
  A(d4, '11:30', 'footprints', ['Walk in Plaka', 'טיול בפלאקה', 'نزهة في بلاكا', 'Βόλτα στην Πλάκα'], 'plaka', ['Museums, ancient sites and most shops are closed today.', 'מוזיאונים, אתרים עתיקים ורוב החנויות סגורים היום.', 'المتاحف والمواقع الأثرية ومعظم المتاجر مغلقة اليوم.', 'Μουσεία, αρχαιολογικοί χώροι και τα περισσότερα μαγαζιά είναι κλειστά.']),
  A(d4, '13:30', 'utensils', lunch),
  A(d4, '15:30', 'sailboat', ['Flisvos Marina', 'מרינה פליסבוס', 'مارينا فليسفوس', 'Μαρίνα Φλοίσβου'], 'flisvos'),
  A(d4, '18:00', 'coffee', ['Hot chocolate', 'שוקו חם', 'شوكولاتة ساخنة', 'Ζεστή σοκολάτα']),
  A(d4, '19:30', 'utensils', din),
  A(d5, '08:30', 'coffee', bf),
  A(d5, '10:00', 'paw-print', ['Attica Zoological Park', 'גן החיות של אטיקה', 'حديقة حيوان أتيكا', 'Αττικό Ζωολογικό Πάρκο'], 'zoo'),
  A(d5, '13:30', 'utensils', lunch),
  A(d5, '15:30', 'bed', rest),
  A(d5, '17:30', 'shopping-bag', ['Shopping and Christmas lights', 'קניות ואורות חג', 'تسوق وأضواء العيد', 'Ψώνια και γιορτινά φώτα'], 'ermou'),
  A(d5, '19:30', 'utensils', din),
  A(d6, '09:00', 'coffee', bf),
  A(d6, '10:30', 'mountain', ['Lycabettus Hill', 'גבעת ליקביטוס', 'تلة ليكابيتوس', 'Λυκαβηττός'], 'lycabettus'),
  A(d6, '13:00', 'utensils', lunch),
  A(d6, '15:30', 'snowflake', ['SNFCC park and ice rink', 'פארק SNFCC ומשטח ההחלקה', 'حديقة SNFCC وحلبة التزلج', 'ΚΠΙΣΝ και παγοδρόμιο'], 'snfcc'),
  A(d6, '18:30', 'utensils', din),
  A(d6, '20:30', 'luggage', ['Pack and check in online', 'אריזה וצ׳ק־אין מקוון', 'حزم الأمتعة وتسجيل الدخول للرحلة', 'Βαλίτσες και online check-in']),
  A(d7, '', 'luggage', ['Check out and go to the airport', 'צ׳ק־אאוט ונסיעה לשדה התעופה', 'مغادرة الفندق والذهاب إلى المطار', 'Αναχώρηση για το αεροδρόμιο'], 'airport'),
];

export const TRANSPORT = [
  { icon: 'car-taxi-front', name: ['Taxi: airport and centre', 'מונית: שדה התעופה והמרכז', 'تاكسي: المطار والوسط', 'Ταξί: αεροδρόμιο – κέντρο'], text: ['Flat fare per car: €50 from 05:00 to midnight, €65 from midnight to 05:00. About 35–50 minutes. A standard taxi takes 4 passengers, so 6 people need two cars or a pre-booked van.', 'מחיר קבוע לרכב: €50 בין 05:00 לחצות, €65 בין חצות ל־05:00. כ־35–50 דקות. מונית רגילה לוקחת 4 נוסעים, לכן 6 אנשים צריכים שתי מוניות או ואן בהזמנה מראש.', 'سعر ثابت للسيارة: ‎€50 من 05:00 حتى منتصف الليل، و‎€65 من منتصف الليل حتى 05:00. نحو 35–50 دقيقة. التاكسي العادي يتسع لأربعة ركاب، لذا يحتاج 6 أشخاص إلى سيارتين أو فان محجوز.', 'Σταθερή τιμή ανά όχημα: €50 (05:00–24:00), €65 (00:00–05:00). Περίπου 35–50 λεπτά. Έως 4 επιβάτες, άρα 6 άτομα χρειάζονται δύο ταξί ή βαν.'], src: 'https://nearathensairport.com/getting-to-athens-airport/' },
  { icon: 'train-front', name: ['Metro line 3 to and from the airport', 'מטרו קו 3 משדה התעופה ואליו', 'المترو الخط 3 من المطار وإليه', 'Μετρό γραμμή 3, αεροδρόμιο'], text: ['€9 one way, €4.50 reduced. About 40 minutes to Syntagma, every 36 minutes. Usual times: first from Syntagma 05:53, first from the airport 06:10, last from the airport 23:34. Holiday timetables run until 6 January.', '€9 לכיוון, €4.50 מוזל. כ־40 דקות לסינטגמה, כל 36 דקות. זמנים רגילים: ראשון מסינטגמה 05:53, ראשון משדה התעופה 06:10, אחרון משדה התעופה 23:34. עד 6 בינואר פועלים לוחות זמנים של חג.', '‎€9 باتجاه واحد، ‎€4.50 مخفضة. نحو 40 دقيقة إلى سينتاغما، كل 36 دقيقة. الأوقات المعتادة: الأول من سينتاغما 05:53، الأول من المطار 06:10، الأخير من المطار 23:34. جداول العطلات سارية حتى 6 يناير.', '€9 απλό, €4,50 μειωμένο. Περίπου 40 λεπτά, ανά 36 λεπτά. Πρώτο από Σύνταγμα 05:53, από αεροδρόμιο 06:10, τελευταίο 23:34. Εορταστικά δρομολόγια έως 6/1.'], src: 'https://www.athenstourism.org/athens-airport-to-city-center-transport/' },
  { icon: 'bus', name: ['Bus X95, day and night', 'אוטובוס X95, יום ולילה', 'الحافلة X95 ليلاً ونهاراً', 'Λεωφορείο X95, όλο το 24ωρο'], text: ['Syntagma to the airport, 24 hours. €5.50, reduced €2.70. Allow 60–90 minutes.', 'סינטגמה–שדה התעופה, 24 שעות. €5.50, מוזל €2.70. הקציבו 60–90 דקות.', 'سينتاغما–المطار على مدار الساعة. ‎€5.50، ومخفضة ‎€2.70. خصصوا 60–90 دقيقة.', 'Σύνταγμα–αεροδρόμιο, 24 ώρες. €5,50, μειωμένο €2,70. Υπολογίστε 60–90 λεπτά.'], src: 'https://colorshotel.gr/en/athens-airport-to-city-centre/' },
  { icon: 'ticket', name: ['City ticket', 'כרטיס עירוני', 'تذكرة المدينة', 'Εισιτήριο πόλης'], text: ['€1.20 for metro, bus and tram in the city. It is not valid on the metro to the airport.', '€1.20 למטרו, אוטובוס וטראם בעיר. לא תקף במטרו לשדה התעופה.', '‎€1.20 للمترو والحافلة والترام داخل المدينة. لا تصلح لمترو المطار.', '€1,20 για μετρό, λεωφορείο και τραμ. Δεν ισχύει για το αεροδρόμιο.'], src: 'https://www.athenstravelguides.com/posts/athens-metro-guide/' },
  { icon: 'calendar-clock', name: ['Holiday service', 'תחבורה בחגים', 'المواصلات في العطلة', 'Εορταστικά δρομολόγια'], text: ['Metro and trams stop early on 31 December. Last year the final metro left Syntagma at 23:03. Buses run a Sunday timetable on 1 January.', 'ב־31 בדצמבר המטרו והטראם מפסיקים מוקדם. בשנה שעברה המטרו האחרון יצא מסינטגמה ב־23:03. ב־1 בינואר האוטובוסים פועלים לפי לוח יום ראשון.', 'يتوقف المترو والترام مبكراً في 31 ديسمبر. العام الماضي غادر آخر مترو سينتاغما عند 23:03. وتعمل الحافلات بجدول الأحد في 1 يناير.', 'Μετρό και τραμ σταματούν νωρίς στις 31/12. Πέρσι το τελευταίο μετρό έφυγε από Σύνταγμα στις 23:03. 1/1 δρομολόγια Κυριακής.'], src: 'https://www.news247.gr/en/public-transport-todays-bus-trolleybus-metro-and-tram-schedules-which-lines-will-run-around-the-clock/' },
];

export const FESTIVE = [
  { icon: 'party-popper', place: 'syntagma', name: ['31 Dec: New Year at Syntagma', '31 בדצמבר: השנה החדשה בסינטגמה', '31 ديسمبر: رأس السنة في سينتاغما', '31/12: Πρωτοχρονιά στο Σύνταγμα'], text: ['Free. The city orchestra opens at 22:00, then Helena Paparizou, Christos Mastoras, Panos Mouzourakis and Paola. Quiet fireworks are reported for midnight. It gets very crowded.', 'חינם. תזמורת העיר פותחת ב־22:00, ואחריה הלנה פפריזו, כריסטוס מסטוראס, פאנוס מוזוראקיס ופאולה. לפי הפרסומים יהיו בחצות זיקוקים שקטים. צפוי צפוף מאוד.', 'مجاناً. تفتتح أوركسترا المدينة عند 22:00، ثم هيلينا باباريزو وخريستوس ماستوراس وبانوس موزوراكيس وباولا. ويُذكر أن ألعاباً نارية هادئة ستُطلق عند منتصف الليل. ازدحام شديد متوقع.', 'Δωρεάν. Φιλαρμονική στις 22:00, μετά Παπαρίζου, Μάστορας, Μουζουράκης, Πάολα. Αναφέρονται αθόρυβα πυροτεχνήματα. Πολύς κόσμος.'], src: 'https://www.travel.gr/en/experiences-ee/christmas-in-athens-2026-festive-villages-light-shows-and-holiday-celebrations/' },
  { icon: 'snowflake', place: 'snfcc', name: ['31 Dec: SNFCC party and ice rink', '31 בדצמבר: מסיבה ומשטח החלקה ב־SNFCC', '31 ديسمبر: حفل وحلبة تزلج في SNFCC', '31/12: Γιορτή στο ΚΠΙΣΝ'], text: ['Free music from 22:30 and midnight fireworks. The rink is listed as open until 02:00 that night. Children can go earlier; the lights come on at 17:00.', 'מוזיקה חינם מ־22:30 וזיקוקים בחצות. לפי הפרסום המשטח פתוח באותו לילה עד 02:00. אפשר להגיע עם ילדים מוקדם יותר; האורות נדלקים ב־17:00.', 'موسيقى مجانية من 22:30 وألعاب نارية عند منتصف الليل. الحلبة مفتوحة تلك الليلة حتى 02:00 حسب المنشور. يمكن الحضور مع الأطفال أبكر؛ تُضاء الأنوار عند 17:00.', 'Δωρεάν μουσική από 22:30 και πυροτεχνήματα. Παγοδρόμιο έως 02:00. Τα φώτα ανάβουν στις 17:00.'], src: 'https://www.snfcc.org/en/event/new-year-s-eve-party/' },
  { icon: 'store', place: '', name: ['Christmas Factory, Gazi', 'Christmas Factory, גאזי', 'Christmas Factory، غازي', 'Christmas Factory, Γκάζι'], text: ['Christmas park at Technopolis, listed from €5, running into early January. Check dates before going.', 'פארק חג מולד בטכנופוליס, לפי הפרסום מ־€5, עד תחילת ינואר. בדקו תאריכים לפני שיוצאים.', 'حديقة ميلادية في تكنوبوليس، من ‎€5 حسب المنشور، حتى أوائل يناير. تحققوا من التواريخ قبل الذهاب.', 'Στην Τεχνόπολη, από €5, έως αρχές Ιανουαρίου. Ελέγξτε ημερομηνίες.'], src: 'https://adventuresinathens.com/athens-christmas-events' },
  { icon: 'calendar-x', place: '', name: ['1 Jan: what’s closed', '1 בינואר: מה סגור', '1 يناير: ما المغلق', '1/1: τι είναι κλειστό'], text: ['The Acropolis, state museums, the stadium and most shops are closed. Cafés, the seafront and the SNFCC ice rink are good options.', 'האקרופוליס, מוזיאוני המדינה, האצטדיון ורוב החנויות סגורים. בתי קפה, החוף ומשטח ההחלקה ב־SNFCC הם אפשרויות טובות.', 'الأكروبوليس والمتاحف الحكومية والملعب ومعظم المتاجر مغلقة. المقاهي والواجهة البحرية وحلبة SNFCC خيارات جيدة.', 'Ακρόπολη, κρατικά μουσεία, Στάδιο και τα περισσότερα μαγαζιά κλειστά. Καφέ, παραλία και παγοδρόμιο ΚΠΙΣΝ είναι καλές επιλογές.'], src: 'https://colorshotel.gr/en/christmas-in-athens/' },
];

// Greek | say it | English | Hebrew | Arabic
export const PHRASES = `Γεια σας|YA sas|Hello|שלום|مرحباً
Ευχαριστώ|ef-ha-ri-STO|Thank you|תודה|شكراً
Παρακαλώ|pa-ra-ka-LO|Please / you’re welcome|בבקשה|من فضلك / عفواً
Ναι|ne|Yes|כן|نعم
Όχι|O-hi|No|לא|لا
Συγγνώμη|sig-NO-mi|Sorry / excuse me|סליחה|عذراً
Καλημέρα|ka-li-ME-ra|Good morning|בוקר טוב|صباح الخير
Καλησπέρα|ka-lis-PE-ra|Good evening|ערב טוב|مساء الخير
Καλή χρονιά!|ka-LI hro-NIA|Happy New Year!|שנה טובה!|سنة سعيدة!
Μιλάτε αγγλικά;|mi-LA-te an-gli-KA|Do you speak English?|האם אתם מדברים אנגלית?|هل تتحدثون الإنجليزية؟
Δεν καταλαβαίνω|then ka-ta-la-VE-no|I don’t understand|אני לא מבין/ה|لا أفهم
Πόσο κάνει;|PO-so KA-ni|How much is it?|כמה זה עולה?|كم السعر؟
Τον λογαριασμό, παρακαλώ|ton lo-ga-rias-MO, pa-ra-ka-LO|The bill, please|את החשבון, בבקשה|الحساب من فضلك
Ένα τραπέζι για έξι|E-na tra-PE-zi ya E-xi|A table for six|שולחן לשישה|طاولة لستة أشخاص
Νερό|ne-RO|Water|מים|ماء
Χωρίς χοιρινό|ho-RIS hi-ri-NO|Without pork|בלי חזיר|بدون لحم خنزير
Χωρίς κρέας|ho-RIS KRE-as|Without meat|בלי בשר|بدون لحم
Έχω αλλεργία σε…|E-ho a-ler-YI-a se|I’m allergic to…|יש לי אלרגיה ל…|لدي حساسية من…
Πού είναι η τουαλέτα;|pu I-ne i tua-LE-ta|Where is the toilet?|איפה השירותים?|أين الحمام؟
Πού είναι το μετρό;|pu I-ne to me-TRO|Where is the metro?|איפה המטרו?|أين المترو؟
Στο αεροδρόμιο, παρακαλώ|sto a-e-ro-THRO-mio, pa-ra-ka-LO|To the airport, please|לשדה התעופה, בבקשה|إلى المطار من فضلك
Σε αυτή τη διεύθυνση, παρακαλώ|se af-TI ti thi-EF-thin-si, pa-ra-ka-LO|To this address, please|לכתובת הזאת, בבקשה|إلى هذا العنوان من فضلك
Βοήθεια!|vo-I-thi-a|Help!|הצילו!|النجدة!
Χρειάζομαι γιατρό|hri-A-zo-me ya-TRO|I need a doctor|אני צריך/ה רופא|أحتاج إلى طبيب
Χάθηκε το παιδί μου|HA-thi-ke to pe-THI mu|My child is lost|הילד/ה שלי הלך/ה לאיבוד|ضاع طفلي
Πού είναι το φαρμακείο;|pu I-ne to far-ma-KI-o|Where is the pharmacy?|איפה בית המרקחת?|أين الصيدلية؟`.split('\n').map(l => l.split('|'));

export const CHECK = [
  ['Passports for everyone', 'דרכונים לכולם', 'جوازات سفر للجميع', 'Διαβατήρια'], ['Boarding passes saved in Documents', 'כרטיסי עלייה למטוס שמורים במסמכים', 'بطاقات الصعود محفوظة في المستندات', 'Κάρτες επιβίβασης στα Έγγραφα'],
  ['Travel insurance details', 'פרטי ביטוח נסיעות', 'تفاصيل تأمين السفر', 'Ταξιδιωτική ασφάλεια'], ['Hotel address saved in the app', 'כתובת המלון שמורה באפליקציה', 'عنوان الفندق محفوظ في التطبيق', 'Διεύθυνση ξενοδοχείου στην εφαρμογή'],
  ['Offline map downloaded', 'המפה הורדה לשימוש ללא אינטרנט', 'تنزيل الخريطة بدون إنترنت', 'Λήψη χάρτη'], ['Acropolis tickets booked', 'כרטיסים לאקרופוליס הוזמנו', 'حجز تذاكر الأكروبوليس', 'Εισιτήρια Ακρόπολης'],
  ['Medicines in hand luggage', 'תרופות בתיק היד', 'الأدوية في حقيبة اليد', 'Φάρμακα στη χειραποσκευή'], ['Phone chargers and a power bank', 'מטענים וסוללה ניידת', 'شواحن وبطارية متنقلة', 'Φορτιστές και power bank'],
  ['Warm coats and an umbrella', 'מעילים חמים ומטרייה', 'معاطف دافئة ومظلة', 'Παλτά και ομπρέλα'], ['Shoes with good grip', 'נעליים לא מחליקות', 'أحذية مانعة للانزلاق', 'Αντιολισθητικά παπούτσια'], ['Roaming or eSIM set up', 'חבילת גלישה או eSIM', 'التجوال أو eSIM', 'Roaming ή eSIM'],
];

const COL = ['#4FA8FF', '#FF7EB6', '#4FD39B', '#F5C84C', '#B69CFF', '#FF9D5C'];
export const colour = i => COL[i % COL.length];
let n = 0;
export const uid = () => Date.now().toString(36) + (n++).toString(36) + Math.random().toString(36).slice(2, 6);
export function defaults() {
  const nm = (en, he, ar, el) => [en, he, ar, el];
  return {
    app: 'athens-live', v: 1, lang: '', me: '',
    members: [1, 2, 3, 4, 5, 6].map((i, k) => ({ id: 'm' + i, name: k < 4 ? nm(`Adult ${i}`, `מבוגר ${i}`, `بالغ ${i}`, `Ενήλικας ${i}`) : nm(`Child ${i - 4}`, `ילד/ה ${i - 4}`, `طفل ${i - 4}`, `Παιδί ${i - 4}`), kind: k < 4 ? 'adult' : 'child', phone: '', color: colour(k) })),
    flights: [{ id: 'out', dir: 'outbound', no: '', from: 'TLV', to: 'ATH', dep: '', arr: '', ref: '' }, { id: 'in', dir: 'inbound', no: '', from: 'ATH', to: 'TLV', dep: '', arr: '', ref: '' }],
    hotel: { name: '', address: '', phone: '', ref: '', note: '', lat: null, lon: null, checkin: '2026-12-29', checkout: '2027-01-04' },
    plan: PLAN.map(a => ({ id: uid(), ...a })), expenses: [], rate: { v: null, ts: 0 }, target: null,
    meeting: [], locs: {}, contacts: [], check: CHECK.map(title => ({ id: uid(), title, done: false })), favs: [], weather: null, avoidSteps: false, voice: false, installSeen: false,
  };
}
