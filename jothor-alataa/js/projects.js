/* =========================================================
   ملف البيانات — عدّل من هون بس
   - الأسعار بالدولار. price: null  => المتبرع يكتب المبلغ بنفسه
   - prices: أسعار السهم حسب الدولة (اختياري)
   - cat: "urgent" حملة طارئة | "permanent" مشروع دائم | "seasonal" موسمي
   ========================================================= */

const CONFIG = {
  whatsapp: "970597127081",          // الرقم الأساسي (بدون + أو 00)
  whatsapp2: "970566135123",         // رقم ثاني
  email: "jthorata2025@gmail.com",
  facebook: "https://www.facebook.com/profile.php?id=61574115375969",
  instagram: "https://www.instagram.com/jthorata",
  nama: "https://www.namapal.com",
  x: "",                             // رابط حساب جذور على X — مثال: "https://x.com/jthorata"
  goldPricePerGram: 130,             // سعر غرام الذهب عيار 24 بالدولار — حدّثه
  silverPricePerGram: 1.6,           // سعر غرام الفضة بالدولار — حدّثه
  showUSDT: false,                   // خليها true لإظهار محفظة USDT
  usdt: "TNxQowrnGMWnUjxJGfrv7yyFKU85xQz9Kw"
};

/* الدول اللي إلها سعر سهم خاص (من منشورات الآبار) */
const COUNTRIES = [
  { id: "USD", flag: "🌍", cur: "$",    name: { ar: "باقي الدول", en: "Other countries", tr: "Diğer ülkeler" } },
  { id: "JO",  flag: "🇯🇴", cur: "د.أ", name: { ar: "الأردن",     en: "Jordan",          tr: "Ürdün" } },
  { id: "OM",  flag: "🇴🇲", cur: "ر.ع", name: { ar: "عُمان",      en: "Oman",            tr: "Umman" } },
  { id: "IL",  flag: "🇵🇸", cur: "₪",   name: { ar: "الداخل والضفة", en: "48 & West Bank", tr: "48 ve Batı Şeria" } }
];

/* أرقام الأثر — من أكتوبر 2023 لليوم */
const IMPACT = [
  { n: 30000000, ar: "رغيف خبز",            en: "loaves of bread",        tr: "ekmek" },
  { n: 300000,   ar: "طرد غذائي",           en: "food parcels",           tr: "gıda kolisi" },
  { n: 300000,   ar: "سلة خضار",            en: "vegetable baskets",      tr: "sebze sepeti" },
  { n: 300000,   ar: "حِرام شتوي",          en: "winter blankets",        tr: "kışlık battaniye" },
  { n: 3000000,  ar: "كوب مياه",            en: "cups of water",          tr: "bardak su" },
  { n: 200000,   ar: "قطعة ملابس داخلية للأطفال", en: "children's underwear", tr: "çocuk iç çamaşırı" },
  { n: 150000,   ar: "فرشة",                en: "mattresses",             tr: "şilte" },
  { n: 100000,   ar: "جاكيت أطفال",         en: "children's jackets",     tr: "çocuk montu" },
  { n: 100000,   ar: "كشّاف إنارة",         en: "flashlights",            tr: "el feneri" },
  { n: 98000,    ar: "حذاء أطفال",          en: "children's shoes",       tr: "çocuk ayakkabısı" },
  { n: 95000,    ar: "شادر",                en: "tarpaulins",             tr: "branda" },
  { n: 90000,    ar: "طرد أدوات منزلية",    en: "household kits",         tr: "ev eşyası kolisi" },
  { n: 60000,    ar: "جلباب للنساء",        en: "women's robes",          tr: "kadın elbisesi" },
  { n: 30000,    ar: "كيس طحين",            en: "sacks of flour",         tr: "çuval un" },
  { n: 10000,    ar: "خيمة",                en: "tents",                  tr: "çadır" },
  { n: 160,      ar: "طن حطب بديل الغاز",   en: "tonnes of firewood",     tr: "ton odun" }
];

const PROJECTS = [
  { id: "winter", cat: "urgent", price: null, img: "assets/poster/winter.jpg", video: "assets/video/winter-v.mp4",
    ar: { t: "عطاؤكم دفءٌ لهم", d: "توزيع الشوادر على النازحين وأصحاب الخيام المهترئة قبل أن يصل إليهم المطر.", u: "شادر" },
    en: { t: "Your giving is their warmth", d: "Tarpaulins for displaced families whose tents no longer keep out the rain.", u: "tarpaulin" },
    tr: { t: "Bağışınız onların sıcaklığı", d: "Çadırları yağmuru tutmayan yerinden edilmiş ailelere branda.", u: "branda" } },
  { id: "tents", cat: "urgent", price: 50, img: "assets/img/r-tents.jpg",
    ar: { t: "مشروع الخيام", d: "خيمة جديدة تستر عائلة نازحة وتحميها من البرد والريح.", u: "سهم" },
    en: { t: "Tents for displaced families", d: "A new tent that shelters a displaced family from cold and wind.", u: "share" },
    tr: { t: "Çadır projesi", d: "Yerinden edilmiş bir aileyi soğuktan ve rüzgârdan koruyan yeni bir çadır.", u: "hisse" } },
  { id: "well", cat: "permanent", price: 150, prices: { JO: 100, OM: 60, IL: 700 }, img: "assets/poster/well-dig.jpg", video: "assets/video/well-dig.mp4",
    ar: { t: "حفر بئر ماء — صدقة جارية", d: "بئر بعمق 70 مترًا يعمل بالطاقة الشمسية، ينتج 18,000 لتر بالساعة ويسقي أكثر من 20,000 نسمة يوميًا.", u: "سهم" },
    en: { t: "Dig a water well — ongoing charity", d: "A 70 m solar-powered well producing 18,000 L/hour for 20,000+ people a day.", u: "share" },
    tr: { t: "Su kuyusu — sadaka-i cariye", d: "70 m derinliğinde, güneş enerjili, saatte 18.000 litre; günde 20.000+ kişiye su.", u: "hisse" } },
  { id: "feed", cat: "permanent", price: 15, img: "assets/img/r-meals.jpg", video: "assets/video/meals.mp4",
    ar: { t: "إطعام الطعام", d: "وجبات ساخنة تُطبخ وتوزّع على المنكوبين في شمال غزة.", u: "سهم" },
    en: { t: "Hot meals", d: "Hot meals cooked and handed out to families in North Gaza.", u: "share" },
    tr: { t: "Sıcak yemek", d: "Kuzey Gazze'deki ailelere pişirilip dağıtılan sıcak yemekler.", u: "hisse" } },
  { id: "bread", cat: "permanent", price: 50, img: "assets/img/p-bread.jpg",
    ar: { t: "الرغيف الخيري", d: "خبز طازج يصل إلى خيام النازحين كل يوم.", u: "سهم" },
    en: { t: "Charity bread", d: "Fresh bread delivered to displacement tents every day.", u: "share" },
    tr: { t: "Hayır ekmeği", d: "Her gün çadırlara ulaşan taze ekmek.", u: "hisse" } },
  { id: "zakat", cat: "permanent", price: 50, img: "assets/img/r-zakat1.jpg", video: "assets/video/zakat.mp4",
    ar: { t: "زكاة المال", d: "نوصل زكاتك نقدًا إلى الأسر المستحقة، ويصلك توثيق باسمك.", u: "سهم" },
    en: { t: "Zakat al-Mal", d: "We hand your zakat in cash to eligible families and send you proof in your name.", u: "share" },
    tr: { t: "Zekât", d: "Zekâtınızı hak eden ailelere nakit ulaştırıyor, adınıza belge gönderiyoruz.", u: "hisse" } },
  { id: "water", cat: "permanent", price: null, img: "assets/poster/sabeel.jpg", video: "assets/video/sabeel.mp4",
    ar: { t: "سقيا الماء", d: "ماء سبيل صالح للشرب للأسر النازحة من محطتنا وآبارنا.", u: "مساهمة" },
    en: { t: "Water for the thirsty", d: "Clean drinking water for displaced families from our station and wells.", u: "gift" },
    tr: { t: "Su ikramı", d: "İstasyonumuz ve kuyularımızdan ailelere temiz içme suyu.", u: "bağış" } },
  { id: "milk", cat: "permanent", price: null, img: "assets/poster/milk.jpg", video: "assets/video/milk.mp4",
    ar: { t: "حليب الأطفال", d: "حليب للرضّع والأيتام الذين لا يجدون غذاءهم. انتهت المرحلة الأولى بفضلكم.", u: "مساهمة" },
    en: { t: "Baby milk", d: "Formula for infants and orphans. Phase one is done, thanks to you.", u: "gift" },
    tr: { t: "Bebek maması", d: "Bebekler ve yetimler için mama. İlk aşama sizin sayenizde tamamlandı.", u: "bağış" } },
  { id: "basket", cat: "permanent", price: null, img: "assets/poster/veg.jpg", video: "assets/video/veg.mp4",
    ar: { t: "سلال الخضار والطرود", d: "خضار طازجة ومواد أساسية تصل للأسر المحتاجة.", u: "مساهمة" },
    en: { t: "Food & vegetable baskets", d: "Fresh vegetables and staples for families in need.", u: "gift" },
    tr: { t: "Gıda ve sebze sepetleri", d: "İhtiyaç sahibi ailelere taze sebze ve temel gıda.", u: "bağış" } },
  { id: "medical", cat: "permanent", price: null, img: "assets/img/p-medical.jpg",
    ar: { t: "دعم الكوادر الطبية", d: "مكافآت تقدير للأطباء والممرضين في مستشفيات غزة.", u: "مساهمة" },
    en: { t: "Support medical staff", d: "Appreciation grants for doctors and nurses in Gaza's hospitals.", u: "gift" },
    tr: { t: "Sağlık personeline destek", d: "Gazze hastanelerindeki doktor ve hemşirelere takdir ödeneği.", u: "bağış" } },
  { id: "adahi", cat: "seasonal", price: null, img: "assets/poster/adahi.jpg", video: "assets/video/adahi.mp4",
    ar: { t: "الأضاحي", d: "أضحيتك تُذبح في غزة وتوزّع لحومها على الأيتام والأسر.", u: "مساهمة" },
    en: { t: "Udhiya", d: "Your sacrifice is slaughtered in Gaza and shared with orphans and families.", u: "gift" },
    tr: { t: "Kurban", d: "Kurbanınız Gazze'de kesilir, eti yetimlere ve ailelere dağıtılır.", u: "bağış" } },
  { id: "mosque", cat: "seasonal", price: null, img: "assets/poster/rubble.jpg",
    ar: { t: "بناء المساجد", d: "نعيد بناء بيوت الله التي هُدمت. «من بنى لله مسجدًا بنى الله له بيتًا في الجنة».", u: "مساهمة" },
    en: { t: "Rebuild mosques", d: "Rebuilding the houses of God that were destroyed.", u: "gift" },
    tr: { t: "Cami inşası", d: "Yıkılan Allah'ın evlerini yeniden inşa ediyoruz.", u: "bağış" } }
];

/* سلسلة الآبار — status: done | building | funding | repair */
const WELLS = [
  { id: "nasr1", status: "done",     ar: "بئر النصر والتمكين 1", place: { ar: "شمال غزة", en: "North Gaza", tr: "Kuzey Gazze" }, en: "Al-Nasr wa Al-Tamkeen 1", tr: "Nasr ve Temkin 1" },
  { id: "kawthar", status: "done",   ar: "بئر الكوثر", place: { ar: "غرب غزة", en: "West Gaza", tr: "Batı Gazze" }, en: "Al-Kawthar well", tr: "Kevser kuyusu", video: "assets/video/kawthar.mp4" },
  { id: "noor", status: "done",      ar: "بئر النور", place: { ar: "غرب غزة", en: "West Gaza", tr: "Batı Gazze" }, en: "Al-Noor well", tr: "Nur kuyusu", video: "assets/video/noor.mp4" },
  { id: "somoud", status: "done",    ar: "بئر الصمود", place: { ar: "شمال غزة", en: "North Gaza", tr: "Kuzey Gazze" }, en: "Al-Somoud well", tr: "Sumud kuyusu", video: "assets/video/sabeel.mp4" },
  { id: "nasr2", status: "building", ar: "بئر النصر والتمكين 2", place: { ar: "بئر النعجة، معسكر جباليا", en: "Bir al-Na'ja, Jabalia camp", tr: "Bir en-Na'ce, Cebaliye kampı" }, en: "Al-Nasr wa Al-Tamkeen 2", tr: "Nasr ve Temkin 2" },
  { id: "ahrar", status: "funding",  ar: "بئر الأحرار", place: { ar: "شمال غزة", en: "North Gaza", tr: "Kuzey Gazze" }, en: "Al-Ahrar well", tr: "Ahrar kuyusu" },
  { id: "isra", status: "repair",    ar: "بئر الإسراء", place: { ar: "غزة", en: "Gaza", tr: "Gazze" }, en: "Al-Isra well", tr: "İsra kuyusu" }
];

/* معرض الأعمال الموثّقة — tag: water | food | zakat | kids | shelter | appeal */
const WORKS = [
  { v: "woman",      tag: "zakat",   ar: "دموع فرح حجّة وصلها عطاؤكم", en: "Tears of relief as your gift arrives", tr: "Bağışınız ulaşınca sevinç gözyaşları" },
  { v: "winter",     tag: "shelter", ar: "الشتاء الماضي بين الخيام", en: "Last winter among the tents", tr: "Geçen kış çadırlarda" },
  { v: "meals",      tag: "food",    ar: "طبخ الوجبات وتوزيعها", en: "Cooking and serving meals", tr: "Yemek pişirme ve dağıtım" },
  { v: "milk",       tag: "kids",    ar: "حليب الأطفال — المرحلة الأولى", en: "Baby milk — phase one", tr: "Bebek maması — ilk aşama" },
  { v: "well-dig",   tag: "water",   ar: "حفر بئر الصمود", en: "Digging Al-Somoud well", tr: "Sumud kuyusunun kazılması" },
  { v: "sabeel",     tag: "water",   ar: "ماء سبيل من بئر الصمود", en: "Free water from Al-Somoud well", tr: "Sumud kuyusundan sebil suyu" },
  { v: "kawthar",    tag: "water",   ar: "هنا استثمرنا تبرعاتكم: بئر الكوثر", en: "Your donations at work: Al-Kawthar well", tr: "Bağışlarınız iş başında: Kevser kuyusu" },
  { v: "noor",       tag: "water",   ar: "بئر النور غرب غزة", en: "Al-Noor well, West Gaza", tr: "Nur kuyusu, Batı Gazze" },
  { v: "zakat",      tag: "zakat",   ar: "توزيع زكاة المال على النازحين", en: "Zakat handed to displaced families", tr: "Yerinden edilmişlere zekât dağıtımı" },
  { v: "veg",        tag: "food",    ar: "سلال الخضار للنازحين", en: "Vegetable baskets", tr: "Sebze sepetleri" },
  { v: "adahi",      tag: "food",    ar: "الأضاحي للأيتام", en: "Udhiya for orphans", tr: "Yetimler için kurban" },
  { v: "sabeel-dig", tag: "water",   ar: "حفر ماء السبيل شمال غزة", en: "Digging a water point, North Gaza", tr: "Kuzey Gazze'de su noktası" },
  { v: "drill",      tag: "water",   ar: "من داخل ورشة الحفر", en: "Inside the drilling site", tr: "Sondaj sahasından" },
  { v: "water",      tag: "water",   ar: "توزيع المياه بين الركام", en: "Water among the rubble", tr: "Enkaz arasında su" },
  { v: "appeal",     tag: "appeal",  ar: "مناشدة من أهالي شمال غزة", en: "An appeal from North Gaza", tr: "Kuzey Gazze'den çağrı" },
  { v: "rubble",     tag: "appeal",  ar: "شمال غزة اليوم", en: "North Gaza today", tr: "Bugün Kuzey Gazze" }
];

/* بوسترات الحملات */
const POSTERS = ["p-storm","p-tents","p-raghif","p-well100","p-feed15","p-zakat","p-bread","p-water","p-milk","p-basket","p-patients","p-medical","p-feed","p-sadaqa","p-gaza"];
