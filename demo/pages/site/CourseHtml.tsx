import { useEffect, useMemo, useRef } from 'react';
import { useT } from '../../i18n/useT';
import { startCourseHtml } from './course-html.js';
import './course-html.css';

/*
 * Course sales page written in HTML: in the site, each course has its own HTML saved by the
 * admin and the page only inserts it. The sample below is that HTML (same class names as the
 * site's, so the content already saved keeps working), styled by course-html.css.
 * Two samples: with the sign-up countdown (red title, old price, a bonus module still to be
 * released) and without it (blue title, several modules with a release date).
 */

const MEDIA = `${import.meta.env.BASE_URL}media/`;

const escape = (text: string) => text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);

/** Release date of each module (1–8) that isn't out yet. */
const RELEASES: Record<'timer' | 'noTimer', Record<number, string>> = {
  timer: { 8: '2026-08-03' },
  noTimer: { 4: '2026-07-06', 5: '2026-07-13', 6: '2026-07-20', 7: '2026-08-03' },
};

export function CourseHtml({ countdown }: { countdown: boolean }) {
  const { t, language } = useT();
  const x = (k: string, v?: Record<string, string | number>) => t(`pages.siteCourses.texts.${k}` as never, v as never);
  const ref = useRef<HTMLDivElement>(null);
  const money = (v: number) => new Intl.NumberFormat(language, { style: 'currency', currency: 'BRL' }).format(v);
  const date = (iso: string) => new Intl.DateTimeFormat(language, { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(`${iso}T12:00:00`));

  const html = useMemo(() => {
    const e = (k: string, v?: Record<string, string | number>) => escape(x(k, v));
    const releases = RELEASES[countdown ? 'timer' : 'noTimer'];
    // sign-ups close in 3 days, at the end of the day
    const deadline = new Date();
    deadline.setHours(23, 59, 59, 0);
    deadline.setDate(deadline.getDate() + 3);
    const modules = [1, 2, 3, 4, 5, 6, 7, 8]
      .map(
        (n) => `
      <div class="course-content-item">
        <div class="course-content-header">
          <h3 class="course-content-title-item">${e(`hm${n}`)}</h3>
          <span class="course-content-module">${e('hModule', { n })}</span>
        </div>
        <p class="course-content-paragraph">${e(`ht${n}`)}</p>${releases[n] ? `\n        <p class="course-price-full">${e('hRelease', { date: date(releases[n]) })}</p>` : ''}
      </div>`,
      )
      .join('');
    const faq = [1, 2, 3, 4, 5]
      .map(
        (n) => `
      <button type="button" class="accordion-button" aria-expanded="false" aria-controls="course-faq-${n}" id="course-faq-button-${n}">
        <span>${e(`faqQ${n}`)}</span>
      </button>
      <div id="course-faq-${n}" class="accordion-panel hidden" aria-labelledby="course-faq-button-${n}" role="region">
        <p>${e(`faqA${n}`)}</p>
      </div>`,
      )
      .join('');
    return `
<div class="course-wrapper">
  <div class="course-container">
    <div class="course-video-wrapper">
      <div class="course-video-ratio">
        <video controls preload="none" poster="${MEDIA}video-sample.jpg" src="${MEDIA}video-sample.mp4" aria-label="${e('presentationVideo')}"></video>
      </div>
    </div>
    <div class="course-text-wrapper">${
      countdown
        ? `
      <div class="course-countdown" data-deadline="${deadline.toISOString()}" data-label="${e('hCountdown')}" data-expired="${e('hExpired')}" data-units="${e('hUnits')}"></div>`
        : ''
    }
      <h1 class="${countdown ? 'course-title-red' : 'course-title-blue'}">${e('c1')}</h1>
      <p class="course-subtitle">${e('hSubtitle')}</p>
      <div class="course-price">
        <div class="course-price-installment">${countdown ? `\n          <span class="course-old-price">${escape(money(397))}</span>` : ''}
          <span class="course-price-number-installment">${e('hInstallments', { n: 12 })}</span>
          <span class="course-value-installment">${escape(money(countdown ? 24.75 : 29.7))}</span>
        </div>
        <div class="course-price-full">${e('hCash', { price: money(countdown ? 297 : 356.4) })}</div>
      </div>
      <div class="course-button-wrapper">
        <a href="#/site/contact">${e('hEnroll')}</a>
      </div>
    </div>
  </div>
</div>

<section class="course-content-section">
  <h2 class="course-content-title">${e('courseContent')}</h2>
  <div class="course-content-container">
    <div class="course-content-grid">${modules}
    </div>
  </div>
</section>

<section class="acordeon-content-section">
  <h2 class="acordeon-content-title">${e('faq')}</h2>
  <div class="acordeon-content-container">
    <div class="accordion-wrapper">${faq}
    </div>
  </div>
</section>`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countdown, language]);

  useEffect(() => (ref.current ? startCourseHtml(ref.current) : undefined), [html]);

  // the course's HTML comes from the admin (trusted content), as {!! $course->content !!} in the site
  return <div ref={ref} className="demo-course-html" dangerouslySetInnerHTML={{ __html: html }} />;
}
