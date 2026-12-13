# نشر «مصاريفي» على App Store و Google Play

هذا الدليل يمشي معك خطوة بخطوة. كل النصوص والصور جاهزة في هذا المجلد، وأغلب الشغل نسخ ولصق.

## شو الجاهز

| الشيء | وين |
|---|---|
| تطبيق iPhone و Android (يفتح الموقع مع ميزات الجوال) | `mobile/` |
| نصوص App Store (عربي وإنجليزي) وإجابات الخصوصية | `store/listing/app-store.md` |
| نصوص Google Play وإجابات «أمان البيانات» | `store/listing/google-play.md` |
| صور المتجر: iPhone و iPad و Android | `store/screenshots/` |
| أيقونة Google Play والصورة الترويجية 1024×500 | `store/graphics/` |
| سياسة الخصوصية | https://ward-exp.ship2bro.com/privacy |
| الدعم | https://ward-exp.ship2bro.com/support |
| حذف الحساب (يطلبه Google) | https://ward-exp.ship2bro.com/delete-account |

ميزات الجوال الموجودة في التطبيق (وهي اللي تفرّقه عن مجرد موقع):

- قفل التطبيق بـ Face ID أو البصمة، يتفعّل من «حسابي».
- مشاركة تقرير Excel من قائمة المشاركة في الجوال (حفظ في الملفات، واتساب، Numbers…).
- اهتزاز خفيف مع الرسائل، وشاشة بدء بالأيقونة، وصفحة «ما في اتصال بالإنترنت» بزر إعادة المحاولة.
- حذف الحساب من داخل التطبيق (Apple و Google يطلبونه).

ملفات Android الجاهزة للرفع ما حطيتها بالمستودع لأنه عام. أرسلتها لك بالمحادثة:

- `app-release.aab`: هذا اللي ترفعه على Google Play.
- `app-release.apk`: لتجرّب التطبيق على أي جوال Android قبل النشر.
- `upload-keystore.jks` و `upload-key.txt`: مفتاح الرفع وكلمة سره. **احفظهم بمكان آمن**: تحتاجهم لأي تحديث للتطبيق على Google Play.

---

## قبل أي شيء: خطوتان

### 1. بريد الدعم

المتجرين يطلبون بريد تواصل يظهر للناس، وصفحات الخصوصية والدعم وحذف الحساب تعرضه.

1. Vercel ← مشروع ward-exp ← **Settings** ← **Environment Variables**.
2. أضف `SUPPORT_EMAIL` وقيمته البريد اللي بدك يظهر للناس.
3. **Deployments** ← آخر نشر ← **Redeploy**.

### 2. حساب المراجعة

Apple و Google لازم يدخلوا التطبيق ليراجعوه، فجهّز لهم حساباً فيه بيانات:

- **الطريقة السهلة:** من صفحة التسجيل في الموقع اعمل حساباً جديداً (مثلاً `review@ship2bro.com`) بكلمة سر قوية، وأضف فيه 5 مصاريف ودَينين تقريباً.
- **أو بالسكربت** (يعبّيه ببيانات واقعية مثل اللي بالصور). من مجلد المشروع بعد `npm install`:

  ```bash
  MONGODB_URI="رابط قاعدة البيانات من Vercel" DEMO_EMAIL="review@ship2bro.com" DEMO_PASSWORD="كلمة سر قوية" node store/scripts/seed-demo.mjs
  ```

  السكربت ما يلمس إلا هذا الحساب، ويرفض يشتغل على حساب مدير.

لا تحذف هذا الحساب بعد النشر، المراجعين يدخلونه مع كل تحديث.

---

## Google Play

### 1. حساب المطوّر

- https://play.google.com/console ← سجّل حساب مطوّر. الرسوم **25 دولار مرة وحدة**.
- يطلب Google التحقق من الهوية. إذا الحساب لشركة يحتاج رقم D-U-N-S.
- **مهم للحسابات الشخصية الجديدة:** يطلب Google «اختباراً مغلقاً» مع **12 مختبِراً على الأقل لمدة 14 يوماً** قبل ما يسمح بالنشر للكل. حسابات الشركات معفاة.

### 2. إنشاء التطبيق

**Create app** ← الاسم «مصاريفي - المصاريف والديون» ← Default language: **العربية** ← **App** ← **Free** ← وافق على الإقرارات.

### 3. محتوى التطبيق (App content)

كل الإجابات موجودة في `store/listing/google-play.md`: سياسة الخصوصية، الإعلانات، الحساب التجريبي (App access)، التصنيف العمري، الجمهور المستهدف، الميزات المالية، وأمان البيانات (Data safety).

### 4. صفحة المتجر (Main store listing)

- النصوص: من `store/listing/google-play.md`، وأضف الترجمة الإنجليزية من **Manage translations**.
- App icon: `store/graphics/play-icon-512.png`
- Feature graphic: `store/graphics/feature-graphic-1024x500.png`
- Phone screenshots: كل الصور في `store/screenshots/android-phone/`

### 5. رفع النسخة

- إذا حسابك شخصي جديد: **Testing ← Closed testing** ← أنشئ إصداراً، ارفع `app-release.aab`، وأضف إيميلات 12 شخصاً على الأقل. بعد 14 يوماً اطلب **Production access**.
- غير هيك: **Production ← Create new release** ← ارفع `app-release.aab`.
- أول مرة يسألك عن **Play App Signing**: وافق. Google يحفظ مفتاح التوقيع النهائي، ومفتاحك (`upload-keystore.jks`) للرفع فقط. إذا ضاع مفتاحك، تقدر تطلب من دعم Google تغييره.
- ملاحظات الإصدار: «الإصدار الأول».
- **Send for review**. المراجعة عادة من يوم لأسبوع للتطبيقات الجديدة.

---

## App Store

### 1. حساب Apple Developer

- https://developer.apple.com/programs ← اشترك. الرسوم **99 دولار بالسنة**.
- كفرد: اسمك يظهر كبائع. كشركة: يحتاج رقم D-U-N-S.

### 2. سجّل معرّف التطبيق

https://developer.apple.com/account/resources/identifiers ← **+** ← **App IDs** ← **App** ← Description: `Masarifi`، Bundle ID: **Explicit** و `com.ship2bro.wardexp` ← **Continue** ← **Register**. ما يحتاج تختار أي Capabilities.

### 3. أنشئ التطبيق في App Store Connect

https://appstoreconnect.apple.com ← **Apps ← + ← New App**: المنصة iOS، الاسم «مصاريفي - مصاريف وديون»، اللغة الأساسية **Arabic**، الـ Bundle ID `com.ship2bro.wardexp`، الـ SKU `ward-exp`.

### 4. ابنِ التطبيق وارفعه

#### البناء السحابي على GitHub (بدون Mac)

المستودع فيه إعداد جاهز (`.github/workflows/ios.yml`) يبني التطبيق على جهاز Mac عند GitHub، ويوقّعه، ويرفعه على App Store Connect. مجاني لأن المستودع عام. الإعداد مرة وحدة:

1. **مفتاح API:** App Store Connect ← **Users and Access** ← **Integrations** ← **App Store Connect API**. أول مرة اضغط **Request Access** ووافق. بعدين **Team Keys** ← **+** ← الاسم `GitHub` والصلاحية **Admin** ← **Generate**.
   - نزّل ملف `AuthKey_XXXXXXXXXX.p8`. **ينزل مرة وحدة بس**، فاحفظه.
   - انسخ **Key ID** و **Issuer ID** من نفس الصفحة.
   - صلاحية Admin ضرورية: Apple ما تسمح بالتوقيع السحابي للنشر إلا للمدير أو صاحب الحساب.
2. **رقم الفريق:** https://developer.apple.com/account ← **Membership details** ← **Team ID** (10 أحرف وأرقام).
3. **الأسرار في GitHub:** مستودع ward-exp ← **Settings** ← **Secrets and variables** ← **Actions** ← **New repository secret**. أضف أربعة:

   | الاسم | القيمة |
   |---|---|
   | `APPLE_TEAM_ID` | رقم الفريق |
   | `ASC_KEY_ID` | Key ID |
   | `ASC_ISSUER_ID` | Issuer ID |
   | `ASC_KEY_P8` | افتح ملف `.p8` بأي محرر نصوص وانسخ كل ما فيه، مع سطري `BEGIN` و `END` |

   الأسرار ما تظهر لأحد ولا تطلع بالسجلات، حتى لو المستودع عام.
4. **شغّل البناء:** المستودع ← **Actions** ← **iOS app** ← **Run workflow** ← خلّي «Sign and upload» مفعّل ← **Run workflow**. ياخذ تقريباً 10 إلى 20 دقيقة.
5. لما تصير العلامة خضراء، تظهر النسخة في App Store Connect ← **TestFlight** خلال ربع ساعة إلى نص ساعة.

إذا صارت العلامة حمراء، احكيلي وأنا أقرأ الخطأ وأصلّحه.

كل ما يتغيّر مجلد `mobile/` يشتغل البناء لحاله للفحص فقط (بدون رفع)، ليتأكد إن التطبيق لسا ينبني.

#### أو على جهاز Mac

تحتاج **أحدث نسخة من Xcode** و Node.js 24 من https://nodejs.org .

```bash
git clone https://github.com/ileaderx/ward-exp.git
cd ward-exp/mobile
npm install
npx cap sync ios
npx cap open ios
```

في Xcode: **App** ← **Signing & Capabilities** ← **Team** حسابك ← اختر **Any iOS Device (arm64)** ← **Product ← Archive** ← **Distribute App ← App Store Connect ← Upload**.

### 5. صفحة التطبيق والإرسال للمراجعة

1. انسخ النصوص من `store/listing/app-store.md`، وأضف **English (U.S.)** من قائمة اللغات.
2. الصور: **iPhone 6.9"** من `store/screenshots/iphone-6.9/`، و **iPad 13"** من `store/screenshots/ipad-13/`.
3. **App Privacy**: الإجابات في `store/listing/app-store.md`.
4. **App Review Information**: بريد وكلمة سر حساب المراجعة، والملاحظات الجاهزة (بالإنجليزي) من نفس الملف.
5. **Build**: اختر النسخة اللي رفعتها.
6. **Add for Review ← Submit**. المراجعة عادة يوم أو يومين.

### إذا رفضت Apple بسبب البند 4.2

Apple أحياناً ترفض التطبيقات اللي تعرض موقعاً، تحت البند 4.2 (Minimum Functionality). لهيك أضفنا ميزات الجوال. إذا وصلك هالرفض، رد عليهم من **Resolution Center**:

```text
Thank you for the review. Masarifi is a personal finance tool, not a repackaged website. It uses native iOS features: Face ID app lock (Account > قفل التطبيق بـ Face ID), exporting Excel reports through the iOS share sheet (Reports > download button), haptic feedback, and a native offline screen. All data is per account and private to the user, and accounts can be deleted inside the app. We would appreciate another look.
```

وإذا أصرّوا، احكيلي وبضيف ميزات أكثر (مثل تنبيهات بمواعيد سداد الديون).

---

## التحديثات بعدين

- **أي تعديل على الموقع يظهر بالتطبيقين فوراً**، بدون ما ترفع تحديث للمتاجر.
- تحتاج ترفع نسخة جديدة فقط لما يتغير شيء بالتطبيق نفسه (الأيقونة، اسم التطبيق، ميزة جوال جديدة):
  - **Android:** زِد `versionCode` (رقم صحيح) وغيّر `versionName` في `mobile/android/app/build.gradle`، وابنِ ملف AAB جديد (تحت).
  - **iPhone:** شغّل **iOS app** من **Actions** واكتب رقم النسخة الجديدة (مثلاً `1.0.1`) بخانة **version**. رقم البناء يزيد لحاله. (أو على Mac: زِد **Build** و **Version** في Xcode وأعد الـ Archive.)

### بناء AAB جديد لـ Google Play

يحتاج Android Studio أو Android SDK، و Java 21، ومفتاح الرفع:

1. أنشئ ملف `mobile/android/keystore.properties` (ما ينرفع على GitHub أبداً):

   ```properties
   storeFile=/المسار/الكامل/upload-keystore.jks
   storePassword=كلمة السر من upload-key.txt
   keyAlias=upload
   keyPassword=كلمة السر من upload-key.txt
   ```

2. ثم:

   ```bash
   cd mobile
   npm install
   npx cap sync android
   cd android
   ./gradlew bundleRelease
   ```

3. الملف: `mobile/android/app/build/outputs/bundle/release/app-release.aab`.

---

## إعادة توليد الصور

- **الأيقونات وشاشة البدء** (بعد تغيير `src/components/AppIcon.tsx` أو السكربت): `cd mobile && npm run assets`.
- **صور المتجر**: شغّل الموقع محلياً مع حساب تجريبي من `seed-demo.mjs`، ثم:

  ```bash
  BASE_URL=http://localhost:3000 DEMO_EMAIL=... DEMO_PASSWORD=... node store/scripts/make-screenshots.cjs
  ```

  يحتاج Playwright (`npx playwright install chromium`).

## ملاحظات تقنية

- التطبيق (Capacitor 9) يفتح `https://ward-exp.ship2bro.com`. العنوان في `mobile/capacitor.config.ts` و `mobile/www/offline.html`.
- البناء السحابي يبني الأرشيف بدون توقيع، ويوقّعه مرة وحدة عند التصدير بشهادة Apple السحابية عن طريق مفتاح API. لهيك ما في ملفات شهادات، وما تنعمل شهادة جديدة مع كل تشغيل.
- معرّف التطبيق `com.ship2bro.wardexp` ما يتغير بعد النشر.
- ملف خصوصية iOS (`PrivacyInfo.xcprivacy`) يصرّح بالبيانات اللي يجمعها التطبيق وبالواجهات الحساسة اللي يستخدمها.
- إذا فعّلت النسخ الاحتياطية في MongoDB Atlas، حدّث جملة «لا نحتفظ بأي بيانات بعد الحذف» في `src/app/delete-account/page.tsx`.
