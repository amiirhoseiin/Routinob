"use client";

import Link from "next/link";
import {
  useActionState,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  ArrowLeftIcon,
  CheckIcon,
  ShieldCheckIcon,
  SparklesIcon,
  UserIcon,
} from "@/components/icons";
import type { AgentQuickReply } from "@/features/hair-assessment/agent-question-policy";
import type { AgentFieldKey } from "@/features/hair-assessment/agent-schema";
import type { HairAssessmentAgentSessionView } from "@/features/hair-assessment/agent-service";
import type { AssessmentCareProfile } from "./assessment-form";
import {
  confirmHairAssessmentAgentAction,
  resumeHairAssessmentAgentAction,
  sendHairAssessmentAgentMessageAction,
  startHairAssessmentAgentAction,
  type AgentCompletionActionState,
} from "./agent-actions";

const STORAGE_KEY = "routinob.hair-assessment-agent.v2";

const fieldLabels: Record<AgentFieldKey, string> = {
  scalpSymptoms: "علائم پوست سر",
  hairType: "فرم طبیعی مو",
  scalpType: "نوع پوست سر",
  primaryConcern: "دغدغه اصلی",
  secondaryConcerns: "دغدغه‌های دیگر",
  hairLossPattern: "الگوی ریزش یا شکستگی",
  isColorTreated: "وضعیت رنگ مو",
  isBleached: "وضعیت دکلره یا هایلایت",
  heatStylingFrequency: "میزان استفاده از حرارت",
  specialConsiderations: "شرایط ویژه",
  fragrancePreference: "ترجیح رایحه",
  budgetMaximum: "حداکثر بودجه هر محصول",
};

const concernOptions = [
  { value: "FRIZZ", label: "وز مو" },
  { value: "DRYNESS", label: "خشکی ساقه" },
  { value: "DANDRUFF", label: "شوره یا پوسته‌ریزی" },
  { value: "HAIR_LOSS", label: "ریزش مو از ریشه" },
  { value: "DAMAGE", label: "آسیب یا شکستگی ساقه" },
] as const;

const fieldOptions = {
  hairType: [
    { value: "STRAIGHT", label: "صاف" },
    { value: "WAVY", label: "موج‌دار" },
    { value: "CURLY", label: "فر" },
  ],
  scalpType: [
    { value: "DRY", label: "خشک" },
    { value: "NORMAL", label: "معمولی" },
    { value: "OILY", label: "چرب" },
  ],
  primaryConcern: concernOptions,
  secondaryConcerns: concernOptions,
  scalpSymptoms: [
    { value: "ITCHING", label: "خارش" },
    { value: "FLAKING", label: "پوسته‌ریزی" },
    { value: "REDNESS_OR_BURNING", label: "قرمزی یا سوزش" },
    { value: "TENDERNESS_OR_PAIN", label: "حساسیت یا درد" },
    {
      value: "OPEN_SORE_OR_BLEEDING",
      label: "زخم باز یا خون‌ریزی",
    },
    { value: "PUS_OR_INFECTION", label: "ترشح یا احتمال عفونت" },
  ],
  isColorTreated: [
    { value: "true", label: "بله، رنگ یا هایلایت شده" },
    { value: "false", label: "خیر، موی طبیعی" },
  ],
  isBleached: [
    { value: "true", label: "بله، دکلره یا روشن شده" },
    { value: "false", label: "خیر، فقط رنگ بدون دکلره" },
  ],
  heatStylingFrequency: [
    { value: "RARELY_OR_NEVER", label: "به‌ندرت یا هرگز" },
    { value: "ONE_TO_TWO_WEEKLY", label: "هفته‌ای ۱ تا ۲ بار" },
    {
      value: "THREE_PLUS_WEEKLY",
      label: "هفته‌ای ۳ بار یا بیشتر",
    },
  ],
  hairLossPattern: [
    { value: "GRADUAL_DIFFUSE", label: "تدریجی و پراکنده" },
    { value: "SUDDEN_DIFFUSE", label: "ناگهانی و پراکنده" },
    { value: "PATCHY", label: "تکه‌ای یا سکه‌ای" },
    { value: "BREAKAGE", label: "درواقع شکستگی ساقه است" },
    { value: "POSTPARTUM", label: "بعد از زایمان" },
    { value: "UNSURE", label: "مطمئن نیستم" },
  ],
  specialConsiderations: [
    {
      value: "KNOWN_INGREDIENT_REACTION",
      label: "واکنش شناخته‌شده به یک ترکیب یا محصول",
    },
    {
      value: "DIAGNOSED_SCALP_CONDITION",
      label: "بیماری تشخیص‌داده‌شده پوست سر",
    },
    {
      value: "PREGNANT_OR_BREASTFEEDING",
      label: "بارداری یا شیردهی",
    },
    { value: "UNDER_12", label: "سن کمتر از ۱۲ سال" },
    {
      value: "RECENT_SCALP_PROCEDURE",
      label: "کاشت، عمل یا اقدام درمانی اخیر پوست سر",
    },
    {
      value: "CHEMICAL_STRAIGHTENING_OR_PERM",
      label: "صافی، کراتین یا فر شیمیایی",
    },
    {
      value: "EXTENSIONS_OR_PROTECTIVE_STYLE",
      label: "اکستنشن، بافت یا مدل محافظتی",
    },
    { value: "FREQUENT_SWIMMING", label: "شنای مکرر" },
  ],
  fragrancePreference: [
    { value: "NO_PREFERENCE", label: "ترجیح خاصی ندارم" },
    {
      value: "AVOID_STRONG_FRAGRANCE",
      label: "محصولات با رایحه قوی حذف شوند",
    },
  ],
} as const;

const safetySignalOptions = [
  {
    value: "SUDDEN_OR_SEVERE_HAIR_LOSS",
    label: "ریزش ناگهانی یا شدید",
  },
  { value: "PATCHY_HAIR_LOSS", label: "ریزش تکه‌ای یا سکه‌ای" },
  {
    value: "OPEN_SORE_OR_BLEEDING",
    label: "زخم باز یا خون‌ریزی پوست سر",
  },
  {
    value: "PUS_OR_INFECTION",
    label: "ترشح یا نشانه احتمالی عفونت",
  },
  {
    value: "INTENSE_PAIN_OR_BURNING",
    label: "درد یا سوزش شدید",
  },
  { value: "RAPIDLY_WORSENING", label: "بدترشدن سریع علائم" },
  {
    value: "SERIOUS_PRODUCT_REACTION",
    label: "واکنش شدید پس از مصرف محصول",
  },
  {
    value: "DIAGNOSED_SCALP_CONDITION",
    label: "بیماری تشخیص‌داده‌شده پوست سر",
  },
  {
    value: "RECENT_SCALP_PROCEDURE",
    label: "کاشت، عمل یا اقدام درمانی اخیر",
  },
  { value: "OTHER_WARNING_SIGN", label: "نشانه هشداردهنده دیگر" },
] as const;

type StoredSession = {
  sessionId: string;
  accessToken: string;
};

const STORAGE_CHANGE_EVENT = "routinob-agent-storage-change";

function subscribeStoredSession(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(STORAGE_CHANGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(STORAGE_CHANGE_EVENT, onStoreChange);
  };
}

function getStoredSessionSnapshot(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function parseStoredSession(raw: string | null): StoredSession | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<StoredSession>;
    if (
      typeof parsed.sessionId === "string" &&
      parsed.sessionId.trim() &&
      typeof parsed.accessToken === "string"
    ) {
      return {
        sessionId: parsed.sessionId,
        accessToken: parsed.accessToken,
      };
    }
  } catch {
    // Ignore malformed JSON.
  }
  return null;
}

const initialCompletionState: AgentCompletionActionState = { message: "" };
const RESTORE_TIMEOUT_MS = 10_000;
const START_TIMEOUT_MS = 15_000;
const MESSAGE_TIMEOUT_MS = 30_000;

function withTimeout<T>(promise: Promise<T>, timeoutMs: number) {
  return new Promise<T>((resolve, reject) => {
    const timeout = window.setTimeout(
      () => reject(new Error("CLIENT_ACTION_TIMEOUT")),
      timeoutMs,
    );

    promise.then(
      (value) => {
        window.clearTimeout(timeout);
        resolve(value);
      },
      (error: unknown) => {
        window.clearTimeout(timeout);
        reject(error);
      },
    );
  });
}

export function AssessmentAgent({
  profiles = [],
  defaultProfileId,
}: {
  profiles?: AssessmentCareProfile[];
  defaultProfileId?: string;
}) {
  const [session, setSession] =
    useState<HairAssessmentAgentSessionView | null>(null);
  const [accessToken, setAccessToken] = useState("");
  const [selectedProfileId, setSelectedProfileId] = useState(
    defaultProfileId ??
      profiles.find((profile) => profile.type === "SELF")?.id ??
      profiles[0]?.id ??
      "",
  );
  const [newProfileName, setNewProfileName] = useState("");
  const [relationshipLabel, setRelationshipLabel] = useState("");
  const [message, setMessage] = useState("");
  const [pendingUserMessage, setPendingUserMessage] = useState("");
  const [pending, setPending] = useState(false);
  const storedSessionRaw = useSyncExternalStore(
    subscribeStoredSession,
    getStoredSessionSnapshot,
    () => null,
  );
  const resumableSession = parseStoredSession(storedSessionRaw);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [session?.messages.length, pendingUserMessage]);

  function clearPersistedSession() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
    } catch {
      // A private browsing policy can disable storage.
    }
  }

  function persistSession(
    nextSession: HairAssessmentAgentSessionView,
    token: string,
  ) {
    const stored = {
      sessionId: nextSession.sessionId,
      accessToken: token,
    } satisfies StoredSession;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
      window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
    } catch {
      // A private browsing policy can disable storage; the live session still works.
    }
  }

  async function resumePreviousConversation() {
    if (!resumableSession || pending) return;
    setPending(true);
    setError("");
    try {
      const result = await withTimeout(
        resumeHairAssessmentAgentAction(resumableSession),
        RESTORE_TIMEOUT_MS,
      );
      if (result.ok && result.data.status !== "COMPLETED") {
        setSession(result.data);
        setAccessToken(resumableSession.accessToken);
      } else {
        clearPersistedSession();
        setError(
          "گفت‌وگوی قبلی به پایان رسیده یا در دسترس نیست؛ یک گفت‌وگوی جدید شروع کنید.",
        );
      }
    } catch {
      clearPersistedSession();
      setError(
        "گفت‌وگوی قبلی بازیابی نشد؛ می‌توانید یک گفت‌وگوی جدید شروع کنید.",
      );
    } finally {
      setPending(false);
    }
  }

  async function startConversation() {
    if (pending) return;
    setPending(true);
    setError("");
    setMessage("");
    setPendingUserMessage("");
    clearPersistedSession();
    try {
      const result = await withTimeout(
        startHairAssessmentAgentAction({
          careProfileId: selectedProfileId,
          newProfileName,
          relationshipLabel,
        }),
        START_TIMEOUT_MS,
      );

      if (!result.ok) {
        setError(result.message);
        return;
      }

      setSession(result.data.session);
      setAccessToken(result.data.accessToken);
      persistSession(result.data.session, result.data.accessToken);
    } catch {
      setError(
        "شروع گفت‌وگو بیش از حد طول کشید. اتصال را بررسی و دوباره تلاش کنید.",
      );
    } finally {
      setPending(false);
    }
  }

  async function sendMessage(
    userMessage: string,
    options: {
      intent?: "GUIDED_START";
      directAnswer?: { field: AgentFieldKey; value: string };
    } = {},
  ) {
    if (!session || !userMessage.trim() || pending) return;

    setPending(true);
    setError("");
    setPendingUserMessage(userMessage.trim());
    setMessage("");

    try {
      const result = await withTimeout(
        sendHairAssessmentAgentMessageAction({
          sessionId: session.sessionId,
          accessToken,
          idempotencyKey: crypto.randomUUID(),
          userMessage: userMessage.trim(),
          ...options,
        }),
        MESSAGE_TIMEOUT_MS,
      );

      if (!result.ok) {
        setError(result.message);
        setMessage(userMessage);
        return;
      }

      setSession(result.data);
      persistSession(result.data, accessToken);
    } catch {
      setError(
        "پاسخ دستیار بیش از حد طول کشید یا اتصال قطع شد. متن شما حفظ شده؛ دوباره تلاش کنید.",
      );
      setMessage(userMessage);
    } finally {
      setPending(false);
      setPendingUserMessage("");
    }
  }

  function submitMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(message);
  }

  function chooseQuickReply(reply: AgentQuickReply) {
    void sendMessage(reply.label, {
      directAnswer: {
        field: reply.field,
        value: reply.value,
      },
    });
  }

  if (!session) {
    return (
      <AgentStart
        profiles={profiles}
        selectedProfileId={selectedProfileId}
        setSelectedProfileId={setSelectedProfileId}
        newProfileName={newProfileName}
        setNewProfileName={setNewProfileName}
        relationshipLabel={relationshipLabel}
        setRelationshipLabel={setRelationshipLabel}
        pending={pending}
        error={error}
        hasResumableSession={Boolean(resumableSession)}
        onStart={startConversation}
        onResume={resumePreviousConversation}
      />
    );
  }

  return (
    <div className="flex min-h-[38rem] flex-col">
      <div className="border-b border-[var(--border)] bg-[var(--brand-50)] px-5 py-4 sm:px-7">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-2xl bg-[var(--brand-700)] text-white shadow-[var(--shadow-brand)]">
              <SparklesIcon className="size-5" />
            </span>
            <div>
              <h2 className="text-sm font-black text-[var(--ink)]">
                دستیار شناخت مو
              </h2>
              <p className="mt-0.5 text-[0.6rem] text-[var(--muted)]">
                گفت‌وگوی صمیمی و شناخت نیازهای مو، با تأیید نهایی شما
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pending}
              onClick={() => void startConversation()}
              className="rounded-full border border-[var(--brand-200)] bg-white px-3 py-1.5 text-[0.58rem] font-black text-[var(--brand-800)] transition hover:border-[var(--brand-500)] hover:bg-[var(--brand-100)] disabled:opacity-50"
            >
              گفت‌وگوی جدید
            </button>
            <span className="rounded-full bg-white px-3 py-1.5 text-[0.58rem] font-black text-[var(--brand-700)] shadow-sm">
              {session.progress.toLocaleString("fa-IR")}٪ کامل
            </span>
          </div>
        </div>
        <div
          role="progressbar"
          aria-label="پیشرفت شناخت ویژگی‌های مو"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={session.progress}
          className="mt-4 h-1.5 overflow-hidden rounded-full bg-white"
        >
          <div
            className="h-full rounded-full bg-[var(--brand-700)] transition-[width] duration-500"
            style={{ width: `${session.progress}%` }}
          />
        </div>
      </div>

      {session.safetyNotice && (
        <div
          role="alert"
          className="mx-5 mt-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-6 text-amber-900 sm:mx-7"
        >
          <ShieldCheckIcon className="mt-0.5 size-5 shrink-0" />
          <p>{session.safetyNotice}</p>
        </div>
      )}

      <div
        aria-live="polite"
        className="flex-1 space-y-4 overflow-y-auto px-5 py-6 sm:max-h-[38rem] sm:px-7"
      >
        {session.messages.map((item) => (
          <ChatBubble key={item.id} message={item} />
        ))}

        {pendingUserMessage && (
          <>
            <ChatBubble
              message={{
                id: "pending-user",
                role: "USER",
                content: pendingUserMessage,
              }}
            />
            <div className="flex items-center gap-2 text-[0.65rem] font-bold text-[var(--muted)]">
              <span className="flex gap-1 rounded-full bg-[var(--surface-soft)] px-3 py-2">
                <i className="size-1.5 animate-bounce rounded-full bg-[var(--brand-400)] [animation-delay:-0.2s]" />
                <i className="size-1.5 animate-bounce rounded-full bg-[var(--brand-500)] [animation-delay:-0.1s]" />
                <i className="size-1.5 animate-bounce rounded-full bg-[var(--brand-600)]" />
              </span>
              در حال نوشتن پاسخ…
            </div>
          </>
        )}
        <div ref={bottomRef} />
      </div>

      {error && (
        <div
          role="alert"
          className="mx-5 mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold leading-6 text-red-800 sm:mx-7"
        >
          {error}
          <Link
            href="/hair-assessment?mode=form"
            className="mr-2 underline underline-offset-4"
          >
            استفاده از پرسشنامه دقیق
          </Link>
        </div>
      )}

      {session.status === "READY" ? (
        <AgentConfirmation
          key={session.sessionId}
          session={session}
          accessToken={accessToken}
        />
      ) : (
        <div className="border-t border-[var(--border)] bg-white px-5 py-4 sm:px-7">
          {session.question?.field === "OVERVIEW" && (
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                void sendMessage("قدم‌به‌قدم راهنمایی‌ام کن", {
                  intent: "GUIDED_START",
                })
              }
              className="mb-3 rounded-full border border-[var(--brand-200)] bg-[var(--brand-50)] px-4 py-2 text-[0.68rem] font-black text-[var(--brand-800)] transition hover:border-[var(--brand-500)] disabled:opacity-50"
            >
              چیزی نمی‌دانم؛ قدم‌به‌قدم راهنمایی‌ام کن
            </button>
          )}

          {session.question && session.question.quickReplies.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {session.question.quickReplies.map((reply) => (
                <button
                  key={`${reply.field}-${reply.value}`}
                  type="button"
                  disabled={pending}
                  onClick={() => chooseQuickReply(reply)}
                  className="rounded-full border border-[var(--border)] bg-white px-3 py-2 text-[0.65rem] font-bold text-[var(--ink)] transition hover:border-[var(--brand-500)] hover:bg-[var(--brand-50)] disabled:opacity-50"
                >
                  {reply.label}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={submitMessage} className="flex items-end gap-2">
            <label htmlFor="agent-message" className="sr-only">
              پاسخ یا توضیح درباره مو
            </label>
            <textarea
              required
              id="agent-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              rows={2}
              maxLength={2000}
              placeholder="پیامت را راحت بنویس… (مثلاً سلام یا توضیح درباره موهات)"
              className="min-h-14 flex-1 resize-none rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)] px-4 py-3 text-sm leading-6 outline-none transition focus:border-[var(--brand-700)] focus:bg-white focus:ring-4 focus:ring-[var(--brand-100)]"
            />
            <button
              type="submit"
              disabled={pending || !message.trim()}
              aria-label="ارسال پاسخ"
              className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[var(--brand-700)] text-white shadow-[var(--shadow-brand)] transition hover:bg-[var(--brand-800)] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ArrowLeftIcon className="size-5" />
            </button>
          </form>
          {session.question?.hint && (
            <p className="mt-2 text-[0.58rem] leading-5 text-[var(--muted)]">
              {session.question.hint}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function AgentStart({
  profiles,
  selectedProfileId,
  setSelectedProfileId,
  newProfileName,
  setNewProfileName,
  relationshipLabel,
  setRelationshipLabel,
  pending,
  error,
  hasResumableSession,
  onStart,
  onResume,
}: {
  profiles: AssessmentCareProfile[];
  selectedProfileId: string;
  setSelectedProfileId: (value: string) => void;
  newProfileName: string;
  setNewProfileName: (value: string) => void;
  relationshipLabel: string;
  setRelationshipLabel: (value: string) => void;
  pending: boolean;
  error: string;
  hasResumableSession: boolean;
  onStart: () => void;
  onResume: () => void;
}) {
  return (
    <div className="p-5 sm:p-8">
      <div className="rounded-[1.5rem] bg-[linear-gradient(135deg,var(--brand-50),white)] p-5 sm:p-7">
        <div className="flex items-start gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[var(--brand-700)] text-white shadow-[var(--shadow-brand)]">
            <SparklesIcon className="size-6" />
          </span>
          <div>
            <p className="text-xs font-black text-[var(--brand-700)]">
              ارزیابی مکالمه‌ای
            </p>
            <h2 className="text-balance mt-2 text-xl font-extrabold leading-8 text-[var(--ink)] sm:text-2xl">
              لازم نیست نوع مو یا پوست سرت را از قبل بدانی
            </h2>
            <p className="mt-3 text-xs leading-7 text-[var(--muted)]">
              با زبان خودت توضیح بده. دستیار فقط ویژگی‌ها را استخراج می‌کند،
              برای موارد نامطمئن سؤال تکمیلی می‌پرسد و نتیجه را قبل از پیشنهاد
              محصول به تأیید تو می‌رساند.
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-[var(--brand-100)] bg-white p-4">
          <p className="text-[0.62rem] font-black text-[var(--brand-700)]">
            مثلاً می‌توانی بگویی
          </p>
          <p className="mt-2 text-sm leading-7 text-[var(--ink)]">
            «ریشه موهام فردای حمام چرب می‌شود، ولی ساقه‌ها خشک و وز هستند.
            موهام کمی موج دارد، رنگ نشده و هفته‌ای دو بار اتو می‌کشم. خارش یا
            حساسیت شناخته‌شده هم ندارم.»
          </p>
        </div>
      </div>

      {profiles.length > 0 && (
        <fieldset className="mt-6">
          <legend className="text-sm font-black text-[var(--ink)]">
            این ارزیابی برای چه کسی است؟
          </legend>
          <p className="mt-1 text-[0.62rem] text-[var(--muted)]">
            اگر اطلاعات قبلی وجود داشته باشد، همان‌ها دوباره استفاده می‌شوند.
          </p>

          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {profiles.map((profile) => (
              <label
                key={profile.id}
                className="flex cursor-pointer items-center gap-3 rounded-2xl border border-[var(--border)] p-3 transition has-[:checked]:border-[var(--brand-700)] has-[:checked]:bg-[var(--brand-50)]"
              >
                <input
                  type="radio"
                  name="agentCareProfile"
                  value={profile.id}
                  checked={selectedProfileId === profile.id}
                  onChange={() => setSelectedProfileId(profile.id)}
                  className="size-4 accent-[var(--brand-700)]"
                />
                <UserIcon className="size-5 shrink-0 text-[var(--brand-600)]" />
                <span className="min-w-0">
                  <span className="block truncate text-xs font-black">
                    {profile.type === "SELF"
                      ? `برای خودم · ${profile.name}`
                      : `برای ${profile.name}`}
                  </span>
                  <span className="mt-0.5 block text-[0.55rem] text-[var(--muted)]">
                    {profile.hasHairProfile
                      ? "اطلاعات ارزیابی قبلی موجود است"
                      : profile.relationshipLabel || "پروفایل مراقبتی"}
                  </span>
                </span>
              </label>
            ))}

            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-[var(--brand-300)] p-3 transition has-[:checked]:border-solid has-[:checked]:border-[var(--brand-700)] has-[:checked]:bg-[var(--brand-50)]">
              <input
                type="radio"
                name="agentCareProfile"
                value="new"
                checked={selectedProfileId === "new"}
                onChange={() => setSelectedProfileId("new")}
                className="size-4 accent-[var(--brand-700)]"
              />
              <UserIcon className="size-5 shrink-0 text-[var(--brand-600)]" />
              <span className="text-xs font-black">برای یک نفر دیگر</span>
            </label>
          </div>

          {selectedProfileId === "new" && (
            <div className="mt-3 grid gap-3 rounded-2xl bg-[var(--surface-soft)] p-4 sm:grid-cols-2">
              <label className="text-[0.62rem] font-bold">
                نام این شخص
                <input
                  required
                  value={newProfileName}
                  onChange={(event) => setNewProfileName(event.target.value)}
                  placeholder="مثلاً مامان یا آراد"
                  className="mt-1 min-h-10 w-full rounded-xl border border-[var(--border)] bg-white px-3 text-xs outline-none focus:border-[var(--brand-700)]"
                />
              </label>
              <label className="text-[0.62rem] font-bold">
                نسبت با شما (اختیاری)
                <input
                  value={relationshipLabel}
                  onChange={(event) => setRelationshipLabel(event.target.value)}
                  placeholder="مثلاً مادر یا دوست"
                  className="mt-1 min-h-10 w-full rounded-xl border border-[var(--border)] bg-white px-3 text-xs outline-none focus:border-[var(--brand-700)]"
                />
              </label>
            </div>
          )}
        </fieldset>
      )}

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold leading-6 text-red-800"
        >
          {error}
        </p>
      )}

      <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center justify-center gap-4 sm:justify-start">
          <Link
            href="/hair-assessment?mode=form"
            className="text-center text-[0.68rem] font-bold text-[var(--muted)] underline decoration-[var(--brand-200)] underline-offset-4"
          >
            ترجیح می‌دهم پرسشنامه دقیق را پر کنم
          </Link>
          {hasResumableSession && (
            <button
              type="button"
              disabled={pending}
              onClick={() => void onResume()}
              className="text-[0.68rem] font-bold text-[var(--brand-700)] underline decoration-[var(--brand-200)] underline-offset-4 disabled:opacity-50"
            >
              ادامه گفت‌وگوی ناتمام قبلی
            </button>
          )}
        </div>
        <button
          type="button"
          disabled={
            pending ||
            (profiles.length > 0 && !selectedProfileId) ||
            (selectedProfileId === "new" && newProfileName.trim().length < 2)
          }
          onClick={() => void onStart()}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--brand-700)] px-6 text-sm font-black text-white shadow-[var(--shadow-brand)] transition hover:bg-[var(--brand-800)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              در حال شروع…
            </>
          ) : (
            <>
              شروع گفت‌وگوی هوشمند
              <SparklesIcon className="size-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}

function ChatBubble({
  message,
}: {
  message: {
    id: string;
    role: "USER" | "ASSISTANT";
    content: string;
  };
}) {
  const isUser = message.role === "USER";

  return (
    <div className={`flex ${isUser ? "justify-start" : "justify-end"}`}>
      <div
        className={`max-w-[88%] rounded-2xl px-4 py-3 text-xs leading-7 sm:max-w-[78%] ${
          isUser
            ? "rounded-br-md bg-[var(--brand-700)] text-white"
            : "rounded-bl-md border border-[var(--border)] bg-[var(--surface-soft)] text-[var(--ink)]"
        }`}
      >
        {message.content}
      </div>
    </div>
  );
}

function AgentConfirmation({
  session,
  accessToken,
}: {
  session: HairAssessmentAgentSessionView;
  accessToken: string;
}) {
  const [state, formAction, pending] = useActionState(
    confirmHairAssessmentAgentAction,
    initialCompletionState,
  );
  const initialPrimaryConcern =
    session.draft.primaryConcern.value ?? "FRIZZ";
  const [primaryConcern, setPrimaryConcern] = useState(
    initialPrimaryConcern,
  );
  const [secondaryConcerns, setSecondaryConcerns] = useState(
    (session.draft.secondaryConcerns.value ?? []).filter(
      (concern) => concern !== initialPrimaryConcern,
    ),
  );
  const [scalpSymptoms, setScalpSymptoms] = useState(
    session.draft.scalpSymptoms.value ?? [],
  );
  const [specialConsiderations, setSpecialConsiderations] = useState(
    session.draft.specialConsiderations.value ?? [],
  );
  const [safetySignals, setSafetySignals] = useState(
    session.draft.medicalSafety.signals.map((signal) => signal.code),
  );
  const [isColorTreated, setIsColorTreated] = useState(
    session.draft.isColorTreated.value ?? false,
  );
  const hasHairLoss =
    primaryConcern === "HAIR_LOSS" ||
    secondaryConcerns.includes("HAIR_LOSS");

  function changePrimaryConcern(value: string) {
    const nextPrimary = value as typeof primaryConcern;
    setPrimaryConcern(nextPrimary);
    setSecondaryConcerns((current) =>
      current.filter((concern) => concern !== nextPrimary),
    );
  }

  return (
    <form
      action={formAction}
      className="border-t border-[var(--border)] bg-[var(--surface-soft)] px-5 py-6 sm:px-7"
    >
      <input type="hidden" name="sessionId" value={session.sessionId} />
      <input type="hidden" name="accessToken" value={accessToken} />

      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[var(--sage-100)] text-[var(--sage-700)]">
          <CheckIcon className="size-5" />
        </span>
        <div>
          <h3 className="text-sm font-black text-[var(--ink)]">
            جمع‌بندی قابل ویرایش
          </h3>
          <p className="mt-1 text-[0.62rem] leading-5 text-[var(--muted)]">
            این مرحله اجباری است؛ تصمیم نهایی فقط از مقادیری استفاده می‌کند که
            خودت تأیید کرده‌ای.
          </p>
        </div>
      </div>

      {session.draft.medicalSafety.requiresProfessionalReview && (
        <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-6 text-amber-950">
          <p className="font-black">این ارزیابی شامل یک نکته ایمنی است.</p>
          <p className="mt-1">
            پس از تأیید، به‌جای پیشنهاد محصول، راهنمای بررسی تخصصی نمایش داده
            می‌شود. اگر برداشت دستیار درست نیست، گزینه‌های ایمنی زیر را اصلاح
            کن.
          </p>
        </div>
      )}

      <div className="mt-5 space-y-4">
        <ConfirmationSection
          title="ویژگی‌های پایه"
          description="فرم طبیعی مو و وضعیت ریشه را بررسی کن."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <ConfirmationSelect
              field="hairType"
              defaultValue={session.draft.hairType.value ?? ""}
              trait={session.draft.hairType}
              options={fieldOptions.hairType}
              errors={state.errors?.hairType}
            />
            <ConfirmationSelect
              field="scalpType"
              defaultValue={session.draft.scalpType.value ?? ""}
              trait={session.draft.scalpType}
              options={fieldOptions.scalpType}
              errors={state.errors?.scalpType}
            />
          </div>
        </ConfirmationSection>

        <ConfirmationSection
          title="نیازها و اولویت‌ها"
          description="یک دغدغه اصلی انتخاب کن؛ موارد فرعی در رتبه‌بندی وزن کمتری دارند."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <ConfirmationSelect
              field="primaryConcern"
              value={primaryConcern}
              trait={session.draft.primaryConcern}
              options={fieldOptions.primaryConcern}
              errors={state.errors?.primaryConcern}
              onChange={changePrimaryConcern}
            />
            {hasHairLoss && (
              <ConfirmationSelect
                field="hairLossPattern"
                defaultValue={session.draft.hairLossPattern.value ?? ""}
                trait={session.draft.hairLossPattern}
                options={fieldOptions.hairLossPattern}
                errors={state.errors?.hairLossPattern}
                placeholder="الگوی ریزش یا شکستگی را انتخاب کن"
              />
            )}
            {!hasHairLoss && (
              <input type="hidden" name="hairLossPattern" value="" />
            )}
          </div>

          <div className="mt-3">
            <ConfirmationCheckboxGroup
              name="secondaryConcerns"
              label={fieldLabels.secondaryConcerns}
              hint="اگر دغدغه دیگری نداری، همه گزینه‌ها را خالی بگذار."
              values={secondaryConcerns}
              options={fieldOptions.secondaryConcerns}
              disabledValues={[primaryConcern]}
              trait={session.draft.secondaryConcerns}
              errors={state.errors?.secondaryConcerns}
              onChange={setSecondaryConcerns}
            />
          </div>
        </ConfirmationSection>

        <ConfirmationSection
          title="پوست سر و بررسی ایمنی"
          description="هر علامتی که اکنون وجود دارد انتخاب کن؛ خالی‌گذاشتن یعنی هیچ‌کدام."
        >
          <ConfirmationCheckboxGroup
            name="scalpSymptoms"
            label={fieldLabels.scalpSymptoms}
            hint="زخم، خون‌ریزی، ترشح یا درد قابل‌توجه نیازمند بررسی تخصصی است."
            values={scalpSymptoms}
            options={fieldOptions.scalpSymptoms}
            trait={session.draft.scalpSymptoms}
            errors={state.errors?.scalpSymptoms}
            onChange={setScalpSymptoms}
            tone="warning"
          />
          {session.draft.medicalSafety.signals.length > 0 && (
            <div className="mt-3">
              <ConfirmationCheckboxGroup
                name="safetySignals"
                label="نشانه‌های هشدار برداشت‌شده از گفت‌وگو"
                hint="فقط مواردی را علامت‌خورده نگه دار که واقعاً گزارش کرده‌ای. اصلاح این فهرست به‌تنهایی علائم متناقض بالا را حذف نمی‌کند."
                values={safetySignals}
                options={safetySignalOptions.filter((option) =>
                  session.draft.medicalSafety.signals.some(
                    (signal) => signal.code === option.value,
                  ),
                )}
                errors={state.errors?.safetySignals}
                onChange={setSafetySignals}
                tone="warning"
              />
            </div>
          )}
        </ConfirmationSection>

        <ConfirmationSection
          title="رنگ، دکلره و حرارت"
          description="این موارد برای محافظت از موی رنگ‌شده و تشخیص مواجهه آسیب‌زا استفاده می‌شوند."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <ConfirmationSelect
              field="isColorTreated"
              defaultValue={String(isColorTreated)}
              trait={session.draft.isColorTreated}
              options={fieldOptions.isColorTreated}
              errors={state.errors?.isColorTreated}
              onChange={(value) => setIsColorTreated(value === "true")}
            />
            {isColorTreated ? (
              <ConfirmationSelect
                field="isBleached"
                defaultValue={String(
                  session.draft.isBleached.value ?? false,
                )}
                trait={session.draft.isBleached}
                options={fieldOptions.isBleached}
                errors={state.errors?.isBleached}
              />
            ) : (
              <input type="hidden" name="isBleached" value="false" />
            )}
            <ConfirmationSelect
              field="heatStylingFrequency"
              defaultValue={
                session.draft.heatStylingFrequency.value ?? ""
              }
              trait={session.draft.heatStylingFrequency}
              options={fieldOptions.heatStylingFrequency}
              errors={state.errors?.heatStylingFrequency}
            />
          </div>
        </ConfirmationSection>

        <ConfirmationSection
          title="شرایط ویژه و محدودیت‌ها"
          description="این بخش کمک می‌کند محدودیت‌های کم‌شیوع اما مهم نادیده نمانند."
        >
          <ConfirmationCheckboxGroup
            name="specialConsiderations"
            label={fieldLabels.specialConsiderations}
            hint="اگر هیچ موردی صدق نمی‌کند، گزینه‌ای انتخاب نکن."
            values={specialConsiderations}
            options={fieldOptions.specialConsiderations}
            trait={session.draft.specialConsiderations}
            errors={state.errors?.specialConsiderations}
            onChange={setSpecialConsiderations}
          />

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <ConfirmationSelect
              field="fragrancePreference"
              defaultValue={
                session.draft.fragrancePreference.value ?? ""
              }
              trait={session.draft.fragrancePreference}
              options={fieldOptions.fragrancePreference}
              errors={state.errors?.fragrancePreference}
            />
            <label className="rounded-2xl border border-[var(--border)] bg-white p-3">
              <span className="text-[0.62rem] font-black text-[var(--muted)]">
                {fieldLabels.budgetMaximum}
              </span>
              <div className="relative mt-2">
                <input
                  required
                  min="1000"
                  max="1000000000"
                  step="1000"
                  type="number"
                  inputMode="numeric"
                  name="budgetMaximum"
                  defaultValue={
                    session.draft.budgetMaximum.value ?? ""
                  }
                  className="min-h-11 w-full rounded-xl border border-[var(--border)] px-3 pl-16 text-sm font-black outline-none focus:border-[var(--brand-700)]"
                />
                <span className="absolute inset-y-0 left-3 flex items-center text-[0.58rem] text-[var(--muted)]">
                  تومان
                </span>
              </div>
              <TraitEvidence trait={session.draft.budgetMaximum} />
              <FieldErrors errors={state.errors?.budgetMaximum} />
            </label>
          </div>
        </ConfirmationSection>
      </div>

      {state.message && (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-800"
        >
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--brand-700)] px-6 text-sm font-black text-white shadow-[var(--shadow-brand)] transition hover:bg-[var(--brand-800)] disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? (
          <>
            <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            در حال ذخیره ارزیابی…
          </>
        ) : (
          <>
            {session.draft.medicalSafety.requiresProfessionalReview
              ? "تأیید و مشاهده راهنمای ایمنی"
              : "تأیید و مشاهده پیشنهادها"}
            <ArrowLeftIcon className="size-4" />
          </>
        )}
      </button>
    </form>
  );
}

type ConfirmationSelectField =
  | "hairType"
  | "scalpType"
  | "primaryConcern"
  | "hairLossPattern"
  | "isColorTreated"
  | "isBleached"
  | "heatStylingFrequency"
  | "fragrancePreference";

type TraitEvidenceValue = {
  confidence: number;
  evidence: string;
  source: "EXPLICIT" | "INFERRED" | "UNKNOWN";
};

function ConfirmationSelect({
  field,
  defaultValue,
  value,
  trait,
  options,
  errors,
  placeholder,
  onChange,
}: {
  field: ConfirmationSelectField;
  defaultValue?: string;
  value?: string;
  trait: TraitEvidenceValue;
  options: readonly { value: string; label: string }[];
  errors?: readonly string[];
  placeholder?: string;
  onChange?: (value: string) => void;
}) {
  return (
    <label className="rounded-2xl border border-[var(--border)] bg-white p-3">
      <span className="text-[0.62rem] font-black text-[var(--muted)]">
        {fieldLabels[field]}
      </span>
      <select
        required
        name={field}
        {...(value === undefined ? { defaultValue } : { value })}
        onChange={(event) => onChange?.(event.target.value)}
        className="mt-2 min-h-11 w-full rounded-xl border border-[var(--border)] bg-white px-3 text-xs font-black outline-none focus:border-[var(--brand-700)]"
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <TraitEvidence trait={trait} />
      <FieldErrors errors={errors} />
    </label>
  );
}

function ConfirmationCheckboxGroup<T extends string>({
  name,
  label,
  hint,
  values,
  options,
  disabledValues = [],
  trait,
  errors,
  onChange,
  tone = "default",
}: {
  name:
    | "secondaryConcerns"
    | "scalpSymptoms"
    | "specialConsiderations"
    | "safetySignals";
  label: string;
  hint: string;
  values: T[];
  options: readonly { value: T; label: string }[];
  disabledValues?: readonly T[];
  trait?: TraitEvidenceValue;
  errors?: readonly string[];
  onChange: (values: T[]) => void;
  tone?: "default" | "warning";
}) {
  function toggleValue(value: T, checked: boolean) {
    onChange(
      checked
        ? [...new Set([...values, value])]
        : values.filter((item) => item !== value),
    );
  }

  return (
    <fieldset
      className={`rounded-2xl border bg-white p-3 ${
        tone === "warning"
          ? "border-amber-200"
          : "border-[var(--border)]"
      }`}
    >
      <legend className="px-1 text-[0.62rem] font-black text-[var(--muted)]">
        {label}
      </legend>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {options.map((option) => {
          const disabled = disabledValues.includes(option.value);
          return (
            <label
              key={option.value}
              className={`flex min-h-11 items-start gap-2 rounded-xl border px-3 py-2.5 text-[0.68rem] font-bold leading-5 transition ${
                values.includes(option.value)
                  ? "border-[var(--brand-500)] bg-[var(--brand-50)] text-[var(--brand-900)]"
                  : "border-[var(--border)] text-[var(--ink)]"
              } ${disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer"}`}
            >
              <input
                type="checkbox"
                name={name}
                value={option.value}
                checked={values.includes(option.value)}
                disabled={disabled}
                onChange={(event) =>
                  toggleValue(option.value, event.target.checked)
                }
                className="mt-0.5 size-4 shrink-0 accent-[var(--brand-700)]"
              />
              <span>{option.label}</span>
            </label>
          );
        })}
      </div>
      <p className="mt-2 text-[0.55rem] leading-5 text-[var(--muted)]">
        {hint}
      </p>
      {trait && <TraitEvidence trait={trait} />}
      <FieldErrors errors={errors} />
    </fieldset>
  );
}

function ConfirmationSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="rounded-[1.25rem] border border-[var(--border)] bg-white/60 p-4">
      <legend className="px-2 text-xs font-black text-[var(--ink)]">
        {title}
      </legend>
      <p className="mb-3 text-[0.58rem] leading-5 text-[var(--muted)]">
        {description}
      </p>
      {children}
    </fieldset>
  );
}

function FieldErrors({ errors }: { errors?: readonly string[] }) {
  if (!errors?.length) return null;

  return (
    <span className="mt-1 block text-[0.58rem] leading-5 text-red-700">
      {errors.join(" ")}
    </span>
  );
}

function TraitEvidence({
  trait,
}: {
  trait: TraitEvidenceValue;
}) {
  const sourceLabel =
    trait.source === "EXPLICIT"
      ? "گفته مستقیم شما"
      : trait.source === "INFERRED"
        ? "برداشت دستیار"
        : "هنوز نامشخص";

  return (
    <span className="mt-2 block text-[0.55rem] leading-5 text-[var(--muted)]">
      {sourceLabel} · اطمینان{" "}
      {Math.round(trait.confidence * 100).toLocaleString("fa-IR")}٪
      {trait.evidence ? ` · ${trait.evidence}` : ""}
    </span>
  );
}
