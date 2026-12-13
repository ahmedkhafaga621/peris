import { createRequire } from "node:module";
import { PrismaClient } from "@prisma/client";
import {
  starterCategoryLocales,
  starterColorLocales,
  starterCopyLocales,
  starterPolicyLocales,
  starterProductLocales,
} from "./starterLocales.js";

const require = createRequire(import.meta.url);

function createPrisma(): PrismaClient {
  if (process.env.DB_HOST) {
    const generated = require("../src/generated/mysql") as {
      PrismaClient: new () => PrismaClient;
    };
    return new generated.PrismaClient();
  }
  return new PrismaClient();
}

const prisma = createPrisma();

/** Prior word-for-word AR/RU lines to replace with meaning-based starter copy. */
const literalCopyAr = new Set([
  "أناقة، مصممة بدقة.",
  "عباءات فاخرة وخياطة حسب الطلب من دبي، بيت لمسات جوهرية.",
  "فن يُلبس، يُفصّل في دبي",
  "قطع يحتفظ بها البوتيك قريبة",
  "النشرة",
  "سياسات البيت",
  "البيت",
  "طرق اللباس",
  "ما بُني عليه غرفة القياس",
  "مراسلات",
  "ملاحظات من البيت",
  "أقمشة جديدة، مواعيد خاصة، وقطعة مسائية بين حين وآخر. تُحفظ القائمة على المكتب حتى يتصل إرسال البريد.",
  "ملاحظات نموذجية",
  "جاء طرف العباءة تمامًا حيث طلبت، وظل القماش هادئًا طوال أمسية طويلة.",
  "أرسلت رسمًا يوم الثلاثاء. جاءت التجربة في أبو هيل كأن الرسم تعلّم كيف يتحرك.",
  "عباءة يومية أرتديها للمكتب وما زلت أرغب في ارتدائها على العشاء.",
  "نموذج، إلى حين نشر مراجعات موثّقة",
  "أُضفتِ إلى القائمة. إرسال البريد غير متصل بعد.",
  "عرض التحرير",
  "عرض القطعة",
  "اقرأ القصة",
  "ابحثي في البيت",
  "ابحثي عن قطع",
  "تفصيل",
  "اسألي عن هذه القطعة على واتساب",
  "أخبري البوتيك على واتساب",
  "الحقيبة",
  "الملخص",
  "رمز القطعة",
  "دراسة مؤقتة لعباءة عمودية سوداء أمام ستارة عنابية",
  "دراسة مؤقتة لتطريز عند ياقة عباءة سوداء",
  "دراسة مؤقتة لعباءة عمودية سوداء",
  "بانتظار موافقة صاحب العمل. هذه ليست سياسة نهائية.",
  "بانتظار قياسات الخياط الرئيسي. النطاقات أدناه ليست جدول مقاسات بيريس بعد.",
  "استكشف مجموعاتنا",
  "اهتمام استثنائي بالتفاصيل، من أول قصة للنمط حتى وضع علامتنا المميزة في النهاية.",
  "عباءات مفصّلة بدقة على قياساتك وذوقك الفريد، بدقة لا مثيل لها.",
]);

const literalCopyRu = new Set([
  "Элегантность, тщательно сшитая.",
  "Роскошные абаи и индивидуальный пошив из Дубая, дом Lamasat Jawhareya.",
  "Носимое искусство, скроенное в Дубае",
  "Изделия, которые любит бутик",
  "Политики дома",
  "Дом",
  "Способы носить",
  "На чём строится примерочная",
  "Переписка",
  "Заметки из дома",
  "Новые ткани, частные записи и иногда вечернее изделие. Список хранится на столе, пока не подключена почта.",
  "Заметки с примеров",
  "Подгиб лёг ровно там, где я просила, а ткань оставалась спокойной весь долгий вечер.",
  "Я отправила эскиз во вторник. Примерка в Abu Hail ощущалась так, будто рисунок научился двигаться.",
  "Дневная абая, в которой я могу быть в офисе и всё равно хотеть надеть её к ужину.",
  "Образец, пока не опубликованы проверенные отзывы",
  "Смотреть подборку",
  "Смотреть изделие",
  "Читать историю",
  "Искать в доме",
  "Искать изделия",
  "На заказ",
  "Спросить об изделии в WhatsApp",
  "Сумка",
  "Итог",
  "Артикул",
  "Временный кадр чёрной колонной абаи перед бордовой шторой",
  "Временный кадр вышивки у горловины чёрной абаи",
  "Временный кадр чёрной колонной абаи",
  "Ожидает утверждения владельца. Это не финальная политика.",
  "Ожидает мерки главного портного. Диапазоны ниже ещё не размерная сетка PERIS.",
  "Абаи, скроенные точно по вашим меркам и вкусу, с непревзойдённой точностью.",
  "Исключительное внимание к деталям — от первого кроя выкройки до финальной бирки.",
  "Добро пожаловать в PERIS, где наследие халиджийской абаи встречается с современной изысканностью. Откройте для себя эксклюзивные модели и премиальные ткани.",
  "PERIS родился в сердце Дубая под крылом Lamasat Jawhareya — место для современной женщины, ценящей изысканность. Мы не просто шьём абаи: создаём носимое искусство с точностью мастеров в каждом крое и стежке.",
]);

function asObject(value: unknown): Record<string, unknown> {
  let current: unknown = value;
  if (typeof current === "string") {
    try {
      current = JSON.parse(current);
    } catch {
      return {};
    }
  }
  if (current && typeof current === "object" && !Array.isArray(current)) {
    return current as Record<string, unknown>;
  }
  return {};
}

async function runStep(label: string, work: () => Promise<void>) {
  try {
    await work();
  } catch (error) {
    console.error(
      `Starter locales step failed (${label}). Continuing.`,
      error instanceof Error ? error.message : error,
    );
  }
}

async function main() {
  await runStep("policies", async () => {
    for (const [slug, locales] of Object.entries(starterPolicyLocales)) {
      const existing = await prisma.cmsPage.findUnique({ where: { slug } });
      if (!existing) continue;
      await prisma.cmsPage.update({
        where: { slug },
        data: {
          titleAr: existing.titleAr || locales.titleAr,
          bodyAr: existing.bodyAr || locales.bodyAr,
          titleRu: existing.titleRu || locales.titleRu,
          bodyRu: existing.bodyRu || locales.bodyRu,
        },
      });
      console.log(`Policy locales: ${slug}`);
    }
  });

  await runStep("announcement", async () => {
    const notice = await prisma.announcement.findUnique({
      where: { id: "boutique-hours" },
    });
    if (!notice) return;
    await prisma.announcement.update({
      where: { id: "boutique-hours" },
      data: {
        messageAr:
          notice.messageAr ||
          "البوتيك مفتوح يومياً من ١٠:٠٠ صباحاً إلى ١٠:٠٠ مساءً",
        messageRu:
          notice.messageRu || "Бутик открыт ежедневно с 10:00 до 22:00",
      },
    });
    console.log("Announcement locales: boutique-hours");
  });

  await runStep("copy", async () => {
    for (const [key, locales] of Object.entries(starterCopyLocales)) {
      const existing = await prisma.storeSetting.findUnique({ where: { key } });
      if (!existing) continue;
      const current = asObject(existing.value);
      const line =
        typeof current.line === "string" && current.line.trim()
          ? current.line
          : undefined;
      if (!line) continue;
      const existingAr =
        typeof current.lineAr === "string" ? current.lineAr.trim() : "";
      const existingRu =
        typeof current.lineRu === "string" ? current.lineRu.trim() : "";
      // Replace empty, English-duplicated, or known word-for-word starter lines with meaning-based copy.
      const lineAr =
        !existingAr || existingAr === line || literalCopyAr.has(existingAr)
          ? locales.lineAr
          : existingAr;
      const lineRu =
        !existingRu || existingRu === line || literalCopyRu.has(existingRu)
          ? locales.lineRu
          : existingRu;
      await prisma.storeSetting.update({
        where: { key },
        data: { value: { ...current, line, lineAr, lineRu } },
      });
      console.log(`Copy locales: ${key}`);
    }
  });

  await runStep("colors", async () => {
    for (const [name, locales] of Object.entries(starterColorLocales)) {
      const existing = await prisma.color.findUnique({ where: { name } });
      if (!existing) continue;
      if (existing.nameAr && existing.nameRu) continue;
      await prisma.color.update({
        where: { name },
        data: {
          nameAr: existing.nameAr || locales.nameAr,
          nameRu: existing.nameRu || locales.nameRu,
        },
      });
      console.log(`Color locales: ${name}`);
    }
  });

  await runStep("categories", async () => {
    for (const [slug, locales] of Object.entries(starterCategoryLocales)) {
      const existing = await prisma.category.findUnique({ where: { slug } });
      if (!existing) continue;
      await prisma.category.update({
        where: { slug },
        data: {
          nameAr: existing.nameAr || locales.nameAr,
          nameRu: existing.nameRu || locales.nameRu,
          descriptionAr: existing.descriptionAr || locales.descriptionAr,
          descriptionRu: existing.descriptionRu || locales.descriptionRu,
        },
      });
      console.log(`Category locales: ${slug}`);
    }
  });

  await runStep("products", async () => {
    for (const [slug, locales] of Object.entries(starterProductLocales)) {
      const existing = await prisma.product.findUnique({ where: { slug } });
      if (!existing) continue;
      await prisma.product.update({
        where: { slug },
        data: {
          nameAr: existing.nameAr || locales.nameAr,
          nameRu: existing.nameRu || locales.nameRu,
          descriptionAr: existing.descriptionAr || locales.descriptionAr,
          descriptionRu: existing.descriptionRu || locales.descriptionRu,
        },
      });
      console.log(`Product locales: ${slug}`);
    }
  });

  console.log("Starter locales applied.");
}

main()
  .catch((error) => {
    // Never fail API boot for a partial locale backfill.
    console.error("Starter locales finished with errors.", error);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
