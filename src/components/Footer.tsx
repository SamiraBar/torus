import { useState } from "react";
import { SplitReveal } from "../lib/Reveal";
import { track } from "../lib/track";
import { TELEGRAM_HREF } from "../lib/contacts";

type Status = "idle" | "sending" | "sent" | "error";

/** Заявка уходит на /api/lead (Vercel Function), а оттуда — в бот студии. */
function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setStatus("sending");
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(String(res.status));
      track("lead");
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  const field =
    "w-full rounded-xl border border-mist/15 bg-transparent px-4 py-3 text-sm text-mist outline-none transition-colors placeholder:text-fog/60 focus:border-accent/50";

  return (
    <form onSubmit={onSubmit} className="glass flex flex-col gap-4 p-7 text-left md:p-9">
      <p className="text-[0.6rem] uppercase tracking-[0.3em] text-fog">Оставить заявку</p>
      <input name="name" required maxLength={100} placeholder="Ваше имя" className={field} />
      <input name="contact" required maxLength={120} placeholder="Телефон или Telegram" className={field} />
      <textarea name="task" rows={3} maxLength={2000} placeholder="Коротко о задаче" className={`${field} resize-none`} />
      {/* ловушка для ботов: скрыта от людей */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <button
        type="submit"
        disabled={status === "sending"}
        data-cursor
        className="mt-1 rounded-full border border-accent/60 py-3.5 text-[0.68rem] font-medium uppercase tracking-[0.28em] text-mist transition-colors duration-300 hover:bg-accent/10 disabled:opacity-60"
      >
        {status === "sending" ? "Отправляем…" : status === "sent" ? "Заявка отправлена" : "Отправить заявку"}
      </button>
      {status === "sent" && <p className="text-[0.85rem] text-accent">Спасибо! Свяжемся с вами в течение дня.</p>}
      {status === "error" && (
        <p className="text-[0.85rem] text-mist/80">
          Не получилось отправить. Попробуйте ещё раз через минуту.
        </p>
      )}
      <p className="caption !text-[0.7rem]">Нажимая кнопку, вы соглашаетесь на обработку данных.</p>
    </form>
  );
}

export function Footer() {
  return (
    <footer id="contacts" className="relative flex min-h-screen flex-col justify-between px-6 pt-48 md:px-12">
      <div className="mx-auto w-full max-w-6xl">
        <div className="text-center">
          <p className="eyebrow mb-10">Свяжитесь с нами</p>
          <SplitReveal as="h2" by="chars" stagger={0.03} className="display display-xl">
            Готовы
          </SplitReveal>
          <SplitReveal as="h2" by="chars" stagger={0.03} delay={0.2} className="display display-xl text-stroke">
            начать?
          </SplitReveal>
        </div>

        <div className="mt-20 grid items-start gap-10 md:grid-cols-2">
          {/* контакты */}
          <div className="glass flex flex-col gap-6 p-7 md:p-9">
            <p className="max-w-md text-[0.98rem] leading-[1.7] text-mist/80">
              Расскажите о задаче — предложим решение и оценим стоимость.
              Консультация бесплатная и ни к чему не обязывает.
            </p>
            <p className="max-w-md text-[0.98rem] leading-[1.7] text-mist/60">
              Оставьте имя и удобный способ связи в форме — ответим в течение дня.
              Или напишите нам напрямую:
            </p>
            <a
              href={TELEGRAM_HREF}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor
              className="flex items-center justify-center gap-3 rounded-full bg-mist py-3.5 text-[0.68rem] font-medium uppercase tracking-[0.28em] text-ink transition-opacity duration-300 hover:opacity-85"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
                <path d="M21.5 4.5L2.8 11.7c-.9.4-.9 1.6.1 1.9l4.6 1.4 1.8 5.5c.3.8 1.3 1 1.9.4l2.6-2.5 4.7 3.5c.7.5 1.7.1 1.9-.8L23 5.9c.2-1-.7-1.8-1.5-1.4z" />
                <path d="M7.5 15l10-7.5-7.6 9.1" />
              </svg>
              Написать в Telegram
            </a>
          </div>

          {/* форма заявки */}
          <ContactForm />
        </div>
      </div>

      <div className="mx-auto mt-40 w-full max-w-6xl border-t border-mist/10 py-10">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <span className="display text-sm tracking-[0.28em] font-semibold">TORUS</span>

          <nav className="flex flex-wrap gap-x-8 gap-y-3">
            {[
              ["Услуги", "#features"],
              ["Направления", "#solutions"],
              ["Работы", "#works"],
              ["Цены", "#pricing"],
              ["Контакты", "#contacts"],
            ].map(([label, href]) => (
              <a
                key={label}
                href={href}
                className="link-line text-[0.65rem] uppercase tracking-[0.25em] text-fog hover:text-mist"
              >
                {label}
              </a>
            ))}
          </nav>

          <span className="text-[0.65rem] tracking-[0.2em] text-fog/70">
            © 2026 Torus — разработка и автоматизация бизнеса
          </span>
        </div>
      </div>
    </footer>
  );
}
