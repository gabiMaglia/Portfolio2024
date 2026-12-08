import { notFound } from 'next/navigation';
import { Link } from '@/i18n/navigation';
import es from '@/messages/es.json';
import en from '@/messages/en.json';
import { GAME_URL, historyMetadata } from '@/lib/history.mjs';
import { isLocale } from '@/lib/site.mjs';

const textOf = (locale) => (locale === 'en' ? en : es).History;

export function generateMetadata({ params: { locale } }) {
  if (!isLocale(locale)) return {};
  return historyMetadata({ locale, title: textOf(locale).title });
}

export default function HistoryPage({ params: { locale } }) {
  if (!isLocale(locale)) notFound();
  const t = textOf(locale);

  return (
    <main className="history p-paper">
      {/* Lámina montada (T-031): mismo lenguaje que la portada de Trabajos; en celular se desarma */}
      <figure className="history-plate">
        <iframe
          className="history-frame"
          src={GAME_URL}
          title={t.frameTitle}
          allow="fullscreen; autoplay; gamepad"
          allowFullScreen
          referrerPolicy="no-referrer"
        />
        <figcaption className="work-plate-fig history-fig">
          Fig. 00 — <span className="ser">{t.figTitle}</span> · {t.figNote}
        </figcaption>
      </figure>
      <p className="history-rotate t-note">{t.rotateHint}</p>

      <article className="history-legend">
        <Link href={{ pathname: '/', hash: 'proyectos' }} locale={locale} className="history-back t-kicker">
          ← {t.back}
        </Link>
        <h1 className="display t-title history-title">{t.title}</h1>
        <div className="history-copy">
          <p className="history-lead">{t.p1}</p>
          <p className="t-body">{t.p2}</p>
          <p className="t-body">{t.p3}</p>
        </div>
        <p className="t-fine history-notice">{t.notice}</p>
      </article>
    </main>
  );
}
