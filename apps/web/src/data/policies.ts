export type PolicyCopy = {
  title: string;
  body: string;
  titleAr?: string;
  bodyAr?: string;
  titleRu?: string;
  bodyRu?: string;
};

export const housePolicies: Record<string, PolicyCopy> = {
  payment: {
    title: "Payment information",
    body: "PERIS (Lamasat Jawhareya L.L.C) currently accepts secure electronic payments via Visa, Mastercard, Apple Pay, and Google Pay through our authorized payment gateway, as well as Cash on Delivery (COD) within the UAE. Tabby installment services will be integrated upon final merchant approval. For your security, all card transactions are encrypted and processed directly by our payment provider; PERIS does not collect or store your credit card details.",
    titleAr: "معلومات الدفع",
    bodyAr:
      "تقبل بيريس الدفع الإلكتروني الآمن عبر فيزا وماستركارد وآبل باي وجوجل باي، وكذلك الدفع عند الاستلام داخل الإمارات. لا نخزّن بيانات بطاقتكم؛ تتم المعالجة عبر مزوّد الدفع المعتمد.",
    titleRu: "Оплата",
    bodyRu:
      "PERIS принимает безопасную оплату Visa, Mastercard, Apple Pay и Google Pay, а также наложенный платёж в ОАЭ. Данные карты не хранятся — обработка через платёжного провайдера.",
  },
  terms: {
    title: "Terms and conditions",
    body: 'Welcome to ljperis.com. This website is operated by Lamasat Jawhareya Ladies Tailoring L.L.C (PERIS), officially registered and located at Shop M01, Abu Hail Center, Dubai. By visiting our site and purchasing something from us, you engage in our "Service" and agree to be bound by the following terms and conditions:\n\n1. General Conditions: We reserve the right to refuse service to anyone for any reason at any time. Prices for our products are subject to change without prior notice.\n\n2. Products & Services: We have made every effort to display as accurately as possible the colors and images of our abayas and garments. Custom-tailored pieces (Custom-made) are crafted specifically to customer measurements and are subject to our in-store alteration policies.\n\n3. Accuracy of Billing Information: We reserve the right to refuse any order you place with us. You agree to provide current, complete, and accurate purchase and account information for all purchases made at our store.\n\n4. Governing Law: These Terms of Service and any separate agreements whereby we provide you services shall be governed by and construed in accordance with the laws of the United Arab Emirates.',
    titleAr: "الشروط والأحكام",
    bodyAr:
      "مرحباً بكم في ljperis.com. يدير الموقع لمسات جوهرية للخياطة النسائية ذ.م.م (بيريس) في دبي. باستخدامكم الموقع والشراء توافقون على هذه الشروط وأحكام الخدمة وفق قوانين دولة الإمارات العربية المتحدة.",
    titleRu: "Условия использования",
    bodyRu:
      "Добро пожаловать на ljperis.com. Сайт принадлежит Lamasat Jawhareya Ladies Tailoring L.L.C (PERIS), Дубай. Используя сайт и совершая покупки, вы принимаете условия сервиса в соответствии с законами ОАЭ.",
  },
  privacy: {
    title: "Privacy policy",
    body: "At PERIS (Lamasat Jawhareya L.L.C), we respect your privacy and are committed to protecting your personal data. We collect essential customer information solely for the purposes of order fulfillment, payment processing, delivery, and direct communication. Your data is kept strictly confidential, processed securely, and is never sold or shared with unauthorized third parties. We adhere to standard industry practices and UAE data protection guidelines to ensure your shopping experience is safe and secure.",
    titleAr: "سياسة الخصوصية",
    bodyAr:
      "نحترم خصوصيتكم ونحمي بياناتكم الشخصية. نجمع المعلومات اللازمة لتنفيذ الطلبات والدفع والتوصيل والتواصل، ولا نبيع بياناتكم لأطراف غير مصرح لها.",
    titleRu: "Политика конфиденциальности",
    bodyRu:
      "Мы уважаем вашу конфиденциальность и защищаем персональные данные. Собираем сведения только для заказов, оплаты, доставки и связи. Данные не продаются третьим лицам.",
  },
  returns: {
    title: "Returns and exchange policy",
    body: "At PERIS (Lamasat Jawhareya L.L.C), we are committed to your satisfaction while maintaining fair business practices. Please read our Return and Exchange Policy carefully:\n\n- Returns (Refunds): You may return standard eligible items within 24 hours of receiving your order. After 24 hours from the delivery time, we strictly do not accept any returns or issue refunds.\n- Exchanges: You may exchange standard eligible items within 5 days of receiving your order, subject to stock availability.\n- Conditions for Return/Exchange:\n  - Items must be in their original, unused, unwashed, and undamaged condition.\n  - All original tags, labels, and packaging must be fully intact and attached.\n  - A valid proof of purchase (receipt or order number) must be presented.\n- Non-Returnable & Non-Exchangeable Items: Custom-made, altered, or specially tailored pieces cannot be returned or exchanged unless there is a proven manufacturing defect.\n- Shipping Fees: Original shipping costs are non-refundable. The customer is responsible for any return or exchange shipping fees unless the item received was defective or incorrect.",
    titleAr: "سياسة الإرجاع والاستبدال",
    bodyAr:
      "في بيريس نلتزم برضاكم مع ممارسات عادلة. يمكن إرجاع القطع المؤهلة خلال ٢٤ ساعة من الاستلام. الاستبدال خلال ٥ أيام مع توفر المخزون. القطع المعدّلة أو المصنوعة حسب الطلب غير قابلة للإرجاع أو الاستبدال إلا في حال عيب تصنيع مثبت.",
    titleRu: "Возврат и обмен",
    bodyRu:
      "В PERIS действует справедливая политика. Возврат стандартных товаров — в течение 24 часов после получения. Обмен — в течение 5 дней при наличии размера. Индивидуальные и изменённые изделия возврату не подлежат, кроме подтверждённого производственного брака.",
  },
  shipping: {
    title: "Shipping policy",
    body: "PERIS (Lamasat Jawhareya L.L.C) offers reliable delivery services across the United Arab Emirates. All orders are carefully prepared and safely dispatched directly from our boutique at Abu Hail Center, Dubai. To ensure the most accurate service for your specific location, our team will contact you directly via WhatsApp or email to confirm the exact shipping fees and estimated delivery time after your order is placed.",
    titleAr: "سياسة الشحن",
    bodyAr:
      "تقدم بيريس (لمسات جوهرية ذ.م.م) خدمات توصيل موثوقة في جميع أنحاء الإمارات. تُجهَّز الطلبات وتُرسل مباشرة من بوتيكنا في مركز أبو هيل بدبي. لتأكيد رسوم الشحن ووقت التوصيل لموقعك، سيتواصل معك فريقنا عبر واتساب أو البريد الإلكتروني بعد تقديم الطلب.",
    titleRu: "Политика доставки",
    bodyRu:
      "PERIS (Lamasat Jawhareya L.L.C) предлагает доставку по ОАЭ. Заказы готовятся и отправляются из бутика в Abu Hail Center, Dubai. Точную стоимость и срок доставки команда подтвердит по WhatsApp или email после оформления заказа.",
  },
};
