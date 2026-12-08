# data/quran — نصوص المصحف محليًا

114 ملف، كل ملف فيه سورة واحدة:

```
{ "ar": { number, name, englishName, englishNameTranslation, revelationType, numberOfAyahs,
          ayahs: [ { numberInSurah, text } ] },
  "en": { number, ayahs: [ { numberInSurah, text } ] } }
```

- النص العربي: رسم عثماني (Tanzil).
- الترجمة: Saheeh International.
- المصدر: واجهة AlQuran Cloud (`api.alquran.cloud/v1/quran/...`)، اتسحبت مرة واحدة وقت
  البناء بـ `_scripts/fetch-quran-text.py`. وقت الفتح الصفحة بتقرأ الملفات دي بس،
  فمفيش أي استدعاء لسيرفر خارجي.
- شروط استخدام AlQuran Cloud: https://alquran.cloud/terms-and-conditions

الصوت (التلاوات) لسه بيتبث من CDN خارجي — ده مش جزء من النص ومستحيل يتخزّن في الريبو.
