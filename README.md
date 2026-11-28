# لوحة تاسكات السيستم (مع Supabase)

## 1) إعداد Supabase
1. أنشئ مشروعاً على supabase.com.
2. من **SQL Editor** الصق محتوى `setup.sql` كاملاً ثم Run (ينشئ الجداول والصلاحيات ويضيف البيانات الأصلية).
3. من **Authentication ← Users ← Add user** أنشئ حسابك (بريد + كلمة مرور) وفعّل Auto Confirm. هذا الحساب هو الذي يعدّل.
4. من **Authentication ← Sign In / Providers** عطّل التسجيل الذاتي (Allow new users to sign up) حتى لا يُنشئ أحد حساباً.
5. من **Project Settings ← API** انسخ `Project URL` و`anon public key` وضعهما في `config.js`.
   (مفتاح anon مصمم ليكون ظاهراً في الموقع، والحماية تأتي من سياسات الصلاحيات في setup.sql. لا تضع أبداً مفتاح service_role.)

## 2) الرفع على GitHub Pages
ارفع: `index.html` `app.js` `style.css` `config.js` `boy.png` `girl.png`
ثم Settings ← Pages ← Branch: main ← / (root).

## السلوك
- الجميع يرى المهام ويتحدث الموقع لحظياً عند أي تعديل.
- فقط من سجّل الدخول يستطيع إضافة/حذف المهام والأشخاص وتغيير «طارئة / يمكن تأجيلها».
