/*
 * Behavior of the course page written in HTML (course-html.css), plain JS so the kole-laravel
 * workbench uses the same file. Delegated events, no inline handlers, text through textContent.
 *
 * - .accordion-button (aria-controls="panel id"): opens/closes the panel (class "hidden").
 *   The old HTML's onclick="toggleAccordion(…)" is removed on start (the function doesn't
 *   exist any more; the click is handled here).
 * - .course-countdown: counts down to data-deadline (ISO date); without it, to the text of
 *   #access-end-date (how the site did it). data-label, data-expired and data-units
 *   ("days,hours,min,sec") are the texts; the defaults are in Portuguese.
 */

const UNITS = 'dias,horas,min,seg';

function toggle(button, root) {
  const id = button.getAttribute('aria-controls');
  const panel = id ? root.querySelector(`#${CSS.escape(id)}`) : button.nextElementSibling;
  if (!panel) return;
  const open = button.getAttribute('aria-expanded') !== 'true';
  button.setAttribute('aria-expanded', String(open));
  panel.classList.toggle('hidden', !open);
}

function deadlineOf(box) {
  const text = box.dataset.deadline || box.ownerDocument.getElementById('access-end-date')?.textContent.trim() || '';
  const time = new Date(text).getTime();
  return Number.isNaN(time) ? null : time;
}

function paint(box, deadline) {
  const left = deadline - Date.now();
  const label = box.dataset.label ?? 'As inscrições encerram em';
  box.replaceChildren();
  if (left <= 0) {
    box.classList.add('is-expired');
    box.textContent = box.dataset.expired ?? 'Inscrições encerradas';
    return false;
  }
  if (label) {
    const caption = document.createElement('span');
    caption.className = 'course-countdown-label';
    caption.textContent = label;
    box.append(caption);
  }
  const units = (box.dataset.units || UNITS).split(',');
  const parts = [Math.floor(left / 864e5), Math.floor(left / 36e5) % 24, Math.floor(left / 6e4) % 60, Math.floor(left / 1e3) % 60];
  parts.forEach((value, i) => {
    const part = document.createElement('span');
    part.className = 'course-countdown-part';
    const number = document.createElement('strong');
    number.textContent = String(value).padStart(2, '0');
    const unit = document.createElement('small');
    unit.textContent = units[i] ?? '';
    part.append(number, unit);
    box.append(part);
  });
  box.setAttribute('role', 'timer');
  box.setAttribute('aria-label', `${label} ${parts.map((v, i) => `${v} ${units[i] ?? ''}`).join(', ')}`);
  return true;
}

/** Starts the behavior inside `root`; returns the function that stops it. */
export function startCourseHtml(root) {
  const onClick = (e) => {
    const button = e.target instanceof Element ? e.target.closest('.accordion-button') : null;
    if (button && root.contains(button)) toggle(button, root);
  };
  root.addEventListener('click', onClick);
  root.querySelectorAll('.accordion-button[onclick]').forEach((b) => b.removeAttribute('onclick'));
  const timers = [];
  root.querySelectorAll('.course-countdown').forEach((box) => {
    const deadline = deadlineOf(box);
    if (deadline === null) {
      box.hidden = true;
      return;
    }
    if (!paint(box, deadline)) return;
    const timer = setInterval(() => paint(box, deadline) || clearInterval(timer), 1000);
    timers.push(timer);
  });
  return () => {
    root.removeEventListener('click', onClick);
    timers.forEach(clearInterval);
  };
}
