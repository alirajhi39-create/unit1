# نشر درس «مفهوم التاريخ والمصطلحات التاريخية» على Cloudflare Pages مع قاعدة بيانات Neon

الدراسات الاجتماعية – الصف السادس الابتدائي – الوحدة الأولى: التاريخ (ص 12–21)

## ما الذي يُحفظ في Neon تلقائياً؟
| البيانات | الجدول |
|---|---|
| تقدم الطلاب ونقاطهم ومحاولاتهم والتقويم الختامي | `events` |
| قائمة الطلاب وبيانات المدرسة وتوقيع المعلم | `events` |
| المسابقات ونتائج السباق | `events` |
| الأصوات وصور الكتاب المرفوعة | `audio` |

الجداول تُنشأ **تلقائياً** عند أول تشغيل — لا تحتاج كتابة أوامر SQL.

## ١) إنشاء قاعدة Neon
1. ادخل **neon.tech** ← أنشئ مشروعاً (Project) جديداً.
2. من **Connection Details** انسخ رابط الاتصال (يبدأ بـ `postgresql://...neon.tech/...?sslmode=require`).

## ٢) النشر على Cloudflare Pages (من GitHub)
1. ارفع مجلد المشروع إلى مستودع على **GitHub** (بما فيه `functions/` و`server/` و`public/` و`wrangler.toml`).
2. **dash.cloudflare.com ← Workers & Pages ← Create ← Pages ← Connect to Git** ← اختر المستودع.
3. إعدادات البناء:
   - **Framework preset:** `None` (أو Vite)
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. **Settings → Variables and Secrets** (لبيئة Production) أضف:
   - `DATABASE_URL` = رابط Neon (اختر نوع **Secret**)
   - `TEACHER_PASSWORD` = `139613` (يجب أن يطابق كلمة مرور المعلم في إعدادات لوحة المعلم)
   - (اختياري) `NODE_VERSION` = `22` — ملف `.node-version` موجود أصلاً.
5. **Save and Deploy** (أو **Retry deployment** بعد إضافة المتغيرات).
6. تحقق: افتح `https://اسم-مشروعك.pages.dev/api/health` ← يجب أن يظهر `{"ok":true,"db":"neon"}`.
   وفي لوحة المعلم: **🟢 متصل بقاعدة بيانات Neon — حفظ تلقائي**.

### بديل: النشر من جهازك عبر Wrangler
```bash
npm install
npm run build
npx wrangler pages project create history-lesson-g6
npx wrangler pages secret put DATABASE_URL --project-name history-lesson-g6
npx wrangler pages deploy dist --project-name history-lesson-g6
```
(مجلد `functions/` يُرفع تلقائياً مع الأمر الأخير.)

## ملاحظات
- كلمة مرور لوحة المعلم: `139613`.
- الخادم: `functions/api/*` (Cloudflare Pages Functions) يستخدم المنطق المشترك في `server/handlers.ts`.
  مجلد `api/` نسخة جاهزة لـ Vercel إن احتجتها لاحقاً.
- إذا لم تتوفر قاعدة البيانات يعمل الموقع تلقائياً بالطريقة البديلة (ntfy.sh).
- يُفضَّل أن تكون الملفات الصوتية قصيرة (أقل من ٣ م.ب، MP3/M4A).
- صور كتاب الطالب: من **لوحة المعلم ← 🖼️ صور الدرس من الكتاب**، أو ضع `book-1.jpg … book-4.jpg` في `public/images/history/`.
- مصادر الصور المؤقتة: `public/images/history/CREDITS.md`.
