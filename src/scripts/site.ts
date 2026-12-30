const root = document.documentElement;
const theme = document.querySelector<HTMLButtonElement>('#theme')!;
const systemDark = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : systemDark.matches;

function syncButton() {
  theme.setAttribute('aria-pressed', String(isDark()));
  theme.title = isDark() ? 'Switch to light theme' : 'Switch to dark theme';
}
syncButton();
theme.hidden = false;
theme.addEventListener('click', () => {
  root.dataset.theme = isDark() ? 'light' : 'dark';
  try { localStorage.setItem('opaz.theme', root.dataset.theme); } catch { /* Storage may be disabled. */ }
  syncButton();
});
systemDark.addEventListener('change', syncButton);
window.addEventListener('pageshow', () => {
  // A back/forward cache restore can bring back a theme from before the last click.
  try {
    const saved = localStorage.getItem('opaz.theme');
    if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;
  } catch {}
  syncButton();
  updateScroll();
});

const progress = document.querySelector<HTMLElement>('.progress');
const header = document.querySelector('header')!;
let queued = false;
function updateScroll() {
  const range = root.scrollHeight - root.clientHeight;
  const ratio = range > 0 ? Math.max(0, Math.min(1, window.scrollY / range)) : 0;
  if (progress) progress.style.transform = `scaleY(${ratio})`;
  header.classList.toggle('floating', window.scrollY > 32);
  queued = false;
}
function scheduleScroll() {
  if (!queued) {
    queued = true;
    requestAnimationFrame(updateScroll);
  }
}
updateScroll();
window.addEventListener('scroll', scheduleScroll, { passive: true });
window.addEventListener('resize', scheduleScroll);
const sizes = new ResizeObserver(scheduleScroll);
sizes.observe(document.body);
if (progress) {
  const syncProgress = () => {
    const style = getComputedStyle(progress);
    progress.classList.toggle('ready', progress.offsetWidth > 0 && progress.offsetHeight > 0 &&
      style.visibility === 'visible' && style.opacity !== '0');
  };
  new ResizeObserver(syncProgress).observe(progress);
  syncProgress();
}

const hero = document.querySelector<HTMLElement>('.hero');
const art = hero?.querySelector<HTMLElement>('.landscape');
const motion = matchMedia('(prefers-reduced-motion: no-preference) and (pointer: fine)');
if (hero && art) {
  hero.addEventListener('pointermove', (event) => {
    if (!motion.matches || event.pointerType !== 'mouse') return;
    const rect = hero.getBoundingClientRect();
    const x = (0.5 - event.clientX / rect.width) * 14;
    const y = (0.5 - (event.clientY - rect.top) / rect.height) * 10;
    art.style.translate = `${x}px ${y}px`;
  });
  hero.addEventListener('pointerleave', () => { art.style.translate = ''; });
}
