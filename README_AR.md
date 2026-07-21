# تشغيل وربط الموقع مع n8n

1. شغّل `start.bat` ثم افتح `http://localhost:5500`.
2. في n8n اجعل المسار: `Webhook → Code → IF → Respond to Webhook`.
3. Webhook: POST، Path = `orders-create`، Respond = Using Respond to Webhook Node، وAllowed Origins أثناء التعلم = `*`.
4. انسخ Test URL بعد الضغط على Execute/Listen وضعه من زر «إعداد Webhook» بالموقع.
5. انسخ كود `n8n-code-node.js` داخل Code Node واختر JavaScript وRun Once for All Items.
6. IF: `{{ $json.valid }}` is true.
7. خرج True يذهب إلى Respond 201، وFalse إلى Respond 400.

## تصحيح صورتك
الـWebhook عندك غير متصل بالـCode، والـCode متصل بعقدة إنشاء الجدول. افصل عقد إنشاء الجداول من المسار الرئيسي. إنشاء الجدول يتم مرة واحدة فقط؛ عند كل طلب استخدم لاحقًا Data Table بعملية Upsert Row.

## بعد نجاح التجربة
أضف بعد IF: Data Table Upsert → WhatsApp Template → Gmail/Telegram → Respond Success.

## Production
التجربة هنا Browser → n8n. في مشروع عميل حقيقي الأفضل Browser → Backend الموقع → n8n؛ لأن أي Secret داخل JavaScript في المتصفح يمكن رؤيته، ولأن الأسعار والمخزون والصلاحيات يجب التحقق منها في Backend.


## ملاحظة CORS في نسخة Production

النسخة المحدّثة ترسل الطلب بصيغة `application/x-www-form-urlencoded` داخل حقل اسمه `payload` بدل `application/json`. السبب أن طلب JSON المباشر من المتصفح يشغّل CORS preflight، بينما إعداد Allowed Origins في Webhook موثق للطلبات non-preflight. انسخ النسخة المحدّثة من `n8n-code-node.js` إلى Code Node كي يفك حقل `payload`.
