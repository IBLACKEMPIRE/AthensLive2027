// One line per string: key|English|עברית|العربية|Ελληνικά
const RAW = `
home|Home|בית|الرئيسية|Αρχική
trip|Trip|הטיול|الرحلة|Ταξίδι
map|Map|מפה|الخريطة|Χάρτης
family|Family|משפחה|العائلة|Οικογένεια
more|More|עוד|المزيد|Περισσότερα
gm|Good morning|בוקר טוב|صباح الخير|Καλή σας μέρα
ga|Good afternoon|אחר צהריים טובים|مساء الخير|Καλό απόγευμα
ge|Good evening|ערב טוב|مساء الخير|Καλό βράδυ
gx|Happy holidays|חג שמח|أعياد سعيدة|Χρόνια πολλά
gy|Happy New Year|שנה טובה|سنة سعيدة|Ευτυχισμένο το νέο έτος
upNext|Up next|הבא בתור|التالي|Επόμενο
firstUp|First up|מתחילים עם|البداية|Πρώτο
week|Your holiday week|שבוע החופשה שלכם|أسبوع عطلتكم|Η γιορτινή εβδομάδα σας
seeAll|See all|הצגת הכול|عرض الكل|Όλα
essentials|Everything you need|כל מה שצריך|كل ما تحتاجونه|Όλα όσα χρειάζεστε
look|Appearance|מראה|المظهر|Εμφάνιση
light|Bright|בהיר|فاتح|Φωτεινό
night|Night|לילה|ليلي|Νυχτερινό
auto|Same as phone|כמו בטלפון|مثل الهاتف|Όπως το κινητό
credits|Photo credits|קרדיטים לתמונות|حقوق الصور|Φωτογραφίες
creditsNote|All photos come from Wikimedia Commons under open licences. We resized them.|כל התמונות מוויקישיתוף ברישיונות פתוחים. שינינו את גודלן.|جميع الصور من Wikimedia Commons برخص مفتوحة. غيّرنا أحجامها.|Όλες οι φωτογραφίες είναι από το Wikimedia Commons με ανοιχτές άδειες. Αλλάξαμε το μέγεθος.
illusP|Festive photo, not this place|תמונת אווירה, לא מהמקום עצמו|صورة أجواء، ليست للمكان نفسه|Ενδεικτική φωτογραφία
progress|{a} of {b} done|{a} מתוך {b} בוצעו|تم {a} من {b}|Έγιναν {a} από {b}
allDone|All done. Enjoy the evening!|הכול בוצע. תיהנו מהערב!|اكتمل كل شيء. استمتعوا بالمساء!|Όλα έγιναν. Καλό βράδυ!
gmaps|Google Maps|גוגל מפות|خرائط Google|Google Maps
video|Video|סרטון|فيديو|Βίντεο
playVideo|Play video|הפעלת הסרטון|تشغيل الفيديو|Αναπαραγωγή
videoBy|Video: {c}, on YouTube. Needs internet.|סרטון: {c}, ביוטיוב. דורש אינטרנט.|فيديو: {c} على يوتيوب. يحتاج إلى إنترنت.|Βίντεο: {c}, στο YouTube. Θέλει ίντερνετ.
openYT|Open in YouTube|פתיחה ביוטיוב|فتح في يوتيوب|Άνοιγμα στο YouTube
vidNet|The video needs internet. The text works offline.|הסרטון דורש אינטרנט. הטקסט זמין גם בלי חיבור.|يحتاج الفيديو إلى إنترنت. النص متاح دون اتصال.|Το βίντεο θέλει ίντερνετ. Το κείμενο όχι.
aboutPlace|About the place|על המקום|عن المكان|Για το μέρος
kidsTip|With the children|טיפ לילדים|مع الأطفال|Με τα παιδιά
practical|Hours and prices|שעות, מחירים ומידע שימושי|الأوقات والأسعار|Ώρες και τιμές
videoInfo|Video and info|סרטון ומידע|فيديو ومعلومات|Βίντεο και πληροφορίες
dayMap|Today’s route|המסלול של היום|مسار اليوم|Η διαδρομή της ημέρας
dayStops|Stops, times and distances|תחנות, שעות ומרחקים|المحطات والأوقات والمسافات|Στάσεις, ώρες και αποστάσεις
orRide|long walk, consider the metro or a taxi|הליכה ארוכה, אפשר במטרו או במונית|مشي طويل، يمكن بالمترو أو التاكسي|μεγάλη διαδρομή, ίσως μετρό ή ταξί
taxi|Taxi|מונית|تاكسي|Ταξί
before|Book ahead|הזמנות|الحجوزات|Κρατήσεις
beforeT|Before you fly|לפני הטיסה|قبل السفر|Πριν το ταξίδι
beforeS|Tickets, tables and rides: {a} of {b} done|כרטיסים, מסעדות ונסיעות: {a} מתוך {b} בוצעו|تذاكر ومطاعم ومواصلات: {a} من {b}|Εισιτήρια, τραπέζια, μεταφορές: {a} από {b}
orderTaxi|Order a taxi|הזמנת מונית|اطلب تاكسي|Κλήση ταξί
rideFrom|From|מאיפה|من|Από
estHotel|Until your location is on in Athens, the estimate is from the hotel.|עד שהמיקום יופעל באתונה, ההערכה מחושבת מהמלון.|إلى أن يعمل تحديد الموقع في أثينا، يُحسب التقدير من الفندق.|Μέχρι να ενεργοποιηθεί η θέση στην Αθήνα, η εκτίμηση είναι από το ξενοδοχείο.
rideTo|To|לאן|إلى|Προς
myLoc|My location|המיקום שלי|موقعي|Η θέση μου
estFare|Estimated price for one car|הערכת מחיר למונית אחת|السعر التقديري لسيارة|Εκτίμηση για ένα ταξί
flatFare|Fixed official price for one car|מחיר רשמי קבוע למונית אחת|سعر رسمي ثابت لسيارة|Σταθερή επίσημη τιμή
nightFare|00:00–05:00: {v}|בין 00:00 ל־05:00: {v}|00:00–05:00: ‏{v}|00:00–05:00: {v}
carsN|{n} passengers need {c} standard taxis: {v} in total|{n} נוסעים צריכים {c} מוניות רגילות: יחד {v}|{n} ركاب يحتاجون {c} سيارات: المجموع {v}|{n} επιβάτες, {c} ταξί: σύνολο {v}
fareNote|Worked out from the official tariff, not a live quote. The app shows its own price before you order.|חישוב לפי התעריף הרשמי, לא הצעת מחיר חיה. המחיר של כל אפליקציה מופיע אצלה לפני ההזמנה.|محسوب حسب التعرفة الرسمية وليس سعراً مباشراً. يعرض التطبيق سعره قبل الطلب.|Υπολογισμός από το επίσημο τιμολόγιο, όχι ζωντανή τιμή.
openApp|Open {a}|פתיחת {a}|افتح {a}|Άνοιγμα {a}
pasteDest|The address is copied when you tap. Paste it as the destination.|הכתובת מועתקת בלחיצה. מדביקים אותה כיעד באפליקציה.|يُنسخ العنوان عند الضغط. الصقوه كوجهة.|Η διεύθυνση αντιγράφεται. Επικολλήστε την ως προορισμό.
cheapT|How to pay less|איך לשלם פחות|كيف تدفعون أقل|Πώς να πληρώσετε λιγότερο
cheap1|Every app sends a licensed taxi at the same tariff. Open Uber and Bolt, compare the two prices and order the lower one.|כל האפליקציות שולחות מונית מורשית באותו תעריף. פתחו Uber ו־Bolt, השוו את שני המחירים והזמינו את הזול.|كل التطبيقات ترسل تاكسي مرخصاً بالتعرفة نفسها. قارنوا بين Uber وBolt واطلبوا الأرخص.|Όλες στέλνουν ταξί με το ίδιο τιμολόγιο. Συγκρίνετε Uber και Bolt.
cheap2|For six people, also check one XL car in Freenow before you order two taxis.|לשישה נוסעים, בדקו גם רכב XL אחד ב־Freenow לפני שמזמינים שתי מוניות.|لستة أشخاص، تحققوا أيضاً من سيارة XL واحدة في Freenow.|Για έξι άτομα δείτε και ένα XL στο Freenow.
cheap3|The metro is much cheaper in the centre: €1.20 a person. To the airport it is €9 a person.|במרכז המטרו זול בהרבה: €1.20 לאדם. לשדה התעופה €9 לאדם.|المترو أرخص بكثير في الوسط: ‎€1.20 للشخص، وإلى المطار ‎€9.|Το μετρό είναι πιο φθηνό: €1,20, προς αεροδρόμιο €9.
trackT|Follow the ride|מעקב אחרי הנסיעה|تتبع الرحلة|Παρακολούθηση
track1|After ordering, the taxi app shows the car on a map, the driver and the plate number. Use its Share trip button to let the family follow you.|אחרי ההזמנה רואים באפליקציית המוניות את הרכב על המפה, את הנהג ואת מספר הרכב. בכפתור שיתוף הנסיעה שלה המשפחה יכולה לעקוב.|بعد الطلب يعرض التطبيق السيارة على الخريطة والسائق ورقم اللوحة. استخدموا زر مشاركة الرحلة.|Η εφαρμογή δείχνει το όχημα στον χάρτη, τον οδηγό και την πινακίδα. Μοιραστείτε τη διαδρομή.
noDest|Choose a destination|בחרו יעד|اختاروا وجهة|Επιλέξτε προορισμό
setHotel|Save the hotel’s location to use it here|שמרו את מיקום המלון כדי להשתמש בו כאן|احفظوا موقع الفندق لاستخدامه هنا|Αποθηκεύστε τη θέση του ξενοδοχείου
tickets|Tickets|כרטיסים|تذاكر|Εισιτήρια
register|Registration|הרשמה|التسجيل|Εγγραφή
bookTable|Book a table|הזמנת שולחן|حجز طاولة|Κράτηση
toCheckin|To check-in|לצ׳ק־אין|لتسجيل الدخول|Για check-in
closesAt|Do it before {t}|לסיים עד {t}|أنجزوه قبل {t}|Έως {t}
foodT|Restaurants|מסעדות|مطاعم|Εστιατόρια
foodNote|Confirm by phone that they are open on your date. Most tavernas are fine without a booking at lunch.|ודאו בטלפון שהמקום פתוח בתאריך שלכם. ברוב הטברנות אין צורך להזמין לצהריים.|تأكدوا هاتفياً أن المكان مفتوح في تاريخكم.|Επιβεβαιώστε ότι είναι ανοιχτά την ημέρα σας.
msgT|Message in English, ready to send|הודעה באנגלית, מוכנה לשליחה|رسالة بالإنجليزية جاهزة|Μήνυμα στα αγγλικά
copy|Copy|העתקה|نسخ|Αντιγραφή
noBookT|No booking needed|לא צריך להזמין|لا حاجة للحجز|Χωρίς κράτηση
checked28|Checked on 28 December 2026. Confirm prices and times on the official page.|נבדק ב־28 בדצמבר 2026. ודאו מחירים ושעות בעמוד הרשמי.|تم التحقق في 28 ديسمبر 2026. تأكدوا من الموقع الرسمي.|Έλεγχος 28/12/2026. Επιβεβαιώστε στην επίσημη σελίδα.
airport|Airport to hotel|משדה התעופה למלון|من المطار إلى الفندق|Αεροδρόμιο – ξενοδοχείο
airportS|The cheap way, step by step|הדרך הזולה, צעד אחר צעד|الطريقة الأرخص خطوة بخطوة|Ο οικονομικός τρόπος, βήμα βήμα
bestPick|Our pick for you|הבחירה שלנו בשבילכם|اختيارنا لكم|Η πρότασή μας
bothWays|There and back, everyone together|הלוך ושוב, כולם יחד|ذهاباً وإياباً للجميع|Μετ’ επιστροφής, για όλους
saves|{v} less than taxis|חיסכון של {v} לעומת מוניות|أقل بـ {v} من التاكسي|{v} λιγότερα από τα ταξί
under6|Children under 6 (they ride free)|ילדים מתחת לגיל 6 (נוסעים חינם)|أطفال دون 6 سنوات (مجاناً)|Παιδιά κάτω των 6 (δωρεάν)
compare|All the options|כל האפשרויות|كل الخيارات|Όλες οι επιλογές
arrive|On arrival|ביום ההגעה|عند الوصول|Κατά την άφιξη
goBack|Back to the airport, 4 January|חזרה לשדה התעופה, 4 בינואר|العودة إلى المطار، 4 يناير|Επιστροφή, 4 Ιανουαρίου
walkFromSt|Walk from the station|הליכה מהתחנה למלון|المشي من المحطة|Περπάτημα από τον σταθμό
whenVan|When a van is worth it|מתי עדיף ואן|متى يفضل الفان|Πότε αξίζει το βαν
vanSite|Van from €82|ואן החל מ־82 אירו|فان من ‎€82|Βαν από €82
watchOut|Watch your bags|לשמור על התיקים|انتبهوا للحقائب|Προσοχή στις τσάντες
timetable|Official timetable|לוח זמנים רשמי|الجدول الرسمي|Επίσημο ωράριο
kidsFare|Children aged 6 and over count as a full ticket here, because the reduced fare needs a personal card.|ילדים מגיל 6 מחושבים כאן כרגיל, כי להנחה צריך כרטיס אישי.|الأطفال من 6 سنوات محسوبون بالسعر الكامل لأن التخفيض يتطلب بطاقة شخصية.|Παιδιά από 6 ετών υπολογίζονται με πλήρες εισιτήριο.
leaveAt|leave at {t}|לצאת ב־{t}|الخروج {t}|αναχώρηση {t}
walkNote|Times are at a relaxed family pace, with 5 spare minutes. Longer walks become a metro ride or a taxi. Tap a line for directions.|הזמנים בקצב משפחתי רגוע, עם 5 דקות רזרבה. הליכה ארוכה יותר הופכת לנסיעה במטרו או במונית. הקישו על שורה להוראות.|الأوقات بوتيرة عائلية هادئة مع 5 دقائق احتياط. المشي الأطول يصبح رحلة بالمترو أو التاكسي. اضغطوا على السطر للإرشادات.|Οι χρόνοι είναι για χαλαρό οικογενειακό βάδισμα, με 5 λεπτά περιθώριο. Οι μεγαλύτερες διαδρομές γίνονται με μετρό ή ταξί. Πατήστε για οδηγίες.
backHotel|Back to the hotel|חזרה למלון|العودة إلى الفندق|Επιστροφή στο ξενοδοχείο
passes|Boarding passes and documents|כרטיסי עלייה ומסמכים|بطاقات الصعود والمستندات|Κάρτες επιβίβασης και έγγραφα
passesS|{n} files, open without internet|{n} קבצים, נפתחים בלי אינטרנט|{n} ملفات تفتح بلا إنترنت|{n} αρχεία, χωρίς σύνδεση
addDocsQ|This file has {n} documents|בקובץ יש {n} מסמכים|في الملف {n} مستندات|Το αρχείο έχει {n} έγγραφα
addDocsT|You already have a trip on this phone. Add only the documents, or replace the whole trip?|כבר יש טיול בטלפון הזה. להוסיף רק את המסמכים, או להחליף את כל הטיול?|توجد رحلة على هذا الهاتف. إضافة المستندات فقط أم استبدال الرحلة كلها؟|Υπάρχει ήδη ταξίδι. Προσθήκη μόνο εγγράφων ή αντικατάσταση όλων;
onlyDocs|Only add documents|רק להוסיף מסמכים|إضافة المستندات فقط|Μόνο έγγραφα
replaceAll|Replace everything|להחליף הכול|استبدال الكل|Αντικατάσταση όλων
docsAdded|Documents added|המסמכים נוספו|تمت إضافة المستندات|Τα έγγραφα προστέθηκαν
tapZoom|Tap the page to enlarge it, for example to scan the barcode|הקישו על הדף כדי להגדיל, למשל לסריקת הברקוד|اضغطوا على الصفحة للتكبير، مثلاً لمسح الباركود|Πατήστε τη σελίδα για μεγέθυνση, π.χ. για τον κωδικό
bpT|Boarding passes|כרטיסי עלייה למטוס|بطاقات الصعود|Κάρτες επιβίβασης
hotelDocs|Hotel documents|מסמכי המלון|مستندات الفندق|Έγγραφα ξενοδοχείου
noBp|None yet. Add them after online check-in.|עדיין אין. הוסיפו אחרי הצ׳ק־אין המקוון.|لا يوجد بعد. أضيفوها بعد تسجيل الدخول.|Δεν υπάρχουν ακόμη. Προσθέστε τις μετά το check-in.
group|Family group|הקבוצה המשפחתית|مجموعة العائلة|Οικογενειακή ομάδα
groupIntro|Chat, share locations and keep the same plan on every phone. Messages are encrypted, and only phones you invite can read them.|צ׳אט, מיקומים ותוכנית אחת שמתעדכנת בכל הטלפונים. ההודעות מוצפנות, ורק טלפונים שהזמנתם יכולים לקרוא אותן.|دردشة ومواقع وبرنامج واحد على كل الهواتف. الرسائل مشفرة ولا يقرؤها إلا من دعوتموه.|Συνομιλία, τοποθεσίες και κοινό πρόγραμμα σε όλα τα κινητά. Τα μηνύματα είναι κρυπτογραφημένα.
startGroup|Start a group|פתיחת קבוצה|إنشاء مجموعة|Δημιουργία ομάδας
joinGroup|Join a group|הצטרפות לקבוצה|انضمام إلى مجموعة|Συμμετοχή σε ομάδα
invite|Invite the family|הזמנת בני משפחה|دعوة العائلة|Πρόσκληση
inviteT|Send this link only to the family. Whoever has it can read the group and change the trip.|שלחו את הקישור רק למשפחה. מי שיש לו אותו יכול לקרוא את הקבוצה ולשנות את הטיול.|أرسلوا الرابط للعائلة فقط. من يملكه يمكنه قراءة المجموعة وتعديل الرحلة.|Στείλτε τον σύνδεσμο μόνο στην οικογένεια. Όποιος τον έχει διαβάζει την ομάδα και αλλάζει το ταξίδι.
inviteIOS|On iPhone the link shows how to add the app to the Home Screen first. If the app opens without the trip, paste the link there.|באייפון הקישור מראה קודם איך להוסיף את האפליקציה למסך הבית. אם היא נפתחת בלי הטיול, מדביקים בה את הקישור.|على iPhone يوضح الرابط أولاً كيفية إضافة التطبيق إلى الشاشة الرئيسية. إن فُتح دون الرحلة فالصقوا الرابط فيه.|Στο iPhone ο σύνδεσμος δείχνει πρώτα πώς προστίθεται η εφαρμογή στην Αφετηρία. Αν ανοίξει χωρίς το ταξίδι, επικολλήστε τον εκεί.
inviteMsg|Join our Athens Live family group|הצטרפו לקבוצה המשפחתית באתונה לייב|انضموا إلى مجموعتنا في Athens Live|Μπείτε στην ομάδα μας στο Athens Live
sendInvite|Send link|שליחת קישור|إرسال الرابط|Αποστολή
pasteLink|Invitation link|קישור ההזמנה|رابط الدعوة|Σύνδεσμος πρόσκλησης
joinQ|Join the family group? The group’s trip will replace the trip on this phone. Your documents stay.|להצטרף לקבוצה המשפחתית? הטיול של הקבוצה יחליף את הטיול בטלפון הזה. המסמכים שלכם יישארו.|الانضمام إلى المجموعة؟ ستحل رحلة المجموعة محل الرحلة هنا. تبقى مستنداتكم.|Συμμετοχή; Το ταξίδι της ομάδας θα αντικαταστήσει αυτό. Τα έγγραφά σας μένουν.
badKey|This isn’t a valid invitation|זו לא הזמנה תקינה|دعوة غير صالحة|Μη έγκυρη πρόσκληση
famFileQ|Update the trip and join the family group? Expenses, ticks and activities you added stay.|לעדכן את הטיול ולהצטרף לקבוצה המשפחתית? הוצאות, סימונים ופעילויות שהוספתם יישמרו.|تحديث الرحلة والانضمام إلى مجموعة العائلة؟ تبقى المصاريف والعلامات والأنشطة التي أضفتموها.|Ενημέρωση ταξιδιού και συμμετοχή στην ομάδα; Έξοδα, σημειώσεις και δραστηριότητες μένουν.
joinBtn|Join|הצטרפות|انضمام|Συμμετοχή
leaveGroup|Leave the group|יציאה מהקבוצה|مغادرة المجموعة|Αποχώρηση
leaveQ|Leave the group? The trip stays on this phone but stops updating.|לצאת מהקבוצה? הטיול יישאר בטלפון אבל יפסיק להתעדכן.|مغادرة المجموعة؟ تبقى الرحلة هنا لكنها تتوقف عن التحديث.|Αποχώρηση; Το ταξίδι μένει αλλά δεν ενημερώνεται.
g_on|Connected|מחובר|متصل|Συνδεδεμένο
g_wait|Waiting for internet. Everything will be sent later.|ממתין לאינטרנט. הכול יישלח אחר כך.|بانتظار الإنترنت. سيُرسل كل شيء لاحقاً.|Αναμονή για σύνδεση. Θα σταλούν αργότερα.
g_busy|Not sent yet. Trying again soon.|עדיין לא נשלח. ננסה שוב בקרוב.|لم يُرسل بعد. سنحاول قريباً.|Δεν στάλθηκε ακόμη. Νέα προσπάθεια σύντομα.
g_join|Waiting for another family phone to open the app and send the trip.|מחכים שטלפון אחר במשפחה יפתח את האפליקציה וישלח את הטיול.|بانتظار أن يفتح هاتف آخر من العائلة التطبيق ويرسل الرحلة.|Αναμονή να ανοίξει άλλο κινητό την εφαρμογή.
openChat|Family chat|צ׳אט משפחתי|دردشة العائلة|Συνομιλία
chat|Family chat|צ׳אט משפחתי|دردشة العائلة|Συνομιλία
noMsgs|No messages yet. Say hello!|עדיין אין הודעות. תגידו שלום!|لا رسائل بعد. قولوا مرحباً!|Κανένα μήνυμα ακόμη.
writeMsg|Message|הודעה|رسالة|Μήνυμα
send|Send|שליחה|إرسال|Αποστολή
sendLoc|Send my location to the family|שליחת המיקום שלי למשפחה|إرسال موقعي للعائلة|Αποστολή θέσης στην οικογένεια
locSent|Location sent to the family|המיקום נשלח למשפחה|تم إرسال الموقع|Η θέση στάλθηκε
liveLoc|Share my location while the app is open|שיתוף המיקום שלי כשהאפליקציה פתוחה|مشاركة موقعي أثناء فتح التطبيق|Κοινή χρήση θέσης όσο είναι ανοιχτή η εφαρμογή
liveNote|Phones stop location when the app is closed, so ask everyone to open it when you need to find each other.|הטלפון מפסיק לשתף כשהאפליקציה סגורה, לכן בקשו מכולם לפתוח אותה כשצריך למצוא זה את זה.|يتوقف الموقع عند إغلاق التطبيق، فاطلبوا من الجميع فتحه عند الحاجة.|Η θέση σταματά όταν κλείνει η εφαρμογή.
alerts|Turn on alerts|הפעלת התראות|تفعيل التنبيهات|Ενεργοποίηση ειδοποιήσεων
alertsNote|Alerts arrive while the app is open or was used recently. For something urgent, call.|התראות מגיעות כשהאפליקציה פתוחה או הייתה בשימוש לאחרונה. בדבר דחוף, התקשרו.|تصل التنبيهات عندما يكون التطبيق مفتوحاً أو استُخدم مؤخراً. للأمور العاجلة اتصلوا.|Οι ειδοποιήσεις έρχονται όσο η εφαρμογή είναι ανοιχτή. Για επείγοντα, τηλεφωνήστε.
q_here|We’re here|הגענו|وصلنا|Φτάσαμε
q_where|Where are you?|איפה אתם?|أين أنتم؟|Πού είστε;
q_wait|Wait for us|חכו לנו|انتظرونا|Περιμένετέ μας
q_ok|OK|בסדר|حسناً|Εντάξει
q_help|I need help|צריכים עזרה|أحتاج مساعدة|Χρειάζομαι βοήθεια
sending|sending|נשלח|يُرسل|αποστολή
tripUpd|The trip was updated by the family|הטיול עודכן על ידי המשפחה|حدّثت العائلة الرحلة|Το ταξίδι ενημερώθηκε
inApp|The family group works in the installed app: iblackempire.github.io/AthensLive2027|הקבוצה המשפחתית פועלת באפליקציה המותקנת: iblackempire.github.io/AthensLive2027|تعمل مجموعة العائلة في التطبيق المثبت: iblackempire.github.io/AthensLive2027|Η ομάδα λειτουργεί στην εγκατεστημένη εφαρμογή: iblackempire.github.io/AthensLive2027
getApp|Get the app|הורדת האפליקציה|تنزيل التطبيق|Λήψη εφαρμογής
getAppS|Installs like any app, opens without internet, and updates itself.|מותקנת כמו כל אפליקציה, נפתחת בלי אינטרנט ומתעדכנת לבד.|يُثبت كأي تطبيق ويفتح بلا إنترنت ويتحدث تلقائياً.|Εγκαθίσταται σαν εφαρμογή, ανοίγει χωρίς σύνδεση και ενημερώνεται μόνη της.
appIs|Installed on this phone|מותקנת בטלפון הזה|مثبت على هذا الهاتف|Εγκατεστημένη
shareApp|Share the app|שיתוף האפליקציה|مشاركة التطبيق|Κοινή χρήση εφαρμογής
i1|Open the link in Safari|פתחו את הקישור בספארי|افتحوا الرابط في Safari|Ανοίξτε τον σύνδεσμο στο Safari
i2|Tap the Share button, then Add to Home Screen|הקישו על כפתור השיתוף, ואז ”הוסף למסך הבית”|اضغطوا زر المشاركة ثم إضافة إلى الشاشة الرئيسية|Κοινή χρήση, μετά Προσθήκη στην οθόνη Αφετηρίας
i3|Open Athens Live from the Home Screen from now on|מעכשיו פותחים את אתונה לייב ממסך הבית|افتحوا التطبيق من الشاشة الرئيسية من الآن|Ανοίγετε πλέον από την αρχική οθόνη
a1|Open the link in Chrome|פתחו את הקישור בכרום|افتحوا الرابط في Chrome|Ανοίξτε τον σύνδεσμο στο Chrome
a2|Tap Install, or the ⋮ menu and Install app|הקישו על התקנה, או על תפריט ⋮ ואז ”התקנת האפליקציה”|اضغطوا تثبيت، أو قائمة ⋮ ثم تثبيت التطبيق|Εγκατάσταση, ή μενού ⋮ και Εγκατάσταση εφαρμογής
a3|Athens Live appears with your other apps|אתונה לייב תופיע בין שאר האפליקציות|سيظهر التطبيق مع باقي تطبيقاتكم|Εμφανίζεται με τις άλλες εφαρμογές
bigMap|Big map|מפה גדולה|خريطة كبيرة|Μεγάλος χάρτης
dayMapNeed|Download the map once, on Wi-Fi, to see the route here.|כדי לראות כאן את המסלול, הורידו את המפה פעם אחת ברשת אלחוטית.|لعرض المسار هنا، نزّلوا الخريطة مرة واحدة عبر Wi‑Fi.|Κατεβάστε τον χάρτη μία φορά με Wi‑Fi για να δείτε τη διαδρομή.
getMap|Download the map|הורדת המפה|تنزيل الخريطة|Λήψη χάρτη
byRide|Taxi or metro|מונית או מטרו|تاكسي أو مترو|Ταξί ή μετρό
airLine|{d} in a straight line|{d} בקו אוויר|{d} بخط مستقيم|{d} σε ευθεία
walkSum|Walking in total: {d}, about {m} min|סך ההליכה: {d}, כ־{m} דק׳|إجمالي المشي: {d}، نحو {m} دقيقة|Σύνολο με τα πόδια: {d}, περίπου {m} λ.
startAt|Start: {s}|התחלה: {s}|البداية: {s}|Αρχή: {s}
backTo|Back to the hotel|חזרה למלון|العودة إلى الفندق|Πίσω στο ξενοδοχείο
dashNote|Dashed line: a ride, not the exact road.|קו מקווקו: נסיעה, לא הדרך המדויקת.|الخط المتقطع: ركوب، وليس الطريق الدقيق.|Διακεκομμένη: μετακίνηση με όχημα, όχι η ακριβής διαδρομή.
moreInfo|More details|פרטים נוספים|تفاصيل أكثر|Περισσότερα
tagline|Christmas & New Year in Athens|חג המולד והשנה החדשה באתונה|الميلاد ورأس السنة في أثينا|Χριστούγεννα & Πρωτοχρονιά στην Αθήνα
flights|Flights|טיסות|الرحلات الجوية|Πτήσεις
hotel|Hotel|מלון|الفندق|Ξενοδοχείο
documents|Documents|מסמכים|المستندات|Έγγραφα
budget|Budget|תקציב|الميزانية|Έξοδα
places|Places|מקומות|الأماكن|Μέρη
transport|Transport|תחבורה|المواصلات|Μετακίνηση
festive|Christmas markets|שוקי חג המולד|أسواق الميلاد|Χριστουγεννιάτικες αγορές
events|Holiday events|אירועי החג|فعاليات العيد|Εκδηλώσεις
todo|To do today|לעשות היום|مهام اليوم|Σήμερα να γίνουν
fromHotel|{m} min walk from the hotel|{m} דק׳ הליכה מהמלון|{m} دقيقة مشياً من الفندق|{m}′ με τα πόδια από το ξενοδοχείο
farHotel|Take the metro or a taxi from the hotel|מהמלון: מטרו או מונית|من الفندق: مترو أو تاكسي|Μετρό ή ταξί από το ξενοδοχείο
inPlan|In your plan: {d}|בתוכנית: {d}|في البرنامج: {d}|Στο πρόγραμμα: {d}
phrasebook|Greek phrases|ביטויים ביוונית|عبارات يونانية|Φράσεις
emergency|Emergency|חירום|الطوارئ|Έκτακτη ανάγκη
weather|Weather|מזג אוויר|الطقس|Καιρός
checklist|Checklist|רשימת ציוד|قائمة التجهيز|Λίστα
offline|Offline map|מפה לא מקוונת|خريطة بدون إنترنت|Χάρτης εκτός σύνδεσης
settings|Settings|הגדרות|الإعدادات|Ρυθμίσεις
days|days|ימים|أيام|ημέρες
hours|hours|שעות|ساعات|ώρες
minutes|min|דק׳|دقيقة|λεπτά
countdown|Until the trip|עד הטיול|حتى الرحلة|Μέχρι το ταξίδι
nextFlight|Until take-off|עד ההמראה|حتى الإقلاع|Μέχρι την απογείωση
tripDay|Day {n} of 7|יום {n} מתוך 7|اليوم {n} من 7|Ημέρα {n} από 7
tripOver|The trip has ended|הטיול הסתיים|انتهت الرحلة|Το ταξίδι τελείωσε
today|Today|היום|اليوم|Σήμερα
next|Next|הבא בתור|التالي|Επόμενο
plan|Plan|תוכנית|البرنامج|Πρόγραμμα
nothing|Nothing planned|אין תוכניות|لا يوجد برنامج|Τίποτα προγραμματισμένο
notSet|Not set|לא הוגדר|غير محدد|Δεν ορίστηκε
add|Add|הוספה|إضافة|Προσθήκη
edit|Edit|עריכה|تعديل|Επεξεργασία
save|Save|שמירה|حفظ|Αποθήκευση
cancel|Cancel|ביטול|إلغاء|Ακύρωση
delete|Delete|מחיקה|حذف|Διαγραφή
confirmDelete|Delete this? This can’t be undone.|למחוק? אי אפשר לבטל.|هل تريد الحذف؟ لا يمكن التراجع.|Διαγραφή; Δεν αναιρείται.
close|Close|סגירה|إغلاق|Κλείσιμο
time|Time|שעה|الوقت|Ώρα
date|Date|תאריך|التاريخ|Ημερομηνία
title|Title|כותרת|العنوان|Τίτλος
notes|Notes|הערות|ملاحظات|Σημειώσεις
place|Place|מקום|المكان|Μέρος
none|None|ללא|بدون|Κανένα
done|Done|בוצע|تم|Έγινε
showMap|Show on map|הצגה במפה|عرض على الخريطة|Στον χάρτη
walk|Walk there|הליכה לשם|المشي إلى هناك|Με τα πόδια
drive|Drive or transit in Google Maps|נסיעה דרך גוגל מפות|بالسيارة أو المواصلات عبر خرائط Google|Αυτοκίνητο ή ΜΜΜ στο Google Maps
website|Website|אתר|الموقع|Ιστοσελίδα
call|Call|התקשרות|اتصال|Κλήση
outbound|Outbound|הלוך|الذهاب|Αναχώρηση
inbound|Return|חזור|العودة|Επιστροφή
flightNo|Flight number|מספר טיסה|رقم الرحلة|Αριθμός πτήσης
from|From|מ־|من|Από
to|To|אל|إلى|Προς
departs|Departs|המראה|الإقلاع|Αναχώρηση
arrives|Arrives|נחיתה|الوصول|Άφιξη
bookingCode|Booking code|קוד הזמנה|رمز الحجز|Κωδικός κράτησης
localTimes|All times are local. Check the airline app for changes.|כל השעות מקומיות. בדקו שינויים באפליקציית חברת התעופה.|جميع الأوقات محلية. تحقق من تطبيق شركة الطيران لأي تغيير.|Τοπικές ώρες. Ελέγξτε για αλλαγές στην εφαρμογή της εταιρείας.
beAtAirport|Be at the airport by|להגיע לשדה התעופה עד|كونوا في المطار قبل|Στο αεροδρόμιο έως
name|Name|שם|الاسم|Όνομα
address|Address|כתובת|العنوان|Διεύθυνση
phone|Phone|טלפון|الهاتف|Τηλέφωνο
checkin|Check-in|צ׳ק־אין|تسجيل الوصول|Άφιξη στο ξενοδοχείο
checkout|Check-out|צ׳ק־אאוט|المغادرة|Αναχώρηση από το ξενοδοχείο
location|Location|מיקום|الموقع|Τοποθεσία
useMyLocation|Use my current location|שימוש במיקום הנוכחי שלי|استخدام موقعي الحالي|Η τρέχουσα θέση μου
pickOnMap|Pick on the map|בחירה במפה|اختيار على الخريطة|Επιλογή στον χάρτη
tapMap|Tap the map to choose the point|הקישו על המפה כדי לבחור נקודה|انقر على الخريطة لاختيار النقطة|Πατήστε στον χάρτη
locationSaved|Location saved|המיקום נשמר|تم حفظ الموقع|Η τοποθεσία αποθηκεύτηκε
showDriver|Show to a driver|להצגה לנהג|لعرضه على السائق|Για τον οδηγό
addDoc|Add a file or photo|הוספת קובץ או תמונה|إضافة ملف أو صورة|Προσθήκη αρχείου
docsNote|Files stay on this phone and open without internet. They aren’t separately encrypted, so keep the phone locked.|הקבצים נשארים בטלפון ונפתחים ללא אינטרנט. הם לא מוצפנים בנפרד, לכן שמרו על נעילת הטלפון.|تبقى الملفات على هذا الهاتف وتفتح بدون إنترنت. ليست مشفرة بشكل منفصل، لذا أبقوا الهاتف مقفلاً.|Τα αρχεία μένουν στο τηλέφωνο. Δεν κρυπτογραφούνται ξεχωριστά, γι’ αυτό κρατήστε το κλειδωμένο.
noDocs|No files yet. Add boarding passes, the hotel booking and insurance.|אין קבצים. הוסיפו כרטיסי עלייה למטוס, הזמנת מלון וביטוח.|لا توجد ملفات. أضيفوا بطاقات الصعود وحجز الفندق والتأمين.|Δεν υπάρχουν αρχεία. Προσθέστε κάρτες επιβίβασης, κράτηση και ασφάλεια.
cantOpen|This file type can’t be shown here|לא ניתן להציג כאן קובץ מסוג זה|لا يمكن عرض هذا النوع هنا|Δεν προβάλλεται αυτός ο τύπος
shareFile|Share or save a copy|שיתוף או שמירת עותק|مشاركة أو حفظ نسخة|Κοινή χρήση
spent|Spent|הוצאות|المصروف|Έξοδα
perPerson|Per person|לאדם|لكل شخص|Ανά άτομο
paidBy|Paid by|שולם על ידי|دفعها|Πλήρωσε
forWhom|Shared by|מתחלק בין|مشترك بين|Μοιράζεται σε
amount|Amount|סכום|المبلغ|Ποσό
currency|Currency|מטבע|العملة|Νόμισμα
category|Category|קטגוריה|الفئة|Κατηγορία
rate|1 EUR in ILS|אירו אחד בשקלים|قيمة اليورو بالشيكل|1 EUR σε ILS
rateNone|Set a rate to convert between EUR and ILS|הגדירו שער להמרה בין אירו לשקל|حددوا سعر الصرف للتحويل بين اليورو والشيكل|Ορίστε ισοτιμία
getRate|Get today’s rate|קבלת השער היומי|جلب سعر اليوم|Σημερινή ισοτιμία
target|Budget (EUR)|תקציב (אירו)|الميزانية (يورو)|Προϋπολογισμός (EUR)
left|Left|נותר|المتبقي|Υπόλοιπο
over|Over budget|חריגה|تجاوز|Υπέρβαση
balances|Who owes what|מי חייב למי|من يدين لمن|Ποιος χρωστάει
owes|{a} owes {b}|{a} חייב/ת ל{b}|{a} مدين لـ {b}|{a} χρωστάει στον/στην {b}
settled|Everyone is even|הכול מאוזן|الجميع متساوون|Όλα εξοφλημένα
noExp|No expenses yet|אין הוצאות|لا توجد مصروفات|Δεν υπάρχουν έξοδα
c_food|Food|אוכל|طعام|Φαγητό
c_transport|Transport|תחבורה|مواصلات|Μετακίνηση
c_tickets|Tickets|כרטיסים|تذاكر|Εισιτήρια
c_hotel|Hotel|מלון|فندق|Ξενοδοχείο
c_shopping|Shopping|קניות|تسوق|Αγορές
c_other|Other|אחר|أخرى|Άλλο
updated|Updated {t}|עודכן {t}|آخر تحديث {t}|Ενημέρωση {t}
offlineNow|You’re offline|אין חיבור לאינטרנט|أنتم غير متصلين|Εκτός σύνδεσης
needNet|This needs an internet connection|נדרש חיבור לאינטרנט|يتطلب هذا اتصالاً بالإنترنت|Απαιτείται σύνδεση
refresh|Refresh|רענון|تحديث|Ανανέωση
noWeather|No forecast saved yet|אין תחזית שמורה|لا توجد توقعات محفوظة|Δεν υπάρχει πρόγνωση
noRain|No rain expected|לא צפוי גשם|لا مطر متوقع|Χωρίς βροχή
wxFail|The forecast service isn’t answering. Try again in a few minutes.|שירות התחזית לא עונה. נסו שוב בעוד כמה דקות.|خدمة التوقعات لا تستجيب. حاولوا بعد دقائق.|Η υπηρεσία καιρού δεν απαντά. Δοκιμάστε σε λίγο.
wxOk|Forecast updated|התחזית עודכנה|تم تحديث التوقعات|Η πρόγνωση ενημερώθηκε
wxLoad|Getting the forecast…|מוריד את התחזית…|جارٍ تنزيل التوقعات…|Λήψη πρόγνωσης…
metNo|Norwegian Meteorological Institute|המכון המטאורולוגי הנורווגי|المعهد النرويجي للأرصاد الجوية|Νορβηγικό Μετεωρολογικό Ινστιτούτο
rain|Rain|גשם|مطر|Βροχή
searchMap|Search streets and places|חיפוש רחובות ומקומות|ابحث عن شوارع وأماكن|Αναζήτηση
noResults|No results|אין תוצאות|لا نتائج|Κανένα αποτέλεσμα
c2_food|Restaurants|מסעדות|مطاعم|Εστιατόρια
c2_cafe|Cafés|בתי קפה|مقاهٍ|Καφέ
c2_transit|Metro & tram|מטרו ורכבת קלה|مترو وترام|Μετρό & τραμ
c2_pharmacy|Pharmacies|בתי מרקחת|صيدليات|Φαρμακεία
c2_market|Groceries|מכולת|بقالة|Σούπερ μάρκετ
c2_shop|Shops|חנויות|متاجر|Καταστήματα
c2_playground|Playgrounds|גני שעשועים|ملاعب أطفال|Παιδικές χαρές
c2_toilets|Toilets|שירותים|مراحيض|Τουαλέτες
c2_money|Cash & banks|כספומטים ובנקים|صراف وبنوك|ΑΤΜ & τράπεζες
c2_hospital|Hospitals|בתי חולים|مستشفيات|Νοσοκομεία
c2_sight|Sights|אתרים|معالم|Αξιοθέατα
c2_street|Street|רחוב|شارع|Οδός
c2_park|Park|פארק|حديقة|Πάρκο
c2_hotel|Hotel|מלון|فندق|Ξενοδοχείο
c2_police|Police|משטרה|شرطة|Αστυνομία
c2_taxi|Taxi rank|תחנת מוניות|موقف تاكسي|Πιάτσα ταξί
c2_area|Area|אזור|منطقة|Περιοχή
mapMissing|The offline map isn’t on this phone yet|המפה עדיין לא הורדה לטלפון|الخريطة غير محملة على هذا الهاتف بعد|Ο χάρτης δεν έχει ληφθεί
mapUnavailable|The map pack isn’t available from this site yet. Try again later.|חבילת המפה עדיין לא זמינה באתר. נסו שוב מאוחר יותר.|حزمة الخريطة غير متاحة على الموقع بعد. حاولوا لاحقاً.|Το πακέτο χάρτη δεν είναι ακόμη διαθέσιμο. Δοκιμάστε αργότερα.
download|Download|הורדה|تنزيل|Λήψη
downloading|Downloading {p}%|מוריד {p}%|جارٍ التنزيل {p}%|Λήψη {p}%
resume|Resume download|המשך הורדה|متابعة التنزيل|Συνέχεια λήψης
downloadFailed|The download stopped. What’s already downloaded is kept.|ההורדה נעצרה. מה שהורד נשמר.|توقف التنزيل. ما تم تنزيله محفوظ.|Η λήψη διακόπηκε. Ό,τι κατέβηκε διατηρείται.
checksumFailed|The downloaded map was damaged. Please download it again.|קובץ המפה פגום. הורידו אותו שוב.|ملف الخريطة تالف. يرجى تنزيله مجدداً.|Το αρχείο αλλοιώθηκε. Κατεβάστε το ξανά.
noSpace|Not enough free space: {s} needed|אין מספיק מקום פנוי: נדרשים {s}|لا توجد مساحة كافية: مطلوب {s}|Δεν υπάρχει χώρος: απαιτούνται {s}
mapReady|Map ready to use offline|המפה מוכנה לשימוש ללא אינטרנט|الخريطة جاهزة بدون إنترنت|Ο χάρτης είναι έτοιμος
mapUpdate|A newer map is available|יש מפה חדשה יותר|تتوفر خريطة أحدث|Υπάρχει νεότερος χάρτης
coverage|Covers central Athens, the coast, Piraeus, Spata and the airport|מכסה את מרכז אתונה, החוף, פיראוס, ספאטה ושדה התעופה|تغطي وسط أثينا والساحل وبيريوس وسباتا والمطار|Κέντρο, παραλία, Πειραιάς, Σπάτα, αεροδρόμιο
deleteMap|Delete map|מחיקת המפה|حذف الخريطة|Διαγραφή χάρτη
appReady|App ready to use offline|האפליקציה מוכנה לשימוש ללא אינטרנט|التطبيق جاهز بدون إنترنت|Η εφαρμογή είναι έτοιμη
appNotReady|App still saving for offline use|האפליקציה עדיין נשמרת לשימוש ללא אינטרנט|لا يزال التطبيق يُحفظ للاستخدام بدون إنترنت|Αποθήκευση σε εξέλιξη
storageUsed|Storage used|שטח בשימוש|المساحة المستخدمة|Χρήση χώρου
gpsOff|Location is blocked. Allow it in your phone’s settings.|הגישה למיקום חסומה. אפשרו אותה בהגדרות הטלפון.|الموقع محظور. اسمحوا به في إعدادات الهاتف.|Η τοποθεσία είναι αποκλεισμένη. Επιτρέψτε την στις ρυθμίσεις.
gpsWait|Looking for GPS…|מחפש את המיקום…|جارٍ البحث عن GPS…|Αναζήτηση GPS…
gpsFail|No GPS fix. Try outdoors.|אין קליטת לוויינים. נסו בחוץ.|لا توجد إشارة GPS. جربوا في الخارج.|Χωρίς σήμα GPS. Δοκιμάστε έξω.
accuracy|Accurate to {m}|דיוק של {m}|الدقة {m}|Ακρίβεια {m}
outside|You’re outside the area of the offline map|אתם מחוץ לאזור המפה|أنتم خارج منطقة الخريطة|Εκτός περιοχής χάρτη
noRoute|No walking route found|לא נמצא מסלול הליכה|لم يتم العثور على مسار للمشي|Δεν βρέθηκε διαδρομή
walkOnly|Walking only. For cars and transit, use Google Maps.|להליכה בלבד. לנסיעה השתמשו בגוגל מפות.|للمشي فقط. للسيارة والمواصلات استخدموا خرائط Google.|Μόνο πεζή. Για όχημα ή ΜΜΜ, Google Maps.
avoidSteps|Avoid steps|הימנעות ממדרגות|تجنب الدرج|Χωρίς σκάλες
start|Start|התחלה|ابدأ|Έναρξη
stop|Stop|סיום|إيقاف|Τέλος
directions|Directions|הוראות הליכה|إرشادات المشي|Οδηγίες
t_start|Head along {s}|התחילו ב{s}|انطلقوا على {s}|Ξεκινήστε στην {s}
t_left|Turn left onto {s}|פנו שמאלה אל {s}|انعطفوا يساراً إلى {s}|Αριστερά στην {s}
t_right|Turn right onto {s}|פנו ימינה אל {s}|انعطفوا يميناً إلى {s}|Δεξιά στην {s}
t_straight|Continue onto {s}|המשיכו אל {s}|تابعوا إلى {s}|Συνεχίστε στην {s}
t_back|Turn around onto {s}|הסתובבו אל {s}|استديروا إلى {s}|Αναστροφή στην {s}
t_arrive|You’ve arrived|הגעתם|لقد وصلتم|Φτάσατε
unnamed|the path|השביל|الممر|το μονοπάτι
steps|includes steps|כולל מדרגות|يشمل درجاً|με σκάλες
rerouting|New route found|נמצא מסלול חדש|تم إيجاد مسار جديد|Νέα διαδρομή
voice|Voice|קול|الصوت|Φωνή
from_me|From my location|מהמיקום שלי|من موقعي|Από τη θέση μου
fromSyntagma|No GPS in Athens yet, so this route starts at Syntagma Square.|אין עדיין מיקום באתונה, לכן המסלול מתחיל בכיכר סינטגמה.|لا يوجد موقع داخل أثينا بعد، لذا يبدأ المسار من ساحة سينتاغما.|Χωρίς θέση στην Αθήνα, η διαδρομή ξεκινά από το Σύνταγμα.
addMeeting|Save as meeting point|שמירה כנקודת מפגש|حفظ كنقطة لقاء|Σημείο συνάντησης
meeting|Meeting points|נקודות מפגש|نقاط اللقاء|Σημεία συνάντησης
noMeeting|No meeting points yet. Hold your finger on the map to save one.|אין נקודות מפגש. לחצו לחיצה ארוכה על המפה כדי לשמור.|لا توجد نقاط لقاء. اضغطوا مطولاً على الخريطة للحفظ.|Κρατήστε πατημένο τον χάρτη για να αποθηκεύσετε.
shareLoc|Send my location|שליחת המיקום שלי|إرسال موقعي|Αποστολή θέσης
shareQR|Show as QR|הצגה כברקוד|عرض كرمز QR|Εμφάνιση QR
receive|Add a location you received|הוספת מיקום שקיבלתם|إضافة موقع استلمتموه|Προσθήκη θέσης που λάβατε
scan|Scan QR|סריקת ברקוד|مسح QR|Σάρωση QR
paste|Paste the message|הדבקת ההודעה|لصق الرسالة|Επικόλληση μηνύματος
badLoc|No location found in that text|לא נמצא מיקום בטקסט|لم يُعثر على موقع في النص|Δεν βρέθηκε τοποθεσία
familyNote|This shows the last location someone sent. For tracking while the app is closed, use Live Location in WhatsApp.|מוצג המיקום האחרון שנשלח. למעקב גם כשהאפליקציה סגורה השתמשו במיקום חי בוואטסאפ.|يظهر هنا آخر موقع أرسله الشخص. للتتبع عند إغلاق التطبيق استخدموا الموقع المباشر في واتساب.|Εμφανίζεται η τελευταία θέση που στάλθηκε, όχι ζωντανή. Για ζωντανή θέση, χρησιμοποιήστε το WhatsApp.
noLoc|No location received|לא התקבל מיקום|لم يُستلم موقع|Καμία θέση
ago|{t} ago|לפני {t}|قبل {t}|πριν {t}
old|may be out of date|ייתכן שאינו מעודכן|قد يكون قديماً|ίσως παλιό
me|This is me|זה אני|هذا أنا|Αυτός είμαι εγώ
adult|Adult|מבוגר|بالغ|Ενήλικας
child|Child|ילד/ה|طفل|Παιδί
addMember|Add a person|הוספת אדם|إضافة شخص|Προσθήκη ατόμου
hereMsg|My location|המיקום שלי|موقعي|Η θέση μου
copied|Copied|הועתק|تم النسخ|Αντιγράφηκε
call112|Call 112|חיוג ל־112|اتصل بـ 112|Κλήση 112
sosNote|112 works across Greece, free, from any phone. This app can’t call or alert anyone by itself.|112 פועל בכל יוון, בחינם ומכל טלפון. האפליקציה לא מתקשרת ולא מתריעה בעצמה.|يعمل 112 في كل اليونان مجاناً ومن أي هاتف. لا يستطيع التطبيق الاتصال أو التنبيه بنفسه.|Το 112 λειτουργεί δωρεάν σε όλη την Ελλάδα. Η εφαρμογή δεν καλεί μόνη της.
ambulance|Ambulance|אמבולנס|إسعاف|Ασθενοφόρο
police|Police|משטרה|شرطة|Αστυνομία
fire|Fire|כיבוי אש|إطفاء|Πυροσβεστική
touristPolice|Tourist police|משטרת תיירות|شرطة السياحة|Τουριστική αστυνομία
poison|Poison centre|מרכז הרעלות|مركز السموم|Κέντρο δηλητηριάσεων
embassy|Israeli embassy|שגרירות ישראל|السفارة الإسرائيلية|Πρεσβεία Ισραήλ
embassyAfter|Embassy, out of hours (WhatsApp)|השגרירות, מחוץ לשעות הפעילות (וואטסאפ)|السفارة خارج الدوام (واتساب)|Πρεσβεία εκτός ωραρίου (WhatsApp)
yourPosition|Your position, to read out|המיקום שלכם, להקראה|موقعكم لقراءته|Η θέση σας
contacts|My emergency contacts|אנשי קשר לחירום|جهات اتصال الطوارئ|Επαφές ανάγκης
listen|Listen|השמעה|استماع|Ακρόαση
noVoice|This phone has no Greek voice installed|אין בטלפון קול ביוונית|لا يوجد صوت يوناني على الهاتف|Δεν υπάρχει ελληνική φωνή
language|Language|שפה|اللغة|Γλώσσα
backup|Trip file|קובץ הטיול|ملف الرحلة|Αρχείο ταξιδιού
backupNote|Use a trip file to copy the plan to another phone or keep a backup. Importing replaces the trip on this phone.|קובץ הטיול מאפשר להעתיק את התוכנית לטלפון אחר או לגבות. ייבוא מחליף את הטיול בטלפון הזה.|استخدموا ملف الرحلة لنسخ البرنامج إلى هاتف آخر أو للنسخ الاحتياطي. الاستيراد يستبدل الرحلة على هذا الهاتف.|Αντιγράψτε το πρόγραμμα σε άλλο τηλέφωνο. Η εισαγωγή αντικαθιστά το ταξίδι εδώ.
export|Create trip file|יצירת קובץ טיול|إنشاء ملف الرحلة|Δημιουργία αρχείου
import|Import trip file|ייבוא קובץ טיול|استيراد ملف الرحلة|Εισαγωγή αρχείου
password|Password (optional)|סיסמה (לא חובה)|كلمة مرور (اختياري)|Κωδικός (προαιρετικός)
passwordNeeded|This file has a password|הקובץ מוגן בסיסמה|هذا الملف محمي بكلمة مرور|Το αρχείο έχει κωδικό
wrongPassword|Wrong password or damaged file|סיסמה שגויה או קובץ פגום|كلمة مرور خاطئة أو ملف تالف|Λάθος κωδικός ή αρχείο
badFile|This isn’t an Athens Live trip file|זה אינו קובץ טיול של אתונה לייב|هذا ليس ملف رحلة Athens Live|Δεν είναι αρχείο Athens Live
withDocs|Include documents|לכלול מסמכים|تضمين المستندات|Με έγγραφα
imported|Trip imported|הטיול יובא|تم استيراد الرحلة|Το ταξίδι εισήχθη
replaceQ|Replace the trip on this phone with this file?|להחליף את הטיול בטלפון הזה בקובץ?|هل تريد استبدال الرحلة على هذا الهاتف بهذا الملف؟|Αντικατάσταση του ταξιδιού;
calendar|Add the plan to my calendar|הוספת התוכנית ליומן|إضافة البرنامج إلى التقويم|Προσθήκη στο ημερολόγιο
calendarNote|Your calendar can remind you 30 minutes before, even when this app is closed.|היומן יכול להזכיר 30 דקות מראש, גם כשהאפליקציה סגורה.|يمكن للتقويم تذكيركم قبل 30 دقيقة حتى عند إغلاق التطبيق.|Υπενθύμιση 30 λεπτά πριν, ακόμη και με κλειστή εφαρμογή.
reset|Reset everything|איפוס הכול|إعادة ضبط الكل|Επαναφορά
resetQ|Erase the trip and all documents from this phone?|למחוק את הטיול ואת כל המסמכים מהטלפון?|هل تريد مسح الرحلة وجميع المستندات من هذا الهاتف؟|Διαγραφή ταξιδιού και εγγράφων;
installT|Put Athens Live on your Home Screen|הוסיפו את אתונה לייב למסך הבית|أضيفوا Athens Live إلى الشاشة الرئيسية|Προσθήκη στην αρχική οθόνη
installIOS|In Safari, tap Share, then “Add to Home Screen”. Then open it from there and import your trip file.|בספארי הקישו על שיתוף ואז ”הוסף למסך הבית”. פתחו משם וייבאו את קובץ הטיול.|في Safari انقروا مشاركة ثم «إضافة إلى الشاشة الرئيسية». افتحوه من هناك واستوردوا ملف الرحلة.|Στο Safari: Κοινή χρήση → «Προσθήκη στην οθόνη Αφετηρίας». Ανοίξτε το από εκεί.
installAndroid|In Chrome, open the ⋮ menu and tap “Install app” or “Add to Home screen”.|בכרום פתחו את התפריט ⋮ והקישו ”התקנת האפליקציה”.|في Chrome افتحوا قائمة ⋮ واختاروا «تثبيت التطبيق».|Στο Chrome: μενού ⋮ → «Εγκατάσταση εφαρμογής».
install|Install|התקנה|تثبيت|Εγκατάσταση
later|Not now|לא עכשיו|ليس الآن|Όχι τώρα
newVersion|A new version is ready|גרסה חדשה מוכנה|إصدار جديد جاهز|Νέα έκδοση
reload|Reload|טעינה מחדש|إعادة التحميل|Επαναφόρτωση
checked|Checked 28 Dec 2026. Confirm before you go.|נבדק ב־28.12.2026. ודאו לפני היציאה.|تم التحقق في 28/12/2026. تأكدوا قبل الذهاب.|Έλεγχος 28/12/2026. Επιβεβαιώστε.
source|Source|מקור|المصدر|Πηγή
favourite|Favourite|מועדף|المفضلة|Αγαπημένο
addToPlan|Add to plan|הוספה לתוכנית|إضافة إلى البرنامج|Στο πρόγραμμα
newItem|New item|פריט חדש|عنصر جديد|Νέο
about|About|אודות|حول التطبيق|Σχετικά
aboutText|Map data © OpenStreetMap contributors (ODbL). Heights of some buildings are estimates.|נתוני המפה © תורמי OpenStreetMap (ODbL). גובהי חלק מהבניינים משוערים.|بيانات الخريطة © مساهمو OpenStreetMap ‏(ODbL). ارتفاعات بعض المباني تقديرية.|Δεδομένα χάρτη © συνεισφέροντες OpenStreetMap (ODbL). Κάποια ύψη κτιρίων είναι εκτιμήσεις.
zoomIn|Zoom in|הגדלה|تكبير|Μεγέθυνση
zoomOut|Zoom out|הקטנה|تصغير|Σμίκρυνση
recenter|My location|המיקום שלי|موقعي|Η θέση μου
north|Point north|כיוון צפון|اتجاه الشمال|Βορράς
threeD|3D view|תצוגת תלת־ממד|عرض ثلاثي الأبعاد|Τρισδιάστατα
back|Back|חזרה|رجوع|Πίσω
noGL|This phone’s browser can’t draw the map. Update it, or turn off Lockdown Mode for this site.|הדפדפן בטלפון לא מצליח להציג את המפה. עדכנו אותו או כבו את מצב הנעילה עבור האתר.|لا يستطيع متصفح هذا الهاتف عرض الخريطة. حدّثوه أو أوقفوا وضع المنع لهذا الموقع.|Ο περιηγητής δεν μπορεί να σχεδιάσει τον χάρτη. Ενημερώστε τον.
error|Something went wrong. Try again.|משהו השתבש. נסו שוב.|حدث خطأ. حاولوا مجدداً.|Κάτι πήγε στραβά. Δοκιμάστε ξανά.
required|Fill this in|יש למלא|يرجى التعبئة|Συμπληρώστε το
album|Family album|האלבום המשפחתי|ألبوم العائلة|Οικογενειακό άλμπουμ
alTitle|Our Athens album|האלבום שלנו מאתונה|ألبومنا من أثينا|Το άλμπουμ μας από την Αθήνα
alHome|Photos and videos from everyone, in one place|תמונות וסרטונים מכולם, במקום אחד|صور وفيديوهات الجميع في مكان واحد|Φωτογραφίες και βίντεο όλων, σε ένα μέρος
alItems|{n} photos and videos|{n} תמונות וסרטונים|{n} من الصور والفيديوهات|{n} φωτογραφίες και βίντεο
alPhotos|{n} photos|{n} תמונות|{n} صورة|{n} φωτογραφίες
alVideos|{n} videos|{n} סרטונים|{n} فيديو|{n} βίντεο
alEmpty|The album is waiting for the first photo|האלבום מחכה לתמונה הראשונה|الألبوم ينتظر الصورة الأولى|Το άλμπουμ περιμένει την πρώτη φωτογραφία
alIntro|Everyone adds photos and videos. The app reads when each was taken and arranges them by day.|כל אחד מוסיף תמונות וסרטונים. האפליקציה מזהה מתי צולמו ומסדרת אותם לפי ימים.|يضيف الجميع صوراً وفيديوهات. يقرأ التطبيق وقت التصوير ويرتبها حسب الأيام.|Όλοι προσθέτουν. Η εφαρμογή διαβάζει πότε τραβήχτηκαν και τα βάζει ανά ημέρα.
alAdd|Add photos and videos|הוספת תמונות וסרטונים|إضافة صور وفيديوهات|Προσθήκη φωτογραφιών και βίντεο
alPrep|Preparing {a} of {b}…|מכינים {a} מתוך {b}…|تجهيز {a} من {b}…|Προετοιμασία {a} από {b}…
alSynced|Everything is shared|הכול משותף עם המשפחה|تمت مشاركة كل شيء|Όλα έχουν κοινοποιηθεί
alLocal|Saved on this phone. Join the family group to share.|נשמר בטלפון הזה. כדי לשתף, הצטרפו לקבוצה המשפחתית.|محفوظ على هذا الهاتف. انضموا إلى مجموعة العائلة للمشاركة.|Αποθηκεύτηκε εδώ. Μπείτε στην ομάδα για κοινή χρήση.
alWait|{n} waiting. They go on by themselves when there is internet|{n} בהמתנה. ימשיכו לבד כשיהיה אינטרנט|{n} في الانتظار. ستتابع وحدها عند توفر الإنترنت|{n} σε αναμονή. Συνεχίζουν μόνες τους όταν υπάρξει σύνδεση
alSending|Shared {a} of {b}. You can keep using the app|שותפו {a} מתוך {b}. אפשר להמשיך להשתמש באפליקציה|تمت مشاركة {a} من {b}. يمكنكم متابعة استخدام التطبيق|Κοινοποιήθηκαν {a} από {b}. Συνεχίστε να χρησιμοποιείτε την εφαρμογή
alAdded|{n} added|נוספו {n}|أُضيف {n}|Προστέθηκαν {n}
alDup|{n} already in the album|{n} כבר באלבום|{n} موجودة في الألبوم|{n} υπάρχουν ήδη
alRoom|The phone is almost full. {n} are waiting and will go on when there is space|הטלפון כמעט מלא. {n} מחכים וימשיכו כשיתפנה מקום|الهاتف شبه ممتلئ. {n} في الانتظار وستتابع عند توفر مساحة|Το κινητό είναι σχεδόν γεμάτο. {n} περιμένουν να ελευθερωθεί χώρος
alBad|{n} could not be opened|{n} לא נפתחו|تعذر فتح {n}|{n} δεν άνοιξαν
alFull|No space left on this phone. {n} were not added; free some space and choose them again|אין מקום בטלפון. {n} לא נוספו; פנו מקום ובחרו אותם שוב|لا توجد مساحة. لم يُضف {n}؛ أفرغوا مساحة واختاروها مجدداً|Δεν υπάρχει χώρος. {n} δεν προστέθηκαν· ελευθερώστε χώρο και επιλέξτε τα ξανά
alFormat|This phone cannot open this file|הטלפון הזה לא פותח את הקובץ|لا يستطيع هذا الهاتف فتح الملف|Το αρχείο δεν ανοίγει εδώ
alGone|The file is not on the servers right now. It returns when the phone that added it opens the app.|הקובץ לא נמצא כרגע בשרתים. הוא יחזור כשהטלפון שהוסיף אותו יפתח את האפליקציה.|الملف غير متاح حالياً. سيعود عندما يفتح الهاتف الذي أضافه التطبيق.|Το αρχείο δεν είναι διαθέσιμο. Θα επιστρέψει όταν ανοίξει την εφαρμογή το κινητό που το πρόσθεσε.
alNoPlay|This phone cannot play this video. You can still save it.|הטלפון הזה לא מנגן את הסרטון. אפשר עדיין לשמור אותו.|لا يستطيع هذا الهاتف تشغيل الفيديو، لكن يمكن حفظه.|Το βίντεο δεν παίζει εδώ, αλλά μπορείτε να το αποθηκεύσετε.
alDel|Delete this for the whole family?|למחוק אצל כל המשפחה?|حذف لدى كل العائلة؟|Διαγραφή για όλη την οικογένεια;
alMiss|{n} could not be downloaded and are missing here|{n} לא ירדו וחסרים כאן|تعذر تنزيل {n} وهي ناقصة هنا|{n} δεν κατέβηκαν και λείπουν
alKeepOpen|Collecting the originals from the album. Keep this screen open; Wi-Fi is best.|אוספים את הקבצים מהאלבום. השאירו את המסך פתוח, ועדיף בוויי־פיי.|نجمع الملفات من الألبوم. أبقوا الشاشة مفتوحة، ويفضل Wi-Fi.|Συλλογή αρχείων. Κρατήστε ανοιχτή την οθόνη, καλύτερα με Wi-Fi.
alGather|Collecting {a} of {b}|אוספים {a} מתוך {b}|جمع {a} من {b}|Συλλογή {a} από {b}
packing|Packing…|אורזים…|جارٍ التجميع…|Συσκευασία…
photo|Photo|תמונה|صورة|Φωτογραφία
slides|Slideshow|מצגת|عرض شرائح|Προβολή
movie|Make a film|יצירת סרטון|إنشاء فيلم|Δημιουργία ταινίας
movieLen|How long should it be? Photos are picked evenly from all days.|כמה ארוך? התמונות נבחרות באופן שווה מכל הימים.|ما الطول؟ تُختار الصور بالتساوي من كل الأيام.|Πόσο μεγάλη; Οι φωτογραφίες επιλέγονται ισόποσα από όλες τις ημέρες.
movieS|Short, up to 40 photos and videos|קצר, עד 40 תמונות וסרטונים|قصير، حتى 40|Σύντομη, έως 40
movieL|Long, up to 150 photos and videos|ארוך, עד 150 תמונות וסרטונים|طويل، حتى 150|Μεγάλη, έως 150
movieWait|The film is made on this phone. Keep this screen open until it is ready.|הסרטון נוצר בטלפון. השאירו את המסך פתוח עד שהוא מוכן.|يُنشأ الفيلم على هذا الهاتف. أبقوا الشاشة مفتوحة حتى يجهز.|Η ταινία φτιάχνεται στο κινητό. Κρατήστε ανοιχτή την οθόνη.
movieP|Making the film, {p}%|יוצרים את הסרטון, {p}%|إنشاء الفيلم، {p}%|Δημιουργία, {p}%
nofilm|This phone cannot make films. Try another phone, or use the slideshow.|הטלפון הזה לא יודע ליצור סרטון. נסו מטלפון אחר, או השתמשו במצגת.|لا يستطيع هذا الهاتف إنشاء أفلام. جربوا هاتفاً آخر أو العرض.|Αυτό το κινητό δεν φτιάχνει ταινίες. Δοκιμάστε άλλο ή την προβολή.
theEnd|See you on the next trip|נתראה בטיול הבא|إلى اللقاء في الرحلة القادمة|Τα λέμε στο επόμενο ταξίδι
getAll|Download everything|הורדת הכול|تنزيل الكل|Λήψη όλων
saveDay|Save this day|שמירת היום הזה|حفظ هذا اليوم|Αποθήκευση ημέρας
saveOne|Save to this phone|שמירה בטלפון|حفظ في الهاتف|Αποθήκευση
saveN|Save {n} files|שמירת {n} קבצים|حفظ {n} ملفات|Αποθήκευση {n} αρχείων
partN|Files {a} to {b}|קבצים {a} עד {b}|الملفات {a} إلى {b}|Αρχεία {a} έως {b}
rdyIOS|Ready. Tap, then choose Save to Photos.|מוכן. הקישו, ואז בחרו שמירה לתמונות.|جاهز. اضغطوا ثم اختاروا الحفظ في الصور.|Έτοιμο. Πατήστε και επιλέξτε αποθήκευση στις Φωτογραφίες.
rdyAnd|Ready. Tap to save to this phone’s downloads.|מוכן. הקישו כדי לשמור בהורדות של הטלפון.|جاهز. اضغطوا للحفظ في تنزيلات الهاتف.|Έτοιμο. Πατήστε για αποθήκευση στις Λήψεις.
zipIOS|Ready. Tap, then choose Save to Files. The photos are in folders by day, and album.html opens them as an album.|מוכן. הקישו ובחרו ”שמירה בקבצים”. התמונות בתיקיות לפי ימים, ו־album.html פותח אותן כאלבום.|جاهز. اضغطوا ثم الحفظ في الملفات. الصور في مجلدات حسب الأيام، ويفتحها album.html كألبوم.|Έτοιμο. Πατήστε και αποθηκεύστε στα Αρχεία. Φάκελοι ανά ημέρα, και το album.html τα ανοίγει ως άλμπουμ.
zipAnd|Ready. Tap to save. The photos are in folders by day, and album.html opens them as an album.|מוכן. הקישו לשמירה. התמונות בתיקיות לפי ימים, ו־album.html פותח אותן כאלבום.|جاهز. اضغطوا للحفظ. الصور في مجلدات حسب الأيام، ويفتحها album.html كألبوم.|Έτοιμο. Πατήστε για αποθήκευση. Φάκελοι ανά ημέρα, και το album.html τα ανοίγει ως άλμπουμ.
caption|Caption|כיתוב|تعليق|Λεζάντα
takenAt|Taken on|צולם ב־|تاريخ التصوير|Ώρα λήψης
estT|estimated time|שעה משוערת|وقت تقديري|κατ’ εκτίμηση
prevP|Previous|הקודם|السابق|Προηγούμενο
nextP|Next|הבא|التالي|Επόμενο
music|Music|מוזיקה|موسيقى|Μουσική
pause|Pause|השהיה|إيقاف مؤقت|Παύση
resumeS|Continue|המשך|متابعة|Συνέχεια
version|Version {v}|גרסה {v}|الإصدار {v}|Έκδοση {v}
shDocs|Share the documents with the family|שיתוף המסמכים עם המשפחה|مشاركة المستندات مع العائلة|Κοινή χρήση εγγράφων με την οικογένεια
shDocsQ|Share {n} documents with everyone in the group? They may show passport numbers. They are encrypted, and everyone with the invitation can open them.|לשתף {n} מסמכים עם כל מי שבקבוצה? יכולים להופיע בהם מספרי דרכון. הם מוצפנים, וכל מי שיש לו את ההזמנה יכול לפתוח אותם.|مشاركة {n} مستندات مع كل المجموعة؟ قد تظهر فيها أرقام جوازات. هي مشفرة، ويستطيع فتحها كل من لديه الدعوة.|Κοινή χρήση {n} εγγράφων με την ομάδα; Ίσως δείχνουν αριθμούς διαβατηρίων. Κρυπτογραφούνται, και τα ανοίγει όποιος έχει την πρόσκληση.
shDocsY|Share|לשתף|مشاركة|Κοινή χρήση
shDocsP|Sharing documents, {a} of {b}|משתפים מסמכים, {a} מתוך {b}|مشاركة المستندات، {a} من {b}|Αποστολή εγγράφων, {a} από {b}
shDocsOk|The documents are shared|המסמכים משותפים|تمت مشاركة المستندات|Τα έγγραφα κοινοποιήθηκαν
shDone|Shared with the family|משותף עם המשפחה|مشترك مع العائلة|Κοινό με την οικογένεια
unshareQ|Delete this document for the whole family?|למחוק את המסמך אצל כל המשפחה?|حذف المستند لدى كل العائلة؟|Διαγραφή του εγγράφου για όλους;
docsGot|The family’s documents were updated|המסמכים המשפחתיים עודכנו|تم تحديث مستندات العائلة|Τα έγγραφα της οικογένειας ενημερώθηκαν
joiningT|Getting the family’s trip|מקבלים את הטיול המשפחתי|جارٍ استلام رحلة العائلة|Λήψη του ταξιδιού
gotInvite|Were you invited?|קיבלתם הזמנה?|هل تلقيتم دعوة؟|Λάβατε πρόσκληση;
gotInviteS|Paste the link you were sent, and the whole trip appears here.|הדביקו את הקישור ששלחו לכם, וכל הטיול יופיע כאן.|الصقوا الرابط الذي وصلكم وستظهر الرحلة كلها هنا.|Επικολλήστε τον σύνδεσμο και θα εμφανιστεί όλο το ταξίδι.
pasteInvite|Paste the invitation|הדבקת ההזמנה|لصق الدعوة|Επικόλληση πρόσκλησης
stT|Almost on your iPhone|עוד רגע זה באייפון שלכם|لحظة ويصبح على iPhone|Σε λίγο στο iPhone σας
stS|Add Athens Live to the Home Screen, and join the family from there.|הוסיפו את אתונה לייב למסך הבית, והצטרפו למשפחה משם.|أضيفوا التطبيق إلى الشاشة الرئيسية وانضموا إلى العائلة من هناك.|Προσθέστε την εφαρμογή στην Αφετηρία και μπείτε στην ομάδα από εκεί.
st1|In Safari, tap the Share button. If you do not see it, tap ••• first.|בספארי, הקישו על כפתור השיתוף. אם הוא לא מופיע, הקישו קודם על •••|في Safari اضغطوا زر المشاركة. إن لم يظهر فاضغطوا ••• أولاً.|Στο Safari πατήστε Κοινή χρήση. Αν δεν φαίνεται, πατήστε πρώτα •••
st2|Choose Add to Home Screen, then Add.|בחרו ”הוסף למסך הבית”, ואז ”הוסף”.|اختاروا إضافة إلى الشاشة الرئيسية ثم إضافة.|Επιλέξτε Προσθήκη στην οθόνη Αφετηρίας και μετά Προσθήκη.
st3|Open Athens Live from the new icon.|פתחו את אתונה לייב מהסמל החדש.|افتحوا التطبيق من الأيقونة الجديدة.|Ανοίξτε το Athens Live από το νέο εικονίδιο.
st4|Choose who you are. That is all.|בחרו מי אתם. זה הכול.|اختاروا من أنتم. هذا كل شيء.|Επιλέξτε ποιοι είστε. Αυτό είναι όλο.
stCopy|Copy the invitation|העתקת ההזמנה|نسخ الدعوة|Αντιγραφή πρόσκλησης
stCopyS|Copy it now, just in case. If the app opens without the trip, tap Paste the invitation.|כדאי להעתיק עכשיו, ליתר ביטחון. אם האפליקציה נפתחת בלי הטיול, הקישו על ”הדבקת ההזמנה”.|انسخوها الآن للاحتياط. إن فُتح التطبيق دون الرحلة فاضغطوا لصق الدعوة.|Αντιγράψτε την για σιγουριά. Αν ανοίξει χωρίς το ταξίδι, πατήστε Επικόλληση πρόσκλησης.
stHere|Continue in the browser instead|להמשיך בדפדפן במקום|المتابعة في المتصفح|Συνέχεια στον περιηγητή
login|Log in|כניסה|تسجيل الدخول|Σύνδεση
lgT|Welcome to Athens Live|ברוכים הבאים לאתונה לייב|أهلاً بكم في أثينا لايف|Καλώς ήρθατε στο Athens Live
lgS|Log in with your phone number or e-mail, and your personal code.|היכנסו עם מספר הטלפון או האימייל, והקוד האישי שלכם.|ادخلوا برقم الهاتف أو البريد الإلكتروني ورمزكم الشخصي.|Συνδεθείτε με τηλέφωνο ή e-mail και τον προσωπικό σας κωδικό.
lgMoved|The family now logs in with a phone number and a personal code. Ask the manager for yours.|מעכשיו נכנסים עם מספר טלפון וקוד אישי. בקשו את הקוד שלכם מהמנהל.|الدخول الآن برقم الهاتف ورمز شخصي. اطلبوا رمزكم من المدير.|Η σύνδεση γίνεται πλέον με τηλέφωνο και προσωπικό κωδικό. Ζητήστε τον από τον διαχειριστή.
code|Personal code|קוד אישי|الرمز الشخصي|Προσωπικός κωδικός
lgGo|Log in|כניסה|دخول|Σύνδεση
lgBusy|One moment…|רק רגע…|لحظة…|Μια στιγμή…
lgHelp|You log in once. Lost the code? The manager can send it again.|נכנסים פעם אחת. איבדתם את הקוד? המנהל יכול לשלוח שוב.|تدخلون مرة واحدة. فقدتم الرمز؟ يمكن للمدير إرساله مجدداً.|Συνδέεστε μία φορά. Χάσατε τον κωδικό; Ο διαχειριστής τον ξαναστέλνει.
famOnly|This file no longer opens the app. Log in with your phone number and personal code.|הקובץ הזה כבר לא פותח את האפליקציה. היכנסו עם מספר הטלפון והקוד האישי.|هذا الملف لم يعد يفتح التطبيق. ادخلوا برقم الهاتف والرمز الشخصي.|Αυτό το αρχείο δεν ανοίγει πλέον την εφαρμογή. Συνδεθείτε με τηλέφωνο και κωδικό.
lg4|Log in with your phone number and code.|היכנסו עם מספר הטלפון והקוד.|ادخلوا برقم الهاتف والرمز.|Συνδεθείτε με τηλέφωνο και κωδικό.
badLogin|The phone number or code is wrong. Check them, or ask the manager.|מספר הטלפון או הקוד לא נכונים. בדקו שוב, או שאלו את המנהל.|رقم الهاتف أو الرمز غير صحيح. تحققوا أو اسألوا المدير.|Λάθος τηλέφωνο ή κωδικός. Ελέγξτε ή ρωτήστε τον διαχειριστή.
users|Manage people|ניהול משתמשים|إدارة المستخدمين|Διαχείριση χρηστών
usersS|Send each person their login. Only you see the codes.|שלחו לכל אחד את פרטי הכניסה שלו. רק אתם רואים את הקודים.|أرسلوا لكل شخص بيانات دخوله. أنتم فقط ترون الرموز.|Στείλτε σε καθέναν τα στοιχεία του. Μόνο εσείς βλέπετε τους κωδικούς.
usersWait|The logins are not on the servers yet. Stay online with this screen open.|פרטי הכניסה עוד לא הגיעו לשרתים. הישארו מחוברים והשאירו את המסך פתוח.|لم تصل بيانات الدخول إلى الخوادم بعد. ابقوا متصلين.|Τα στοιχεία δεν έφτασαν ακόμη στους διακομιστές. Μείνετε συνδεδεμένοι.
manager|Manager|מנהל|المدير|Διαχειριστής
myCode|Keep your code somewhere safe. You need it to log in as manager on another phone.|שמרו את הקוד שלכם במקום בטוח. בלעדיו אי אפשר להיכנס כמנהל מטלפון אחר.|احفظوا رمزكم في مكان آمن. تحتاجونه للدخول كمدير من هاتف آخر.|Φυλάξτε τον κωδικό σας. Χρειάζεται για σύνδεση ως διαχειριστής από άλλο κινητό.
sendWa|Send on WhatsApp|שליחה בוואטסאפ|إرسال عبر واتساب|Αποστολή στο WhatsApp
newCode|New code|קוד חדש|رمز جديد|Νέος κωδικός
newCodeQ|New code for {n}? The old code stops working and {n} has to log in again.|קוד חדש ל{n}? הקוד הישן יפסיק לעבוד, וצריך יהיה להיכנס שוב.|رمز جديد لـ{n}؟ سيتوقف الرمز القديم ويلزم الدخول مجدداً.|Νέος κωδικός για {n}; Ο παλιός παύει και χρειάζεται νέα σύνδεση.
noPhone|No phone number yet, so no login.|אין עדיין מספר טלפון, ולכן אין כניסה.|لا يوجد رقم هاتف بعد، لذا لا دخول.|Δεν υπάρχει τηλέφωνο, άρα ούτε σύνδεση.
noPhoneKid|A child does not need a login.|ילדים לא צריכים כניסה.|الأطفال لا يحتاجون إلى دخول.|Τα παιδιά δεν χρειάζονται σύνδεση.
addPhone|Add a phone number|הוספת מספר טלפון|إضافة رقم هاتف|Προσθήκη τηλεφώνου
setLogin|Turn on phone login|הפעלת כניסה עם טלפון|تفعيل الدخول بالهاتف|Σύνδεση με τηλέφωνο
setLoginQ|Turn on login by phone number and personal code? You become the manager, and the old family link and file stop connecting people.|להפעיל כניסה עם מספר טלפון וקוד אישי? אתם תהיו המנהל, והקישור והקובץ הישנים יפסיקו לחבר אנשים.|تفعيل الدخول برقم الهاتف ورمز شخصي؟ ستصبحون المدير، وسيتوقف الرابط والملف القديمان.|Ενεργοποίηση σύνδεσης με τηλέφωνο και κωδικό; Γίνεστε διαχειριστής, και ο παλιός σύνδεσμος και το αρχείο παύουν να συνδέουν.
setLoginY|Turn on|הפעלה|تفعيل|Ενεργοποίηση
mgrOnly|Only the manager can change this|רק המנהל יכול לשנות את זה|المدير فقط يمكنه تغيير هذا|Μόνο ο διαχειριστής μπορεί να το αλλάξει
removeQ|Remove {n}? The trip is deleted from that phone the next time it is online. Photos already saved elsewhere on it stay.|להסיר את {n}? הטיול יימחק מהטלפון שלו כשיתחבר לאינטרנט. תמונות שכבר נשמרו מחוץ לאפליקציה יישארו.|إزالة {n}؟ ستُحذف الرحلة من هاتفه عند اتصاله بالإنترنت. تبقى الصور المحفوظة خارج التطبيق.|Αφαίρεση {n}; Το ταξίδι διαγράφεται από το κινητό όταν συνδεθεί. Όσες φωτογραφίες αποθηκεύτηκαν αλλού μένουν.
goneMsg|Your login was changed or removed by the manager|המנהל שינה או הסיר את הכניסה שלכם|غيّر المدير دخولكم أو أزاله|Ο διαχειριστής άλλαξε ή αφαίρεσε τη σύνδεσή σας
logout|Log out|התנתקות|تسجيل الخروج|Αποσύνδεση
logoutQ|Log out? The trip is removed from this phone. You need your phone number and code to come back.|להתנתק? הטיול יימחק מהטלפון הזה. כדי לחזור צריך את מספר הטלפון והקוד.|تسجيل الخروج؟ ستُزال الرحلة من هذا الهاتف. للعودة تحتاجون إلى رقم الهاتف والرمز.|Αποσύνδεση; Το ταξίδι αφαιρείται από εδώ. Για επιστροφή χρειάζεστε τηλέφωνο και κωδικό.
waMsg|Hi {n}, here is our family app for Athens:|היי {n}, זו האפליקציה המשפחתית שלנו לאתונה:|مرحباً {n}، هذا تطبيق عائلتنا لأثينا:|Γεια {n}, η οικογενειακή μας εφαρμογή για την Αθήνα:
waMsg2|iPhone: open in Safari and add to the Home Screen first. Android: open in Chrome. The code is only for you.|באייפון: פותחים בספארי ומוסיפים קודם למסך הבית. באנדרואיד: פותחים בכרום. הקוד אישי, רק בשבילך.|على iPhone افتحوه في Safari وأضيفوه أولاً إلى الشاشة الرئيسية. على Android افتحوه في Chrome. الرمز شخصي.|iPhone: ανοίξτε στο Safari και προσθέστε πρώτα στην Αφετηρία. Android: στο Chrome. Ο κωδικός είναι προσωπικός.
loginId|Phone number or e-mail|מספר טלפון או אימייל|رقم الهاتف أو البريد الإلكتروني|Τηλέφωνο ή e-mail
email|E-mail|אימייל|البريد الإلكتروني|E-mail
emailOpt|E-mail (to log in instead of the phone number)|אימייל (לכניסה במקום מספר טלפון)|البريد الإلكتروني (للدخول بدل رقم الهاتف)|E-mail (για σύνδεση αντί για τηλέφωνο)
adminQ|Start as the manager? The trip and documents, with passport numbers, are encrypted and shared with the people you add.|להתחיל כמנהל? הטיול והמסמכים, כולל מספרי דרכון, מוצפנים ומשותפים עם מי שתוסיפו.|البدء كمدير؟ الرحلة والمستندات، بما فيها أرقام الجوازات، تُشفّر وتُشارك مع من تضيفونهم.|Έναρξη ως διαχειριστής; Το ταξίδι και τα έγγραφα, με αριθμούς διαβατηρίων, κρυπτογραφούνται και μοιράζονται με όσους προσθέσετε.
adminY|Start|להתחיל|بدء|Έναρξη
adminDocs|Saving the documents…|שומרים את המסמכים…|جارٍ حفظ المستندات…|Αποθήκευση εγγράφων…
adminOk|You are the manager. Now add people.|אתם המנהל. עכשיו מוסיפים אנשים.|أنتم المدير. أضيفوا الأشخاص الآن.|Είστε ο διαχειριστής. Προσθέστε άτομα.
adminOld|This file’s password was replaced. Log in with your new one.|הסיסמה שבקובץ הוחלפה. היכנסו עם הסיסמה החדשה.|تم تغيير كلمة المرور في هذا الملف. ادخلوا بالجديدة.|Ο κωδικός του αρχείου άλλαξε. Συνδεθείτε με τον νέο.
camPhoto|Take a photo|צילום תמונה|التقاط صورة|Λήψη φωτογραφίας
camVideo|Record a video|צילום סרטון|تصوير فيديو|Εγγραφή βίντεο
camNote|Taken here, a photo goes straight to the album and may not be saved in the phone’s gallery.|מה שמצלמים מכאן נכנס ישר לאלבום, וייתכן שלא יישמר בגלריה של הטלפון.|ما يُصوَّر من هنا يذهب مباشرة إلى الألبوم وقد لا يُحفظ في معرض الهاتف.|Ό,τι τραβάτε εδώ πάει κατευθείαν στο άλμπουμ και ίσως δεν αποθηκευτεί στη συλλογή του κινητού.
onNow|Online now|מחובר עכשיו|متصل الآن|Σε σύνδεση
offNow|Not connected|לא מחובר|غير متصل|Χωρίς σύνδεση
lastOn|Last seen {t}|נראה לאחרונה {t}|آخر ظهور {t}|Τελευταία σύνδεση {t}
neverOn|Not seen yet|עוד לא נראה באפליקציה|لم يظهر بعد|Δεν έχει εμφανιστεί ακόμη
onList|Online: {n}|מחוברים: {n}|متصلون: {n}|Σε σύνδεση: {n}
onNone|Nobody else is online|אף אחד אחר לא מחובר כרגע|لا أحد آخر متصل|Κανείς άλλος σε σύνδεση
startS|Start|התחלה|ابدأ|Έναρξη
muBox|Music box|תיבת נגינה|صندوق موسيقى|Μουσικό κουτί
muMine|From this phone|מהטלפון הזה|من هذا الهاتف|Από αυτό το κινητό
muNone|No music|בלי מוזיקה|بدون موسيقى|Χωρίς μουσική
muOwn|Choose a song from the phone|בחירת שיר מהטלפון|اختيار أغنية من الهاتف|Επιλογή τραγουδιού από το κινητό
muNote|Real recordings, free to use. The first time, each one is downloaded (about 2 MB).|הקלטות אמיתיות שמותר להשתמש בהן. בפעם הראשונה כל יצירה יורדת מהאינטרנט (כ־2 מ״ב).|تسجيلات حقيقية مجانية الاستخدام. في المرة الأولى يُنزَّل كل منها (نحو 2 م.ب).|Αληθινές ηχογραφήσεις, ελεύθερες. Την πρώτη φορά κατεβαίνει η καθεμία (περίπου 2 MB).
muBig|The song is over 25 MB|השיר גדול מ־25 מ״ב|الأغنية أكبر من 25 م.ب|Το τραγούδι ξεπερνά τα 25 MB
muFail|The music did not download. The film is made without it.|המוזיקה לא ירדה. הסרטון ייווצר בלעדיה.|لم تُنزَّل الموسيقى. سيُنشأ الفيلم بدونها.|Η μουσική δεν κατέβηκε. Η ταινία θα γίνει χωρίς αυτήν.
muCut|shortened|מקוצר|مختصر|συντομευμένο
loggedAs|Logged in as|מחוברים בתור|مسجل الدخول باسم|Σύνδεση ως
switchU|Switch user|החלפת משתמש|تبديل المستخدم|Αλλαγή χρήστη
muTap|Tap play to listen|הקישו על ▶ כדי לשמוע|اضغطوا ▶ للاستماع|Πατήστε ▶ για να ακούσετε
muLoad|Downloading the music…|המוזיקה יורדת…|جارٍ تنزيل الموسيقى…|Λήψη μουσικής…
muPlay|Playing now. No sound? Turn up the media volume.|מתנגן עכשיו. לא שומעים? הגבירו את עוצמת המדיה.|يُعزف الآن. لا تسمعون؟ ارفعوا صوت الوسائط.|Παίζει τώρα. Δεν ακούτε; Αυξήστε την ένταση πολυμέσων.
muVol|No music? Turn up the media volume.|לא שומעים מוזיקה? הגבירו את עוצמת המדיה.|لا تسمعون الموسيقى؟ ارفعوا صوت الوسائط.|Δεν ακούτε μουσική; Αυξήστε την ένταση πολυμέσων.
eat|Restaurants|מסעדות|مطاعم|Εστιατόρια
eatCard|Hungry?|רעבים?|جائعون؟|Πεινάτε;
eatCardS|Restaurants near you, with food, hours and recommendations|מסעדות לידכם, עם סוג האוכל, שעות והמלצות|مطاعم قريبة مع نوع الطعام والساعات والتوصيات|Εστιατόρια κοντά σας, με φαγητό, ώρες και προτάσεις
fNearMe|Sorted by distance from where you are now.|לפי המרחק מהמקום שבו אתם נמצאים עכשיו.|مرتبة حسب المسافة من مكانكم الآن.|Με βάση το πού βρίσκεστε τώρα.
fNearHotel|Sorted by distance from the hotel. Tap to use your own location.|לפי המרחק מהמלון. הקישו כדי לחפש לפי המיקום שלכם.|مرتبة حسب المسافة من الفندق. اضغطوا لاستخدام موقعكم.|Με βάση το ξενοδοχείο. Πατήστε για τη θέση σας.
fNearC|Sorted by distance from the centre of Athens.|לפי המרחק ממרכז אתונה.|مرتبة حسب المسافة من وسط أثينا.|Με βάση το κέντρο της Αθήνας.
fLocate|Find restaurants near me|מצאו מסעדות לידי|اعثر على مطاعم قربي|Εστιατόρια κοντά μου
fAgain|Update my location|עדכון המיקום שלי|تحديث موقعي|Ενημέρωση θέσης
fFar|You are far from Athens, so this uses the hotel.|אתם רחוקים מאתונה, לכן החיפוש לפי המלון.|أنتم بعيدون عن أثينا، لذا البحث حسب الفندق.|Είστε μακριά από την Αθήνα, οπότε μετράμε από το ξενοδοχείο.
k_all|All|הכול|الكل|Όλα
k_greek|Greek|יווני|يوناني|Ελληνικά
k_souvlaki|Souvlaki and grill|סובלקי ועל האש|سوفلاكي ومشاوي|Σουβλάκι, σχάρα
k_pizza|Pizza and pasta|פיצה ופסטה|بيتزا وباستا|Πίτσα, ζυμαρικά
k_burger|Burgers|המבורגר|برغر|Μπέργκερ
k_fish|Fish|דגים|سمك|Ψάρι
k_world|World food|מטבחי עולם|مطابخ عالمية|Διεθνή
k_veg|Vegetarian|צמחוני|نباتي|Χορτοφαγικά
fOnlyOpen|Only places that are open now|רק מקומות שפתוחים עכשיו|الأماكن المفتوحة الآن فقط|Μόνο όσα είναι ανοιχτά τώρα
fTop|Recommended for you now|מומלצות לכם עכשיו|موصى بها لكم الآن|Προτείνονται τώρα
fAll|All nearby places ({n})|כל המקומות הקרובים ({n})|كل الأماكن القريبة ({n})|Όλα τα κοντινά ({n})
fMore|Show more|הצגת עוד|عرض المزيد|Περισσότερα
fSign|On the sign:|כתוב על השלט:|على اللافتة:|Στην πινακίδα:
fTill|Open until {h}|פתוח עד {h}|مفتوح حتى {h}|Ανοιχτό έως {h}
fOpen|Open now|פתוח עכשיו|مفتوح الآن|Ανοιχτό τώρα
fFrom|Closed, opens at {h}|סגור, נפתח ב־{h}|مغلق، يفتح {h}|Κλειστό, ανοίγει {h}
fClosed|Closed now|סגור עכשיו|مغلق الآن|Κλειστό τώρα
fNoHours|Opening hours not known, check in the pictures link|שעות לא ידועות, בדקו בקישור התמונות|الساعات غير معروفة، تحققوا في رابط الصور|Άγνωστο ωράριο, δείτε στον σύνδεσμο φωτογραφιών
fFood|Food:|אוכל:|الطعام:|Φαγητό:
fQuick|Quick food|אוכל מהיר|وجبات سريعة|Γρήγορο φαγητό
fNoFood|not listed, see the pictures and menu|לא רשום, ראו בתמונות ובתפריט|غير مذكور، انظروا الصور والقائمة|δεν αναφέρεται, δείτε φωτογραφίες και μενού
fPics|Pictures, menu and reviews|תמונות, תפריט וביקורות|صور وقائمة وتقييمات|Φωτογραφίες, μενού, κριτικές
fMenu|Menu|תפריט|القائمة|Μενού
fShare|Send to the family|שליחה למשפחה|إرسال إلى العائلة|Στην οικογένεια
fShared|Sent to the family chat|נשלח לצ׳אט המשפחתי|أُرسل إلى دردشة العائلة|Στάλθηκε στο οικογενειακό τσατ
fGreek|Greek food|אוכל יווני|طعام يوناني|Ελληνικό φαγητό
fSouv|Souvlaki or grill|סובלקי או על האש|سوفلاكي أو مشاوي|Σουβλάκι ή σχάρα
fChair|Good for children|מתאים לילדים|مناسب للأطفال|Για παιδιά
fOut|Tables outside|ישיבה בחוץ|طاولات خارجية|Έξω τραπέζια
fVeg|Vegetarian dishes|מנות צמחוניות|أطباق نباتية|Χορτοφαγικά πιάτα
fWheel|Wheelchair and pushchair access|נגיש לעגלה ולכיסא גלגלים|مناسب للكراسي والعربات|Πρόσβαση με καρότσι
fTake|Takeaway|אפשר לקחת|سفري|Πακέτο
fCard|Cards accepted|מקבלים אשראי|تقبل البطاقات|Δέχεται κάρτες
fNone|The restaurant list did not load. Open this page once with internet.|רשימת המסעדות לא נטענה. פתחו את הדף פעם אחת עם אינטרנט.|لم تُحمَّل القائمة. افتحوا الصفحة مرة مع إنترنت.|Η λίστα δεν φορτώθηκε. Ανοίξτε τη σελίδα μία φορά με ίντερνετ.
fEmpty|Nothing matches nearby. Try another kind of food.|אין מקום מתאים קרוב. נסו סוג אוכל אחר.|لا شيء مناسب قريب. جربوا نوعاً آخر.|Τίποτα κοντά. Δοκιμάστε άλλο είδος.
fDishes|What to order|מה להזמין|ماذا تطلبون|Τι να παραγγείλετε
fKids|Children often like it.|ילדים בדרך כלל אוהבים.|يحبه الأطفال عادة.|Αρέσει συνήθως στα παιδιά.
fNote|List: OpenStreetMap, may be incomplete or out of date. Recommendations use distance, opening hours, kind of food and suitability for children, not ratings. On holidays, call first.|הרשימה מ־OpenStreetMap, וייתכן שהיא חלקית או לא מעודכנת. ההמלצות לפי מרחק, שעות, סוג אוכל והתאמה לילדים, לא לפי דירוג. בחגים התקשרו לפני שיוצאים.|القائمة من OpenStreetMap وقد تكون ناقصة أو قديمة. التوصيات حسب المسافة والساعات ونوع الطعام وملاءمته للأطفال، لا التقييمات. في الأعياد اتصلوا أولاً.|Λίστα από OpenStreetMap, ίσως ελλιπής. Οι προτάσεις βασίζονται σε απόσταση, ώρες, είδος φαγητού και καταλληλότητα για παιδιά, όχι σε βαθμολογίες. Στις γιορτές τηλεφωνήστε πρώτα.
metro|Metro|מטרו|مترو|Μετρό
orFoot|or {m} min on foot|או {m} דק׳ ברגל|أو {m} د مشياً|ή {m} λεπτά με τα πόδια
grpWalk|{m} min on foot between them|{m} דק׳ הליכה ביניהם|{m} د مشياً بينها|{m} λεπτά με τα πόδια μεταξύ τους
maxWalk|Each walk|כל הליכה|كل مشي|Κάθε διαδρομή
underM|under {m} min|פחות מ־{m} דק׳|أقل من {m} د|κάτω από {m} λ.
mWalk1|Walk {m} min to {s} station|הליכה של {m} דק׳ לתחנת {s}|امشوا {m} د إلى محطة {s}|Περπατήστε {m} λ. ως τον σταθμό {s}
mRide|Take line {l} towards {d}, {n} stops, and get off at {s}|קו {l} לכיוון {d}, מספר תחנות: {n}, וירידה ב־{s}|الخط {l} باتجاه {d}، عدد المحطات: {n}، والنزول في {s}|Γραμμή {l} προς {d}, στάσεις: {n}, αποβίβαση {s}
mChange|Change to line {l} towards {d}, {n} stops, and get off at {s}|החלפה לקו {l} לכיוון {d}, מספר תחנות: {n}, וירידה ב־{s}|بدّلوا إلى الخط {l} باتجاه {d}، عدد المحطات: {n}، والنزول في {s}|Αλλαγή στη γραμμή {l} προς {d}, στάσεις: {n}, αποβίβαση {s}
mWalk2|Walk {m} min to {s}|הליכה של {m} דק׳ אל {s}|امشوا {m} د إلى {s}|Περπατήστε {m} λ. ως {s}
mTicket|City ticket €1.20. Times are estimates. On holidays trains run less often and stop early, so check the signs at the station.|כרטיס עירוני €1.20. הזמנים משוערים. בחגים הרכבות פחות תדירות ומסיימות מוקדם, אז בדקו את השילוט בתחנה.|تذكرة المدينة 1.20€. الأوقات تقديرية. في الأعياد القطارات أقل وتتوقف مبكراً، فتحققوا من لوحات المحطة.|Εισιτήριο πόλης €1,20. Οι χρόνοι είναι εκτίμηση. Στις γιορτές τα δρομολόγια αραιώνουν και σταματούν νωρίς.
mToSt|Guide me to the station|הוראות לתחנה|إرشادي إلى المحطة|Οδηγίες προς τον σταθμό
footOnly|only {m} min on foot|מתוכן רק {m} דק׳ ברגל|منها {m} د مشياً فقط|μόνο {m} λεπτά με τα πόδια
mlWhere|Where|איפה|أين|Πού
mlOrder|The plan|התכנון|الخطة|Το σχέδιο
mlBook|Booking|הזמנת מקום|الحجز|Κράτηση
mlAlt|If it is full or closed|אם מלא או סגור|إن كان ممتلئاً أو مغلقاً|Αν είναι γεμάτο ή κλειστό
bk_must|Book ahead, a table for six:|חובה להזמין מראש, שולחן לשישה:|الحجز ضروري، طاولة لستة:|Απαραίτητη κράτηση για έξι:
bk_good|Better to call first, you are six:|כדאי להתקשר לפני, אתם שישה:|يفضل الاتصال أولاً، أنتم ستة:|Καλύτερα τηλεφωνήστε, είστε έξι:
bk_no|No need to book. Phone:|אין צורך להזמין. טלפון:|لا حاجة للحجز. الهاتف:|Χωρίς κράτηση. Τηλέφωνο:
mlNote|The dishes are suggestions. Menus and holiday hours can change, so check by phone.|המנות הן הצעות. תפריטים ושעות בחג יכולים להשתנות, אז בדקו בטלפון.|الأطباق اقتراحات. قد تتغير القوائم وساعات العيد، فتأكدوا بالهاتف.|Τα πιάτα είναι προτάσεις. Μενού και ωράριο μπορεί να αλλάξουν, τηλεφωνήστε.
alFixed|time corrected for {n}|הזמן תוקן ב־{n}|صُحّح وقت {n}|διορθώθηκε η ώρα σε {n}
alEst|≈ {n} without the exact capture time, for example from WhatsApp. To correct one, add the original from the phone’s gallery, or open it and tap the pencil.|≈ ב־{n} אין שעת צילום מדויקת, למשל כשהתמונה הגיעה מוואטסאפ. לתיקון: הוסיפו את המקור מהגלריה של מי שצילם, או פתחו את התמונה והקישו על העיפרון.|≈ {n} بلا وقت تصوير دقيق، مثل صور واتساب. للتصحيح: أضيفوا الأصل من معرض الهاتف، أو افتحوا الصورة واضغطوا القلم.|≈ {n} χωρίς ακριβή ώρα λήψης, π.χ. από WhatsApp. Προσθέστε το πρωτότυπο ή ανοίξτε τη φωτογραφία και πατήστε το μολύβι.
walkEasy|No walk of 5 minutes or more: a taxi takes you door to door, without the metro. You are six, so ask for a van or order two taxis.|בלי הליכה של 5 דקות או יותר: מונית מדלת לדלת, בלי מטרו. אתם שישה, אז בקשו ואן או הזמינו שתי מוניות.|لا مشي لخمس دقائق أو أكثر: تاكسي من الباب إلى الباب، بلا مترو. أنتم ستة، فاطلبوا فان أو سيارتي أجرة.|Καμία διαδρομή 5 λεπτών ή περισσότερο: ταξί πόρτα πόρτα, χωρίς μετρό. Είστε έξι: βαν ή δύο ταξί.
shareDay|Send the plan to someone|שליחת התוכנית למישהו|إرسال البرنامج إلى شخص|Αποστολή προγράμματος
shareDayS|An ordinary message with times, addresses and map links. They don’t need the app.|הודעה רגילה עם שעות, כתובות וקישורי מפה. לא צריך את האפליקציה כדי לקרוא.|رسالة عادية فيها الأوقات والعناوين وروابط الخريطة. لا حاجة إلى التطبيق.|Απλό μήνυμα με ώρες, διευθύνσεις και χάρτες. Δεν χρειάζεται η εφαρμογή.
shareWhat|Which days|אילו ימים|أي أيام|Ποιες μέρες
shareRest|From this day to the end of the trip|מהיום הזה ועד סוף הטיול|من هذا اليوم حتى نهاية الرحلة|Από αυτή τη μέρα έως το τέλος
shareNotes|How much|כמה פירוט|مقدار التفاصيل|Λεπτομέρειες
shareShort|Short list|רשימה קצרה|قائمة قصيرة|Σύντομη λίστα
shareLong|With explanations|עם הסברים|مع الشرح|Με εξηγήσεις
shareOther|Another app|אפליקציה אחרת|تطبيق آخر|Άλλη εφαρμογή
`;
export const LANGS = { en: 'English', he: 'עברית', ar: 'العربية', el: 'Ελληνικά' };
const order = ['en', 'he', 'ar', 'el'];
export const STR = {};
for (const l of RAW.trim().split('\n')) { const [k, ...v] = l.split('|'); STR[k] = v; }
let cur = 1;
export let lang = 'he';
export function setLang(l) {
  lang = order.includes(l) ? l : 'en'; cur = order.indexOf(lang);
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'he' || lang === 'ar' ? 'rtl' : 'ltr';
}
export const guessLang = () => 'he'; // the family's language; others are in Settings
export function t(k, v) {
  let s = STR[k]?.[cur] ?? STR[k]?.[0] ?? k;
  if (v) for (const x in v) s = s.replaceAll(`{${x}}`, v[x]);
  return s;
}
/** Pick from a [en, he, ar, el] array, or return plain text unchanged. */
export const L = x => Array.isArray(x) ? (x[cur] || x[0]) : (x ?? '');
export const locale = () => ({ en: 'en-GB', he: 'he-IL', ar: 'ar-u-nu-latn', el: 'el-GR' })[lang];
