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

const PROJECTS = [
  { id: "winter", cat: "urgent", price: null, img: "assets/poster/tents-v.jpg", video: "assets/video/tents-v.mp4",
    ar: { t: "عطاؤكم دفءٌ لهم", d: "توزيع الشوادر على النازحين وأصحاب الخيام المهترئة قبل أن يصل إليهم المطر.", u: "شادر" },
    en: { t: "Your giving is their warmth", d: "Tarpaulins for displaced families whose tents no longer keep out the rain.", u: "tarpaulin" },
    tr: { t: "Bağışınız onların sıcaklığı", d: "Çadırları yağmuru tutmayan yerinden edilmiş ailelere branda.", u: "branda" } },
  { id: "tents", cat: "urgent", price: 50, img: "assets/img/r-tents.jpg",
    ar: { t: "مشروع الخيام", d: "خيمة جديدة تستر عائلة نازحة وتحميها من البرد والريح.", u: "سهم" },
    en: { t: "Tents for displaced families", d: "A new tent that shelters a displaced family from cold and wind.", u: "share" },
    tr: { t: "Çadır projesi", d: "Yerinden edilmiş bir aileyi soğuktan ve rüzgârdan koruyan yeni bir çadır.", u: "hisse" } },
  { id: "well", cat: "permanent", price: 150, prices: { JO: 100, OM: 60, IL: 700 }, img: "assets/img/r-well.jpg",
    ar: { t: "حفر بئر ماء — صدقة جارية", d: "بئر بعمق 70 مترًا، ينتج 14,000 لتر بالساعة ويسقي أكثر من 20,000 نسمة يوميًا.", u: "سهم" },
    en: { t: "Dig a water well — ongoing charity", d: "A 70 m well producing 14,000 L/hour for 20,000+ people a day.", u: "share" },
    tr: { t: "Su kuyusu — sadaka-i cariye", d: "70 m derinliğinde, saatte 14.000 litre; günde 20.000+ kişiye su.", u: "hisse" } },
  { id: "feed", cat: "permanent", price: 15, img: "assets/img/r-meals.jpg",
    ar: { t: "إطعام الطعام", d: "وجبات ساخنة تُطبخ وتوزّع على المنكوبين في شمال غزة.", u: "سهم" },
    en: { t: "Hot meals", d: "Hot meals cooked and handed out to families in North Gaza.", u: "share" },
    tr: { t: "Sıcak yemek", d: "Kuzey Gazze'deki ailelere pişirilip dağıtılan sıcak yemekler.", u: "hisse" } },
  { id: "bread", cat: "permanent", price: 50, img: "assets/img/p-bread.jpg",
    ar: { t: "الرغيف الخيري", d: "خبز طازج يصل إلى خيام النازحين كل يوم.", u: "سهم" },
    en: { t: "Charity bread", d: "Fresh bread delivered to displacement tents every day.", u: "share" },
    tr: { t: "Hayır ekmeği", d: "Her gün çadırlara ulaşan taze ekmek.", u: "hisse" } },
  { id: "zakat", cat: "permanent", price: 50, img: "assets/img/r-zakat1.jpg", video: "assets/video/cash-jo.mp4",
    ar: { t: "زكاة المال", d: "نوصل زكاتك نقدًا إلى الأسر المستحقة، ويصلك توثيق باسمك.", u: "سهم" },
    en: { t: "Zakat al-Mal", d: "We hand your zakat in cash to eligible families and send you proof in your name.", u: "share" },
    tr: { t: "Zekât", d: "Zekâtınızı hak eden ailelere nakit ulaştırıyor, adınıza belge gönderiyoruz.", u: "hisse" } },
  { id: "water", cat: "permanent", price: null, img: "assets/poster/water-v.jpg", video: "assets/video/water-v.mp4",
    ar: { t: "سقيا الماء", d: "ماء سبيل صالح للشرب للأسر النازحة من محطتنا وآبارنا.", u: "مساهمة" },
    en: { t: "Water for the thirsty", d: "Clean drinking water for displaced families from our station and wells.", u: "gift" },
    tr: { t: "Su ikramı", d: "İstasyonumuz ve kuyularımızdan ailelere temiz içme suyu.", u: "bağış" } },
  { id: "milk", cat: "permanent", price: null, img: "assets/img/p-milk.jpg",
    ar: { t: "حليب الأطفال", d: "حليب للرضّع والأيتام الذين لا يجدون غذاءهم. انتهت المرحلة الأولى بفضلكم.", u: "مساهمة" },
    en: { t: "Baby milk", d: "Formula for infants and orphans. Phase one is done, thanks to you.", u: "gift" },
    tr: { t: "Bebek maması", d: "Bebekler ve yetimler için mama. İlk aşama sizin sayenizde tamamlandı.", u: "bağış" } },
  { id: "basket", cat: "permanent", price: null, img: "assets/img/p-basket.jpg",
    ar: { t: "سلال الخضار والطرود", d: "خضار طازجة ومواد أساسية تصل للأسر المحتاجة.", u: "مساهمة" },
    en: { t: "Food & vegetable baskets", d: "Fresh vegetables and staples for families in need.", u: "gift" },
    tr: { t: "Gıda ve sebze sepetleri", d: "İhtiyaç sahibi ailelere taze sebze ve temel gıda.", u: "bağış" } },
  { id: "medical", cat: "permanent", price: null, img: "assets/poster/doctors-bh.jpg", video: "assets/video/doctors-bh.mp4",
    ar: { t: "دعم الكوادر الطبية", d: "مكافآت تقدير للأطباء والممرضين في مستشفيات غزة.", u: "مساهمة" },
    en: { t: "Support medical staff", d: "Appreciation grants for doctors and nurses in Gaza's hospitals.", u: "gift" },
    tr: { t: "Sağlık personeline destek", d: "Gazze hastanelerindeki doktor ve hemşirelere takdir ödeneği.", u: "bağış" } },
  { id: "adahi", cat: "seasonal", price: null, img: "assets/img/p-feed.jpg",
    ar: { t: "الأضاحي", d: "أضحيتك تُذبح في غزة وتوزّع لحومها على الأيتام والأسر.", u: "مساهمة" },
    en: { t: "Udhiya", d: "Your sacrifice is slaughtered in Gaza and shared with orphans and families.", u: "gift" },
    tr: { t: "Kurban", d: "Kurbanınız Gazze'de kesilir, eti yetimlere ve ailelere dağıtılır.", u: "bağış" } },
  { id: "mosque", cat: "seasonal", price: null, img: "assets/poster/families.jpg",
    ar: { t: "بناء المساجد", d: "نعيد بناء بيوت الله التي هُدمت. «من بنى لله مسجدًا بنى الله له بيتًا في الجنة».", u: "مساهمة" },
    en: { t: "Rebuild mosques", d: "Rebuilding the houses of God that were destroyed.", u: "gift" },
    tr: { t: "Cami inşası", d: "Yıkılan Allah'ın evlerini yeniden inşa ediyoruz.", u: "bağış" } }
];

/* سلسلة الآبار — status: done | funding */
const WELLS = [
  { id: "kawthar", status: "done",    ar: "بئر الكوثر", en: "Al-Kawthar well", tr: "Kevser kuyusu" },
  { id: "noor",    status: "done",    ar: "بئر النور", en: "Al-Noor well", tr: "Nur kuyusu" },
  { id: "nasr",    status: "done",    ar: "بئر النصر والتمكين", en: "Al-Nasr wa Al-Tamkeen well", tr: "Nasr ve Temkin kuyusu" },
  { id: "izz",     status: "done",    ar: "بئر العز والتمكين", en: "Al-Izz wa Al-Tamkeen well", tr: "İzz ve Temkin kuyusu" },
  { id: "hayah",   status: "done",    ar: "بئر الحياة", en: "Al-Hayah well", tr: "Hayat kuyusu" },
  { id: "wafa",    status: "done",    ar: "بئر الوفاء", en: "Al-Wafa well", tr: "Vefa kuyusu" },
  { id: "khair",   status: "funding", ar: "بئر الخير", en: "Al-Khair well", tr: "Hayır kuyusu" }
];

/* معرض الأعمال الموثّقة — tag: shelter | water | cash | medical | kids */
const WORKS = [
  { v: "families",    tag: "shelter", ar: "عائلات بين الركام والخيام", en: "Families among rubble and tents", tr: "Enkaz ve çadırlar arasındaki aileler" },
  { v: "winter",      tag: "shelter", ar: "الشتاء في الخيام: كن عونًا لأهل غزة", en: "Winter in the tents", tr: "Çadırlarda kış" },
  { v: "tents-v",     tag: "shelter", ar: "خيام ممزقة لا تردّ المطر", en: "Torn tents that let the rain in", tr: "Yağmuru tutmayan yırtık çadırlar" },
  { v: "water-v",     tag: "water",   ar: "النازحون وصعوبة الحصول على المياه", en: "The struggle for water", tr: "Su bulma mücadelesi" },
  { v: "quran",       tag: "kids",    ar: "مكافآت نقدية لحفظة القرآن الكريم", en: "Cash rewards for Quran students", tr: "Kur'an öğrencilerine nakdi ödül" },
  { v: "doctors-bh",  tag: "medical", ar: "مكافآت للأطباء في غزة — من أهل البحرين", en: "Rewards for Gaza's doctors — from Bahrain", tr: "Gazze doktorlarına ödül — Bahreyn'den" },
  { v: "doctors-jo",  tag: "medical", ar: "مكافآت للأطباء في غزة — من أهل الأردن", en: "Rewards for Gaza's doctors — from Jordan", tr: "Gazze doktorlarına ödül — Ürdün'den" },
  { v: "cash-jo",     tag: "cash",    ar: "مساعدات نقدية للأسر — من الأردن", en: "Cash aid for families — from Jordan", tr: "Ailelere nakdi yardım — Ürdün'den" },
  { v: "cash-om",     tag: "cash",    ar: "مساعدات نقدية للأسر — من سلطنة عُمان", en: "Cash aid for families — from Oman", tr: "Ailelere nakdi yardım — Umman'dan" },
  { v: "cash-sadaqa", tag: "cash",    ar: "مساعدات نقدية صدقةً عن روح مرحوم", en: "Cash aid as charity for a late loved one", tr: "Merhum adına nakdi yardım" }
];

/* بوسترات الحملات */
const POSTERS = ["p-storm","p-tents","p-raghif","p-well100","p-feed15","p-zakat","p-bread","p-water","p-milk","p-basket","p-patients","p-medical","p-feed","p-sadaqa","p-gaza"];
