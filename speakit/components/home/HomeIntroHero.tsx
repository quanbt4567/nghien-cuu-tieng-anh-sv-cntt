import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Clock,
  Compass,
  Gamepad2,
  MessageSquare,
  Settings,
  ShoppingBag,
} from "lucide-react";

function buildMobileShortcuts(scenarioCount: number) {
  return [
    {
      href: "/scenarios",
      title: "Kịch bản",
      subtitle: `${scenarioCount} tình huống IT`,
      icon: MessageSquare,
    },
    {
      href: "/arena",
      title: "Đấu trường Arena",
      subtitle: "Thử thách 60s",
      icon: Gamepad2,
    },
    {
      href: "/vocabulary",
      title: "Từ vựng IT",
      subtitle: "Phát âm IPA",
      icon: BookOpen,
    },
    {
      href: "/shop",
      title: "Shop IT-Coin",
      subtitle: "Đổi hiệu ứng",
      icon: ShoppingBag,
    },
    {
      href: "/progress",
      title: "Tiến độ 7 ngày",
      subtitle: "Lộ trình ôn tập",
      icon: Clock,
    },
    {
      href: "/settings",
      title: "Cài đặt",
      subtitle: "Giọng đọc & AI",
      icon: Settings,
    },
  ];
}

export function HomeIntroHero({ scenarioCount }: { scenarioCount: number }) {
  const mobileShortcuts = buildMobileShortcuts(scenarioCount);

  return (
    <section aria-label="Giới thiệu SpeakIT" className="space-y-6">
      <div className="md:hidden space-y-4">
        <div className="liquid-glass-card overflow-hidden">
          <div className="relative aspect-[16/10] w-full bg-[#FFF4EC] dark:bg-[#0B1220] transition-colors duration-500 motion-reduce:transition-none">
            <Image
              src="/hero-speaking.jpg"
              alt="Sinh viên CNTT luyện nói tiếng Anh qua laptop"
              fill
              priority
              sizes="100vw"
              className="object-cover object-right opacity-100 dark:opacity-0 transition-opacity duration-500 ease-out motion-reduce:transition-none"
            />
            <Image
              src="/hero-speaking-dark.jpg"
              alt=""
              aria-hidden="true"
              fill
              priority
              sizes="100vw"
              className="object-cover object-right opacity-0 dark:opacity-100 transition-opacity duration-500 ease-out motion-reduce:transition-none"
            />
          </div>
          <div className="p-5 space-y-4">
            <div className="space-y-1.5">
              <h1 className="text-xl font-bold tracking-tight text-[#1A1714] dark:text-[#F8FAFC] leading-snug text-balance transition-colors duration-300">
                Luyện phản xạ tiếng Anh CNTT
              </h1>
              <p className="text-sm text-[#4A423B] dark:text-[#CBD5E1] leading-relaxed transition-colors duration-300">
                Daily Standup, Bug Report, Code Review và Technical Interview cùng AI chấm điểm tức thì.
              </p>
            </div>

            <div className="space-y-2.5">
              <Link
                href="/scenarios"
                className="w-full flex items-center justify-center gap-2 rounded-lg px-5 py-3.5 bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-700 focus-visible:ring-2 focus-visible:ring-blue-600 text-white text-sm font-semibold active:scale-[0.98] motion-reduce:transform-none transition-colors"
              >
                <span>Bắt đầu luyện nói ngay</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>

              <Link
                href="/placement"
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 focus-visible:ring-2 focus-visible:ring-blue-600 text-slate-900 dark:text-slate-100 text-sm font-semibold active:scale-[0.98] motion-reduce:transform-none transition-colors"
              >
                <Compass className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" aria-hidden="true" />
                <span>Kiểm tra trình độ</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {mobileShortcuts.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="liquid-glass-card-lite active:scale-[0.98] motion-reduce:transform-none hover:!border-blue-700 dark:hover:!border-blue-400 focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors p-3.5 flex flex-col gap-2.5"
              >
                <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <div className="text-sm font-bold text-slate-900 dark:text-slate-50 leading-tight">
                    {item.title}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400">
                    {item.subtitle}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="hidden md:block relative overflow-hidden rounded-2xl border border-slate-200/90 dark:border-white/15 shadow-sm min-h-[340px] lg:min-h-[380px] bg-[#FFF4EC] dark:bg-[#0B1220] transition-colors duration-500 motion-reduce:transition-none">
        <Image
          src="/hero-speaking.jpg"
          alt="Sinh viên CNTT luyện nói tiếng Anh qua laptop"
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 1024px"
          className="object-cover object-right opacity-100 dark:opacity-0 transition-opacity duration-500 ease-out motion-reduce:transition-none"
        />
        <Image
          src="/hero-speaking-dark.jpg"
          alt=""
          aria-hidden="true"
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 1024px"
          className="object-cover object-right opacity-0 dark:opacity-100 transition-opacity duration-500 ease-out motion-reduce:transition-none"
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#FFF7F2]/95 via-[#FFF7F2]/80 to-transparent dark:from-[#0B1220]/95 dark:via-[#0B1220]/75 dark:to-transparent transition-colors duration-500 motion-reduce:transition-none"
        />

        <div className="relative z-10 p-8 lg:p-10 max-w-xl flex flex-col justify-center min-h-[340px] lg:min-h-[380px] space-y-5">
          <div className="space-y-3">
            <h1 className="text-2xl lg:text-4xl font-extrabold tracking-tight text-[#1A1714] dark:text-[#F8FAFC] leading-tight text-balance transition-colors duration-300">
              Luyện phản xạ nói tiếng Anh CNTT theo tình huống công việc thật
            </h1>
            <p className="text-sm lg:text-base text-[#4A423B] dark:text-[#CBD5E1] leading-relaxed max-w-lg transition-colors duration-300">
              Thực hành Daily Standup, Bug Report, Code Review và Technical Interview qua micro — có nghe chậm từng từ và góp ý AI chi tiết.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/placement"
              className="inline-flex items-center gap-2 rounded-xl px-5 py-3 bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-blue-400 text-white font-semibold text-sm shadow-sm active:scale-[0.98] motion-reduce:transform-none transition-colors"
            >
              <span>Bắt đầu luyện nói ngay</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>

            <Link
              href="/scenarios"
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-3 bg-white/95 hover:bg-white dark:bg-slate-900/85 dark:hover:bg-slate-800/95 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-sm font-semibold focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-blue-400 transition-colors"
            >
              <span>Xem {scenarioCount} kịch bản</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
