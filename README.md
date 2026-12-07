# جذور العطاء — Laravel + Filament

- `overlay/`: ملفات المشروع اللي بتنحط فوق نسخة Laravel 12 جديدة (الموديلات، لوحة Filament، الواجهة).
- `deploy.sh`: بيشتغل على Hostinger. أول مرة بينصّب Laravel وFilament وبيستورد البيانات من Firebase، وبعدها بيحدّث الكود بس.

تحديث الموقع بعد أي تعديل:

    ssh hostinger "bash ~/jothor-src/deploy.sh"

إعادة استيراد بيانات Firebase من الصفر: `IMPORT=1 FRESH=1 bash ~/jothor-src/deploy.sh`
