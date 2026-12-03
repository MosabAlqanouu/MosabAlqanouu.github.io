# موقع فريق جذور العطاء الخيري

موقع ثابت (HTML / CSS / JavaScript) بدون أي سيرفر أو قاعدة بيانات، وجاهز للرفع على GitHub Pages.

## التعديل السريع — كله من ملف `js/projects.js`
- **الأسعار:** غيّر `price` لأي مشروع. وإذا بدك المتبرع يكتب المبلغ بنفسه، اكتب `price: null`.
- **أسعار الدول:** عدّلها بـ `prices: { JO: 100, OM: 60, IL: 700 }`، وهي حاليًا لمشروع البئر بس.
- **سعر الذهب والفضة** لحاسبة الزكاة: `CONFIG.goldPricePerGram` و `CONFIG.silverPricePerGram`.
- **أرقام الأثر:** مصفوفة `IMPACT`.
- **حالة الآبار:** `WELLS`، والحالات المتاحة: `done` | `building` | `funding` | `repair`.
- **الفيديوهات:** `WORKS`. ولإضافة فيديو جديد: حط `name.mp4` بمجلد `assets/video` وصورته `name.jpg` بمجلد `assets/poster`.
- **محفظة USDT:** `CONFIG.showUSDT = true`.

## اللغات
النصوص الثابتة كلها بملف `js/i18n.js`، بثلاث لغات: عربي وإنجليزي وتركي.

## الرفع على GitHub Pages
1. اعمل مستودع جديد، وارفع محتويات هذا المجلد كما هي.
2. روح على Settings ← Pages ← Branch: `main` / root ← Save.
3. بعد دقيقة بيصير الرابط: `https://USERNAME.github.io/REPO/`

تصميم وتطوير: مصعب مهند القانوع
