import {
  AGENT_FIELD_KEYS,
  getRequiredAgentFieldKeys,
  getResolvedAgentFieldCount,
  isAgentDraftReady,
  isAgentTraitResolved,
  normalizeAgentDraft,
  type AgentFieldKey,
  type HairAssessmentAgentDraft,
} from "./agent-schema";
import {
  HAIR_LOSS_PATTERNS,
  HAIR_TYPES,
  HEAT_STYLING_FREQUENCIES,
  PRIMARY_CONCERNS,
  SCALP_SYMPTOMS,
  SCALP_TYPES,
  SPECIAL_CONSIDERATIONS,
} from "./types";

export type AgentQuickReply = {
  label: string;
  value: string;
  field: AgentFieldKey;
};

export type AgentQuestion = {
  field: "OVERVIEW" | AgentFieldKey;
  prompt: string;
  hint: string;
  quickReplies: AgentQuickReply[];
};

export const AGENT_FIELD_LABELS: Record<AgentFieldKey, string> = {
  scalpSymptoms: "علائم و ایمنی پوست سر",
  hairType: "فرم طبیعی مو",
  scalpType: "وضعیت پوست سر",
  primaryConcern: "دغدغه اصلی",
  secondaryConcerns: "دغدغه‌های دیگر",
  hairLossPattern: "الگوی ریزش یا شکستگی",
  isColorTreated: "رنگ یا دکلره",
  isBleached: "سابقه دکلره",
  heatStylingFrequency: "میزان استفاده از حرارت",
  specialConsiderations: "شرایط ویژه",
  fragrancePreference: "ترجیح رایحه",
  budgetMaximum: "حداکثر بودجه",
};

const questions: Record<AgentFieldKey, AgentQuestion> = {
  scalpSymptoms: {
    field: "scalpSymptoms",
    prompt:
      "برای بررسی ایمنی، الان روی پوست سرت خارش، پوسته، قرمزی یا سوزش، درد، زخم، خون‌ریزی یا ترشح داری؟ هرچند مورد هست بگو.",
    hint:
      "اگر هیچ‌کدام را نداری همان گزینه را بزن. زخم، ترشح، درد شدید یا بدترشدن سریع باعث توقف پیشنهاد محصول و توصیه به بررسی تخصصی می‌شود.",
    quickReplies: [
      { field: "scalpSymptoms", value: "NONE", label: "هیچ‌کدام" },
      { field: "scalpSymptoms", value: "ITCHING", label: "خارش" },
      { field: "scalpSymptoms", value: "FLAKING", label: "پوسته‌ریزی" },
      {
        field: "scalpSymptoms",
        value: "REDNESS_OR_BURNING",
        label: "قرمزی یا سوزش",
      },
      {
        field: "scalpSymptoms",
        value: "TENDERNESS_OR_PAIN",
        label: "درد یا حساسیت قابل‌توجه",
      },
      {
        field: "scalpSymptoms",
        value: "OPEN_SORE_OR_BLEEDING",
        label: "زخم یا خون‌ریزی",
      },
      {
        field: "scalpSymptoms",
        value: "PUS_OR_INFECTION",
        label: "ترشح یا احتمال عفونت",
      },
    ],
  },
  hairType: {
    field: "hairType",
    prompt:
      "وقتی موهایت بدون براشینگ، اتو و حالت‌دهنده خشک می‌شود، بیشتر صاف می‌ماند، موج S شکل دارد یا حلقه‌های مشخص تشکیل می‌دهد؟",
    hint:
      "حالت ناشی از کراتین یا صافی شیمیایی را کنار بگذار و فرم طبیعی ریشه یا موهای تازه‌رشدکرده را در نظر بگیر.",
    quickReplies: [
      { field: "hairType", value: "STRAIGHT", label: "صاف" },
      { field: "hairType", value: "WAVY", label: "موج‌دار" },
      { field: "hairType", value: "CURLY", label: "فر" },
    ],
  },
  scalpType: {
    field: "scalpType",
    prompt:
      "ریشه مو یک تا دو روز بعد از شست‌وشو چه حالتی دارد: کشیدگی و خشکی، متعادل یا چربی قابل‌مشاهده؟ وضعیت ساقه و نوک را جداگانه هم بگو.",
    hint:
      "مثلاً «ریشه فردای حمام چرب می‌شود ولی ساقه خشک است» پاسخ مهم و کاملاً قابل‌قبولی است.",
    quickReplies: [
      { field: "scalpType", value: "DRY", label: "ریشه خشک و کشیده" },
      { field: "scalpType", value: "NORMAL", label: "ریشه متعادل" },
      { field: "scalpType", value: "OILY", label: "ریشه زود چرب می‌شود" },
    ],
  },
  primaryConcern: {
    field: "primaryConcern",
    prompt:
      "اگر قرار باشد فعلاً فقط یک مشکل را در اولویت بگذاریم، مهم‌ترین مورد برایت وز، خشکی، شوره، ریزش از ریشه یا آسیب و شکستگی است؟",
    hint:
      "ریزش از ریشه را با شکستن ساقه اشتباه نکن؛ اگر مو کوتاه و شکسته می‌بینی، در توضیحت بگو.",
    quickReplies: [
      { field: "primaryConcern", value: "FRIZZ", label: "وز مو" },
      { field: "primaryConcern", value: "DRYNESS", label: "خشکی ساقه" },
      { field: "primaryConcern", value: "DANDRUFF", label: "شوره یا پوسته" },
      { field: "primaryConcern", value: "HAIR_LOSS", label: "ریزش از ریشه" },
      {
        field: "primaryConcern",
        value: "DAMAGE",
        label: "آسیب یا شکستگی ساقه",
      },
    ],
  },
  secondaryConcerns: {
    field: "secondaryConcerns",
    prompt:
      "غیر از اولویت اصلی، مشکل دیگری هم داری؟ می‌توانی چند مورد مثل خشکی ساقه، وز، شوره، ریزش یا آسیب را با هم بنویسی.",
    hint:
      "این موارد وزن کمتری از دغدغه اصلی دارند اما در رتبه‌بندی محصولات واقعاً استفاده می‌شوند.",
    quickReplies: [
      {
        field: "secondaryConcerns",
        value: "NONE",
        label: "دغدغه دیگری ندارم",
      },
      { field: "secondaryConcerns", value: "FRIZZ", label: "وز" },
      { field: "secondaryConcerns", value: "DRYNESS", label: "خشکی" },
      { field: "secondaryConcerns", value: "DANDRUFF", label: "شوره" },
      { field: "secondaryConcerns", value: "HAIR_LOSS", label: "ریزش" },
      { field: "secondaryConcerns", value: "DAMAGE", label: "آسیب" },
    ],
  },
  hairLossPattern: {
    field: "hairLossPattern",
    prompt:
      "درباره ریزش: بیشتر تدریجی و پراکنده است، ناگهانی شروع شده، تکه‌ای است، بعد از زایمان رخ داده یا در واقع ساقه مو می‌شکند؟",
    hint:
      "ریزش ناگهانی یا تکه‌ای مسئله آرایشی ساده محسوب نمی‌شود و پیشنهاد محصول را متوقف می‌کند.",
    quickReplies: [
      {
        field: "hairLossPattern",
        value: "GRADUAL_DIFFUSE",
        label: "تدریجی و پراکنده",
      },
      {
        field: "hairLossPattern",
        value: "SUDDEN_DIFFUSE",
        label: "ناگهانی",
      },
      { field: "hairLossPattern", value: "PATCHY", label: "تکه‌ای" },
      {
        field: "hairLossPattern",
        value: "BREAKAGE",
        label: "شکستگی ساقه است",
      },
      {
        field: "hairLossPattern",
        value: "POSTPARTUM",
        label: "بعد از زایمان",
      },
      { field: "hairLossPattern", value: "UNSURE", label: "مطمئن نیستم" },
    ],
  },
  isColorTreated: {
    field: "isColorTreated",
    prompt: "موهایت در حال حاضر رنگ، دکلره یا هایلایت شده است؟",
    hint: "این پاسخ برای حذف محصولات با ایمنی رنگ نامشخص استفاده می‌شود.",
    quickReplies: [
      { field: "isColorTreated", value: "true", label: "بله" },
      { field: "isColorTreated", value: "false", label: "خیر" },
    ],
  },
  isBleached: {
    field: "isBleached",
    prompt:
      "رنگ مو شامل دکلره، روشن‌کردن شدید یا هایلایت هم بوده است، یا فقط رنگ بدون دکلره است؟",
    hint:
      "دکلره احتمال نیاز به مراقبت ترمیمی را بیشتر می‌کند.",
    quickReplies: [
      { field: "isBleached", value: "true", label: "دکلره یا هایلایت شده" },
      { field: "isBleached", value: "false", label: "فقط رنگ، بدون دکلره" },
    ],
  },
  heatStylingFrequency: {
    field: "heatStylingFrequency",
    prompt:
      "معمولاً چند بار از سشوار داغ، اتو یا بابلیس استفاده می‌کنی؟",
    hint:
      "حرارت سه بار یا بیشتر در هفته به‌عنوان مواجهه آسیب‌زا در قواعد ترمیمی لحاظ می‌شود.",
    quickReplies: [
      {
        field: "heatStylingFrequency",
        value: "RARELY_OR_NEVER",
        label: "به‌ندرت یا هرگز",
      },
      {
        field: "heatStylingFrequency",
        value: "ONE_TO_TWO_WEEKLY",
        label: "هفته‌ای ۱ تا ۲ بار",
      },
      {
        field: "heatStylingFrequency",
        value: "THREE_PLUS_WEEKLY",
        label: "هفته‌ای ۳ بار یا بیشتر",
      },
    ],
  },
  specialConsiderations: {
    field: "specialConsiderations",
    prompt:
      "شرایط ویژه‌ای داری که باید قبل از پیشنهاد در نظر بگیریم؟ مثل واکنش شناخته‌شده به ترکیبات، بیماری تشخیص‌داده‌شده پوست سر، بارداری یا شیردهی، سن زیر ۱۲ سال، عمل یا کاشت اخیر، صافی یا فر شیمیایی، اکستنشن یا شنای مکرر.",
    hint:
      "اگر موردی هست با زبان خودت توضیح بده. اطلاعاتی که کاتالوگ برای بررسی ایمن آن کافی نباشد باعث توقف یا هشدار شفاف می‌شود.",
    quickReplies: [
      {
        field: "specialConsiderations",
        value: "NONE",
        label: "هیچ‌کدام",
      },
      {
        field: "specialConsiderations",
        value: "KNOWN_INGREDIENT_REACTION",
        label: "واکنش یا حساسیت شناخته‌شده",
      },
      {
        field: "specialConsiderations",
        value: "DIAGNOSED_SCALP_CONDITION",
        label: "بیماری تشخیص‌داده‌شده پوست سر",
      },
      {
        field: "specialConsiderations",
        value: "RECENT_SCALP_PROCEDURE",
        label: "کاشت یا اقدام درمانی اخیر",
      },
    ],
  },
  fragrancePreference: {
    field: "fragrancePreference",
    prompt: "آیا می‌خواهی محصولات با رایحه قوی از پیشنهادها حذف شوند؟",
    hint:
      "نداشتن رایحه قوی به معنی ضدحساسیت یا بدون آلرژن بودن نیست.",
    quickReplies: [
      {
        field: "fragrancePreference",
        value: "AVOID_STRONG_FRAGRANCE",
        label: "رایحه قوی حذف شود",
      },
      {
        field: "fragrancePreference",
        value: "NO_PREFERENCE",
        label: "رایحه مهم نیست",
      },
    ],
  },
  budgetMaximum: {
    field: "budgetMaximum",
    prompt: "حداکثر بودجه‌ات برای هر محصول چقدر است؟",
    hint:
      "مبلغ را به تومان و برای یک محصول بگو؛ اگر بودجه کل روتین مدنظر است، صریحاً ذکر کن.",
    quickReplies: [
      { field: "budgetMaximum", value: "300000", label: "تا ۳۰۰ هزار" },
      { field: "budgetMaximum", value: "500000", label: "تا ۵۰۰ هزار" },
      { field: "budgetMaximum", value: "1000000", label: "تا یک میلیون" },
    ],
  },
};

export const overviewQuestion: AgentQuestion = {
  field: "OVERVIEW",
  prompt:
    "خیلی راحت و به زبان خودت بگو الان موهات چطورن و چه چیزی بیشتر اذیتت می‌کنه؟ مثلاً خشکی، وز، چربی ریشه، ریزش، یا اینکه رنگ و حرارت چقدر استفاده می‌کنی.",
  hint:
    "اصلاً لازم نیست رسمی یا تخصصی توضیح بدهی؛ اگر هم دوست داری قدم‌به‌قدم جلو برویم، دکمه راهنمایی پایین را بزن.",
  quickReplies: [],
};

export function getNextAgentQuestion(
  draft: HairAssessmentAgentDraft,
  hasUserTurns: boolean,
): AgentQuestion | null {
  if (isAgentDraftReady(draft)) return null;
  if (!hasUserTurns && getResolvedAgentFieldCount(draft) === 0) {
    return overviewQuestion;
  }

  const missingField = getRequiredAgentFieldKeys(draft).find(
    (field) => !isAgentTraitResolved(draft[field], field),
  );

  return missingField ? questions[missingField] : null;
}

export function getAgentProgress(draft: HairAssessmentAgentDraft) {
  const required = getRequiredAgentFieldKeys(draft);
  const resolved = required.filter((field) =>
    isAgentTraitResolved(draft[field], field),
  ).length;
  return Math.round((resolved / required.length) * 100);
}

const HAIR_AND_ASSESSMENT_KEYWORDS = [
  "مو",
  "موم",
  "موها",
  "پوست",
  "سر",
  "ریشه",
  "ساقه",
  "نوک",
  "خشک",
  "چرب",
  "متعادل",
  "معمولی",
  "وز",
  "فر",
  "صاف",
  "موج",
  "شوره",
  "پوسته",
  "ریزش",
  "آسیب",
  "شکن",
  "خرد",
  "رنگ",
  "دکلره",
  "هایلایت",
  "کراتین",
  "اتو",
  "سشوار",
  "حرارت",
  "خارش",
  "سوزش",
  "قرمزی",
  "درد",
  "زخم",
  "خون",
  "عفونت",
  "ترشح",
  "حساسیت",
  "آلرژی",
  "بیماری",
  "باردار",
  "شیرده",
  "بچه",
  "کودک",
  "کاشت",
  "اکستنشن",
  "شنا",
  "استخر",
  "رایحه",
  "بو",
  "عطر",
  "بودجه",
  "تومن",
  "تومان",
  "هزار",
  "میلیون",
  "شامپو",
  "نرم",
  "ماسک",
  "سرم",
  "روغن",
  "روتین",
  "محصول",
  "بله",
  "آره",
  "اره",
  "نه",
  "خیر",
  "هیچ",
  "ندارم",
  "دارم",
  "نمیدونم",
  "نمی‌دانم",
  "مطمئن",
];

function normalizeSmallTalkInput(text: string) {
  return text
    .trim()
    .toLowerCase()
    .replaceAll("ي", "ی")
    .replaceAll("ك", "ک")
    .replace(/[\u200c\s،,.!؟?؛:ـ~]+/g, " ")
    .trim();
}

export function tryBuildSmallTalkReply(
  userMessage: string,
  draft: HairAssessmentAgentDraft,
  hasAssessmentTurns: boolean,
): string | null {
  const trimmed = userMessage.trim();
  if (!trimmed || trimmed.length > 80) return null;
  if (/[0-9۰-۹٠-٩]/.test(trimmed)) return null;

  const normalized = normalizeSmallTalkInput(trimmed);
  if (!normalized) return null;

  if (
    HAIR_AND_ASSESSMENT_KEYWORDS.some((keyword) =>
      normalized.includes(keyword),
    )
  ) {
    return null;
  }

  const hasGreeting =
    /^(سلام|درود|سلامتی|وقت بخیر|صبح بخیر|عصر بخیر|شب بخیر|های|سلااام|سلام علیکم)(\s|$)/.test(
      normalized,
    );
  const hasHowAreYou =
    /(خوبی|خوبید|خوبین|چطوری|چطورید|چطورین|حالت چطوره|حالتون چطوره|احوالت|احوالتون|چه خبر|چخبر|سلامتی|اوضاع چطوره)/.test(
      normalized,
    );
  const hasThanks =
    /^(مرسی|ممنون|ممنونم|متشکرم|سپاس|سپاسگزارم|دستت درد نکنه|دستتون درد نکنه|لطف کردی|عالیه|عالی بود)(\s|$)/.test(
      normalized,
    );
  const hasIdentityQuestion =
    /(کی هستی|شما کی هستید|اسمت چیه|چیکار میکنی|چه کار میکنی|رباتی|هوش مصنوعی هستی|کمک میکنی)/.test(
      normalized,
    );
  const hasBye =
    /^(خداحافظ|خدانگهدار|بای|فعلا|ممنون فعلا)(\s|$)/.test(normalized);

  if (
    !hasGreeting &&
    !hasHowAreYou &&
    !hasThanks &&
    !hasIdentityQuestion &&
    !hasBye
  ) {
    return null;
  }

  const nextQuestion = getNextAgentQuestion(draft, hasAssessmentTurns);
  const gentleBridge =
    hasAssessmentTurns && nextQuestion && nextQuestion.field !== "OVERVIEW"
      ? ` هر وقت آماده بودی، همین‌جا ادامه می‌دهیم: ${nextQuestion.prompt}`
      : " هر وقت حوصله داشتی و آماده بودی، خیلی راحت و خودمونی بگو حال موهات چطوره یا چه چیزی برات مهم‌تره.";

  if (hasBye) {
    return "خداحافظ! مراقب خودت و موهات باش 🌸 هر زمان خواستی برگردی، گفت‌وگوت همین‌جا آماده است.";
  }

  if (hasIdentityQuestion) {
    return `من دستیار هوشمند روتینوب هستم؛ کنارتم تا بدون اصطلاحات پیچیده و خیلی راحت وضعیت مو و پوست سرت را بشناسیم.${gentleBridge}`;
  }

  if (hasGreeting && hasHowAreYou) {
    return `سلام! ممنونم، حالم عالیه 😊 امیدوارم خودت هم سرحال و خوب باشی.${gentleBridge}`;
  }

  if (hasGreeting) {
    return `سلام! خیلی خوش اومدی 🌸 حالت چطوره؟${gentleBridge}`;
  }

  if (hasHowAreYou) {
    return `ممنونم که پرسیدی، من خوبم 😊 تو چطوری؟${gentleBridge}`;
  }

  if (hasThanks) {
    return `خواهش می‌کنم، خیلی خوشحالم که کمکت می‌کنم 🌷${gentleBridge}`;
  }

  return null;
}

export function buildAgentAssistantMessage(
  current: HairAssessmentAgentDraft,
  previous: HairAssessmentAgentDraft | null,
  hasUserTurns: boolean,
) {
  if (isAgentDraftReady(current)) {
    return current.medicalSafety.requiresProfessionalReview
      ? "ممنون که این موارد را با من در میان گذاشتی. یک نشانه نیازمند بررسی تخصصی ثبت شده؛ جمع‌بندی زیر را ببین و تأیید کن تا راهنمای ایمنی مناسب برایت نمایش داده شود."
      : "خیلی هم عالی! همه‌چیزهایی که لازم بود را کنار هم جمع کردم. جمع‌بندی زیر را یک نگاه بینداز؛ اگر موردی نیاز به تغییر دارد اصلاحش کن و بعد تأیید را بزن.";
  }

  const question = getNextAgentQuestion(current, hasUserTurns);
  if (!question) {
    return "برای ادامه، اطلاعات ثبت‌شده را بررسی کن.";
  }

  if (!previous) return question.prompt;

  const newlyResolved = AGENT_FIELD_KEYS.filter(
    (field) =>
      !isAgentTraitResolved(previous[field], field) &&
      isAgentTraitResolved(current[field], field),
  ).map((field) => AGENT_FIELD_LABELS[field]);

  if (newlyResolved.length === 0) {
    if (!hasUserTurns || getResolvedAgentFieldCount(current) === 0) {
      return `حتماً، هرطور راحت‌تری بگو 😊 ${question.prompt}`;
    }
    return `ممنون که گفتی! برای اینکه دقیق‌تر کمکت کنم، ${question.prompt}`;
  }

  if (newlyResolved.length === 1) {
    return `عالی، ثبتش کردم 👌 ${question.prompt}`;
  }

  return `خیلی خوب بود، موارد ${newlyResolved.join(" و ")} را یادداشت کردم. ${question.prompt}`;
}

export function applyDirectAgentAnswer(
  draft: HairAssessmentAgentDraft,
  field: AgentFieldKey,
  rawValue: string,
  evidence: string,
): HairAssessmentAgentDraft | null {
  const trait = {
    confidence: 1,
    source: "EXPLICIT" as const,
    evidence: evidence.trim().slice(0, 300),
  };
  let updated: HairAssessmentAgentDraft;

  switch (field) {
    case "hairType":
      if (!HAIR_TYPES.includes(rawValue as (typeof HAIR_TYPES)[number])) {
        return null;
      }
      updated = {
        ...draft,
        hairType: {
          ...trait,
          value: rawValue as HairAssessmentAgentDraft["hairType"]["value"],
        },
      };
      break;
    case "scalpType":
      if (!SCALP_TYPES.includes(rawValue as (typeof SCALP_TYPES)[number])) {
        return null;
      }
      updated = {
        ...draft,
        scalpType: {
          ...trait,
          value: rawValue as HairAssessmentAgentDraft["scalpType"]["value"],
        },
      };
      break;
    case "primaryConcern":
      if (
        !PRIMARY_CONCERNS.includes(
          rawValue as (typeof PRIMARY_CONCERNS)[number],
        )
      ) {
        return null;
      }
      updated = {
        ...draft,
        primaryConcern: {
          ...trait,
          value:
            rawValue as HairAssessmentAgentDraft["primaryConcern"]["value"],
        },
      };
      break;
    case "secondaryConcerns":
      if (
        rawValue !== "NONE" &&
        !PRIMARY_CONCERNS.includes(
          rawValue as (typeof PRIMARY_CONCERNS)[number],
        )
      ) {
        return null;
      }
      updated = {
        ...draft,
        secondaryConcerns: {
          ...trait,
          value:
            rawValue === "NONE"
              ? []
              : [
                  rawValue as NonNullable<
                    HairAssessmentAgentDraft["secondaryConcerns"]["value"]
                  >[number],
                ],
        },
      };
      break;
    case "isColorTreated":
    case "isBleached":
      if (!["true", "false"].includes(rawValue)) return null;
      updated = {
        ...draft,
        [field]: {
          ...trait,
          value: rawValue === "true",
        },
      };
      break;
    case "heatStylingFrequency":
      if (
        !HEAT_STYLING_FREQUENCIES.includes(
          rawValue as (typeof HEAT_STYLING_FREQUENCIES)[number],
        )
      ) {
        return null;
      }
      updated = {
        ...draft,
        heatStylingFrequency: {
          ...trait,
          value:
            rawValue as HairAssessmentAgentDraft["heatStylingFrequency"]["value"],
        },
      };
      break;
    case "scalpSymptoms":
      if (
        rawValue !== "NONE" &&
        !SCALP_SYMPTOMS.includes(
          rawValue as (typeof SCALP_SYMPTOMS)[number],
        )
      ) {
        return null;
      }
      updated = {
        ...draft,
        scalpSymptoms: {
          ...trait,
          value:
            rawValue === "NONE"
              ? []
              : [
                  rawValue as NonNullable<
                    HairAssessmentAgentDraft["scalpSymptoms"]["value"]
                  >[number],
                ],
        },
      };
      break;
    case "hairLossPattern":
      if (
        !HAIR_LOSS_PATTERNS.includes(
          rawValue as (typeof HAIR_LOSS_PATTERNS)[number],
        )
      ) {
        return null;
      }
      updated = {
        ...draft,
        hairLossPattern: {
          ...trait,
          value:
            rawValue as HairAssessmentAgentDraft["hairLossPattern"]["value"],
        },
      };
      break;
    case "specialConsiderations":
      if (
        rawValue !== "NONE" &&
        !SPECIAL_CONSIDERATIONS.includes(
          rawValue as (typeof SPECIAL_CONSIDERATIONS)[number],
        )
      ) {
        return null;
      }
      updated = {
        ...draft,
        specialConsiderations: {
          ...trait,
          value:
            rawValue === "NONE"
              ? []
              : [
                  rawValue as NonNullable<
                    HairAssessmentAgentDraft["specialConsiderations"]["value"]
                  >[number],
                ],
        },
      };
      break;
    case "fragrancePreference":
      if (
        !["NO_PREFERENCE", "AVOID_STRONG_FRAGRANCE"].includes(rawValue)
      ) {
        return null;
      }
      updated = {
        ...draft,
        fragrancePreference: {
          ...trait,
          value:
            rawValue as HairAssessmentAgentDraft["fragrancePreference"]["value"],
        },
      };
      break;
    case "budgetMaximum": {
      const value = Number(rawValue);
      if (!Number.isFinite(value) || value <= 0 || value > 1_000_000_000) {
        return null;
      }
      updated = {
        ...draft,
        budgetMaximum: {
          ...trait,
          value: Math.round(value),
        },
      };
      break;
    }
  }

  return normalizeAgentDraft(updated);
}
