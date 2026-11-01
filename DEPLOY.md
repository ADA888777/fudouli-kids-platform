# نشر المنصة على Netlify

## الطريقة الأولى: الربط بمستودع GitHub (الأفضل — نشر تلقائي مع كل تحديث)

1. ادخلي [app.netlify.com](https://app.netlify.com) ← **Add new site** ← **Import an existing project**.
2. اختاري **GitHub** ثم مستودع `fudouli-kids-platform`.
3. Netlify يقرأ ملف `netlify.toml` تلقائياً، فتظهر الإعدادات جاهزة:
   - Build command: `npm run build`
   - Publish directory: `dist`
4. اضغطي **Deploy site**. أول نشر يأخذ دقيقة إلى دقيقتين.
5. بعدها، كل `git push` على الفرع الرئيسي ينشر نسخة جديدة تلقائياً.

## الطريقة الثانية: رفع مجلد جاهز (بدون GitHub)

```bash
npm install
npm run build
```
ثم اسحبي مجلد `dist` وأفلتيه في [app.netlify.com/drop](https://app.netlify.com/drop).

## متغيّرات البيئة (مطلوبة فقط عند تفعيل Supabase)

Site settings ← **Environment variables** ← Add:

| المفتاح | القيمة |
|---|---|
| `VITE_SUPABASE_URL` | رابط مشروعك في Supabase |
| `VITE_SUPABASE_ANON_KEY` | مفتاح anon public |

ثم أعيدي النشر (Deploys ← Trigger deploy ← Clear cache and deploy site).
بدون هذين المتغيّرين تعمل المنصة بوضع الزائر والحفظ المحلي — وهذا وضعها الحالي.

## تغيير اسم الموقع

Site configuration ← **Change site name** → مثلاً `fudouli` فيصبح الرابط `fudouli.netlify.app`.

## ملاحظات

- ملف `public/_redirects` و`netlify.toml` يضمنان عمل المسارات الداخلية
  (مثل `/world/science`) عند فتحها أو تحديثها مباشرة.
- الخطوط العربية تُحمّل من Google Fonts، ومعها خطوط احتياطية تعمل بلا إنترنت.
