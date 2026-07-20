export default function Home() {
  return (
    <main className="relative flex min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_right,_rgba(245,158,11,0.20),_transparent_34%),radial-gradient(circle_at_bottom_left,_rgba(15,23,42,0.10),_transparent_32%),linear-gradient(180deg,_#fffdf8_0%,_#f7f1e7_100%)] px-4 py-6 sm:px-6 lg:px-10">
      <div className="absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,_#b45309_0%,_#d97706_45%,_#f59e0b_100%)]" />

      <section className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 rounded-[2rem] border border-amber-950/10 bg-white/85 p-6 shadow-[0_30px_90px_rgba(69,42,0,0.12)] backdrop-blur sm:p-8 lg:p-10">
        <header className="flex flex-col gap-4 border-b border-amber-950/10 pb-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2 text-right">
            <div className="inline-flex items-center rounded-full bg-amber-100 px-4 py-1 text-sm font-medium text-amber-900">
              نسخه آزمایشی روتین مو
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              روتین شخصی‌سازی‌شده مراقبت از مو، فقط به زبان فارسی
            </h1>
            <p className="max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
              روتینوب به شما کمک می‌کند با پرسش‌نامه، قواعد ساخت‌یافته و
              توصیه‌های قابل‌توضیح، روتین و محصولات مناسب مراقبت از مو را
              پیدا، ذخیره و پیگیری کنید.
            </p>
          </div>

          <div className="grid gap-3 text-sm text-slate-700 sm:grid-cols-3 lg:w-[26rem]">
            <div className="rounded-2xl border border-amber-950/10 bg-amber-50 p-4 text-right">
              <div className="font-semibold text-slate-950">حالت‌ها</div>
              <div className="mt-1 leading-7">روتین کامل و پیشنهاد محصول مشخص</div>
            </div>
            <div className="rounded-2xl border border-amber-950/10 bg-stone-50 p-4 text-right">
              <div className="font-semibold text-slate-950">ساختار</div>
              <div className="mt-1 leading-7">پرسش‌نامه + استخراج قواعد از متن آزاد</div>
            </div>
            <div className="rounded-2xl border border-amber-950/10 bg-emerald-50 p-4 text-right">
              <div className="font-semibold text-slate-950">ذخیره‌سازی</div>
              <div className="mt-1 leading-7">روتین، دستور مصرف و وضعیت خرید</div>
            </div>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <section className="grid gap-4 rounded-[1.75rem] border border-slate-200 bg-slate-950 p-6 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
            <div className="flex flex-wrap gap-2 text-xs font-medium text-amber-100">
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
                فقط مراقبت از مو
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
                خروجی قابل توضیح
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
                RTL از ابتدا
              </span>
            </div>

            <h2 className="text-2xl font-semibold leading-10 sm:text-3xl">
              تجربه‌ای که برای فارسی‌زبان‌ها از پایه طراحی شده است
            </h2>
            <p className="max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
              تمام متن‌های کاربر، دکمه‌ها، پیام‌های خطا و توضیحات محصول در
              همین رابط مستقیم به فارسی نمایش داده می‌شوند. هیچ سوییچر زبان یا
              ساختار چندزبانه‌ای در MVP وجود ندارد.
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="text-sm text-slate-300">پرسش‌نامه</div>
                <div className="mt-2 text-lg font-medium">جمع‌آوری نیازها و محدودیت‌ها</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="text-sm text-slate-300">قانون‌محور</div>
                <div className="mt-2 text-lg font-medium">فیلتر و رتبه‌بندی قطعی محصولات</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="text-sm text-slate-300">روتین</div>
                <div className="mt-2 text-lg font-medium">ساخت روتین کامل و قابل ذخیره</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="text-sm text-slate-300">مصرف</div>
                <div className="mt-2 text-lg font-medium">راهنمای استفاده و پیگیری خرید</div>
              </div>
            </div>
          </section>

          <aside className="grid content-start gap-4 rounded-[1.75rem] border border-amber-950/10 bg-white p-6 shadow-sm">
            <div>
              <div className="text-sm font-medium text-amber-700">وضعیت MVP</div>
              <h2 className="mt-2 text-2xl font-bold text-slate-950">
                آماده برای شروع پیاده‌سازی جریان‌های اصلی
              </h2>
            </div>

            <ul className="space-y-3 text-sm leading-7 text-slate-700">
              <li className="rounded-2xl bg-slate-50 px-4 py-3">پشتیبانی از یک زبان: فارسی</li>
              <li className="rounded-2xl bg-slate-50 px-4 py-3">چینش راست‌به‌چپ در سراسر رابط</li>
              <li className="rounded-2xl bg-slate-50 px-4 py-3">ذخیره‌سازی روتین و وضعیت خرید</li>
              <li className="rounded-2xl bg-slate-50 px-4 py-3">توضیح علت پیشنهاد بر اساس ویژگی‌های واقعی</li>
            </ul>

            <div className="rounded-2xl border border-dashed border-amber-900/20 bg-amber-50 p-4 text-right">
              <div className="text-sm font-medium text-amber-800">گام بعدی</div>
              <p className="mt-2 text-sm leading-7 text-amber-950/80">
                می‌توانیم در مرحله بعد مدل‌های داده، پرسش‌نامه‌ی فارسی، و صفحه
                آغازین دریافت نیاز کاربر را اضافه کنیم.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
