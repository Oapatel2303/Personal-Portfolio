import { readdirSync, readFileSync } from 'node:fs';
import { test, expect, type Page } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { profile } from '../src/data/profile';

const base = '/Personal-Portfolio/';
const origin = 'https://oapatel2303.github.io';
const projects = readdirSync('dist/work', { withFileTypes: true })
  .filter(dir => dir.isDirectory()).map(dir => 'work/' + dir.name + '/');
const pages = ['', ...projects];

const issues = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page, baseURL }) => {
  const errors: string[] = [];
  issues.set(page, errors);
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
  page.on('request', r => {
    if (r.url().startsWith('http') && !r.url().startsWith(baseURL!)) errors.push(r.url());
  });
});
test.afterEach(async ({ page }) => { expect(issues.get(page)).toEqual([]); });

test('all static routes, assets, fragments and metadata resolve below the Pages base', async ({page, request}) => {
  const sitemap = (await (await request.get('sitemap-0.xml')).text());
  const robots = await (await request.get('robots.txt')).text();
  expect(robots).toContain(origin + base + 'sitemap-index.xml');
  const titles = new Set();
  const descriptions = new Set();
  const ids = new Set();
  const links = new Set<string>();
  const assets = new Set<string>();
  for (const path of pages) {
    const url = base + path;
    expect((await page.goto(url))?.status()).toBe(200);
    expect(sitemap).toContain('<loc>' + origin + url + '</loc>');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', origin + url);
    await expect(page.locator('[property="og:url"]')).toHaveAttribute('content', origin + url);
    titles.add(await page.title());
    descriptions.add(await page.locator('[name=description]').getAttribute('content'));
    assets.add(new URL((await page.locator('[property="og:image"]').getAttribute('content'))!).pathname);
    ids.add(url);
    for (const id of await page.locator('[id]').evaluateAll(nodes => nodes.map(n => n.id))) ids.add(url + '#' + id);
    for (const href of await page.evaluate(() => Array.from(document.links, a => a.href))) {
      const link = new URL(href);
      if (link.origin !== new URL(page.url()).origin) {
        expect(['mailto:', 'https:']).toContain(link.protocol);
      } else if (link.pathname.endsWith('.pdf')) {
        assets.add(link.pathname);
      } else {
        links.add(link.pathname + decodeURIComponent(link.hash));
      }
    }
    const files = await page.evaluate(() => {
      for (const img of document.images) img.loading = 'eager';
      return [...document.querySelectorAll('link[href]:not([rel=canonical]), [src]')]
        .map(n => n.getAttribute('href') || n.getAttribute('src')!);
    });
    for (const file of files) assets.add(file);
    await page.evaluate(() => Promise.all(Array.from(document.images, img => img.decode())));
  }
  for (const href of links) expect(ids.has(href), href).toBeTruthy();
  for (const file of assets) {
    expect(file).toMatch(/^\/Personal-Portfolio\//);
    expect((await request.get(file)).ok(), file).toBeTruthy();
  }
  expect(titles.size).toBe(pages.length);
  expect(descriptions.size).toBe(pages.length);
});

test('featured project is unique and all other showcases are reachable', async ({page}) => {
  await page.goto('./');
  const all = await page.evaluate(() => Array.from(document.querySelectorAll<HTMLAnchorElement>('.preview a'), a => a.pathname));
  expect(all[0]).toBe(base + 'work/' + profile.featured + '/');
  expect(all.sort()).toEqual(projects.map(p => base + p).sort());
  if (!profile.resume) await expect(page.locator('a[href$=".pdf"]')).toHaveCount(0);
  await expect(page.locator('.archive a[href*="web.app"]')).toHaveCount(0);
});

for (const theme of ['light', 'dark'] as const) {
  test(theme + ' device preference, explicit toggle, persistence and reload', async ({page}) => {
    const other = theme === 'light' ? 'dark' : 'light';
    await page.emulateMedia({colorScheme: theme});
    await page.goto('./');
    const button = page.locator('#theme');
    await expect(button).toHaveAttribute('aria-pressed', String(theme === 'dark'));
    await expect(page.locator('.landscape')).toHaveCSS('background-image', new RegExp(theme + '.webp'));
    await button.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', other);
    await page.reload();
    await expect(page.locator('.landscape')).toHaveCSS('background-image', new RegExp(other + '.webp'));
    await page.goto(projects[0]);
    await expect(button).toHaveAttribute('aria-pressed', String(other === 'dark'));
  });
  for (const path of pages) {
    test(theme + ' accessibility on /' + path, async ({page}) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto(base + path);
      const {violations} = await new AxeBuilder({ page }).analyze();
      expect(violations.map(v => [v.id, ...v.nodes.map(n => [n.target, n.failureSummary])])).toEqual([]);
    });
  }
}

for (const width of [320, 390, 705, 768, 1024, 1440, 1920]) {
  test('layout at ' + width + 'px', async ({page}) => {
    await page.setViewportSize({ width, height: width > 400 ? 900 : 740 });
    for (const path of pages) {
      await page.goto(base + path);
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBe(width);
      const header = page.locator('header');
      await expect(header).toBeInViewport({ratio:1});
      for (const link of await header.locator('a, button').all()) await expect(link).toBeInViewport({ratio:1});
      await page.addStyleTag({ content: 'html { font-size: 200% }' });
      expect(await page.evaluate(() => document.documentElement.scrollWidth), '200% text at ' + path).toBe(width);
    }
  });
}

test('custom scrollbar tracks scrolling on every page in both themes and falls back when absent', async ({page}) => {
  for (const path of pages) {
    await page.goto(base + path);
    const root = page.locator('html');
    for (let i = 0; i < 2; i++) {
      await expect(root).toHaveCSS('scrollbar-width', 'none');
      await page.mouse.move(400, 300);
      await page.mouse.wheel(0, 10000);
      await expect.poll(() => page.locator('.progress').evaluate(el =>
        el.getBoundingClientRect().height / innerHeight)).toBeCloseTo(1, 2);
      await page.evaluate(() => scrollTo(0, 0));
      await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
      await page.locator('#theme').click();
    }
    await page.locator('.progress').evaluate(el => el.remove());
    await expect(root).toHaveCSS('scrollbar-width', 'auto');
  }
});

test('keyboard focus, skip link, work, navigation, and scroll progress', async ({page}) => {
  await page.goto('./');
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('.action')).toBeFocused();
  await expect(page.locator('.action')).toHaveCSS('outline-style','solid');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#work$/);
  await expect(page.locator('header')).toHaveClass(/floating/);
  for (const position of [0.5, 1, 0]) {
    await page.evaluate(ratio => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * ratio), position);
    await expect.poll(() => page.locator('.progress').evaluate(el => el.getBoundingClientRect().height / innerHeight)).toBeCloseTo(position, 2);
  }
  for (const id of ['about', 'contact', 'work']) {
    await page.locator('nav a[href$="#' + id + '"]').click();
    await expect(page.locator('#' + id)).toBeInViewport();
    await expect(page.locator('header')).toBeInViewport({ ratio: 1 });
  }
});

test('normal motion, native navigation, back and forward', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('./');
  await page.mouse.move(90, 100);
  await expect.poll(() => page.locator('.landscape').evaluate(e => e.style.translate)).not.toBe('');
  await page.locator('.action').click();
  await expect(page).toHaveURL(/#work$/);
  const selected = page.locator('.featured a');
  await selected.click();
  await expect(page).toHaveURL(new RegExp('/work/' + profile.featured + '/$'));
  await expect(page.locator('.project h1')).toBeInViewport();
  await page.goBack();
  await expect(page).toHaveURL(/#work$/);
  await expect(selected).toBeInViewport();
  await page.goForward();
  await page.locator('.back-link').first().click();
  await expect(page).toHaveURL(/#work$/);
});

test('reduced motion bypasses animation, smooth scroll and pointer response', async ({page}) => {
  await page.goto('./');
  await page.mouse.move(80,90);
  await expect(page.locator('html')).toHaveCSS('scroll-behavior','auto');
  await expect(page.locator('.landscape')).toHaveCSS('translate','none');
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test('storage restrictions still allow the theme to change', async ({page}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {get() {throw new Error('storage blocked');}});
  });
  await page.emulateMedia({colorScheme:'light'});
  await page.goto('./');
  await page.locator('#theme').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('project artwork transitions and scroll restoration', async ({page}) => {
  test.skip(projects.length < 2);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    window.addEventListener('pagereveal', event => {
      if ('viewTransition' in event && event.viewTransition) document.documentElement.dataset.transition = 'yes';
    });
  });
  await page.goto('./');
  const preview = page.locator('.gallery a').first();
  await preview.scrollIntoViewIfNeeded();
  const name = await preview.innerText();
  await preview.click();
  await expect(page.locator('.project h1')).toHaveText(name);
  await expect(page.locator('html')).toHaveAttribute('data-transition', 'yes');
  await page.goBack();
  await expect(preview).toBeInViewport();
});

test('homelab controls use keyboard and pointer', async ({page}) => {
  test.skip(!projects.includes('work/homelab/'));
  await page.goto('work/homelab/');
  await page.locator('label[for=service-0]').click();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#service-1')).toBeChecked();
  await expect(page.locator('#detail-1')).toBeVisible();
  await expect(page.locator('#detail-0')).toBeHidden();
  await page.locator('label[for=service-3]').click();
  await expect(page.locator('#detail-3')).toContainText('storage mount');
  await expect(page.locator('#detail-3')).toBeVisible();
});

test.describe('phone navigation', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: {width: 390, height: 844} });
  test('touch, theme, lazy images, and floating links', async ({page}) => {
    await page.goto('./');
    await page.locator('#theme').tap();
    await expect(page.locator('.landscape')).toHaveCSS('background-image', /dark-square.webp/);
    await page.locator('nav a').first().tap();
    for (const image of await page.locator('.preview img').all()) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    }
    await page.locator('nav a[href="#contact"]').tap();
    await expect(page.locator('.email')).toBeInViewport();
    await page.locator('.colophon a').tap();
    await expect(page.locator('h1')).toBeInViewport();
  });
});

test.describe('small touch screen without scripting', () => {
  test.use({javaScriptEnabled:false, hasTouch:true, viewport:{width:320,height:700}});
  test('standard links, readable content and native controls still work', async ({page}) => {
    await page.goto('./');
    await expect(page.locator('#theme')).toBeHidden();
    await expect(page.locator('html')).toHaveCSS('scrollbar-width', 'auto');
    await page.locator('.action').tap();
    await page.locator('.featured a').tap();
    await expect(page.locator('.prose')).toBeVisible();
    await page.locator('nav a').first().tap();
    await expect(page).toHaveURL(/#work$/);
    if (projects.includes('work/homelab/')) {
      await page.goto('work/homelab/');
      await page.locator('label[for=service-2]').tap();
      await expect(page.locator('#detail-2')).toBeVisible();
    }
  });
});

test('published text assets contain no private addresses, local paths or credentials', () => {
  const files = readdirSync('dist', {recursive:true, encoding:'utf8'});
  for (const file of files) {
    if (!/\.(html|xml|css|txt|js)$/.test(file)) continue;
    const text = readFileSync('dist/' + file, 'utf8');
    const match = text.match(/(?:localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(?:1[6-9]|2\d|3[01])\.\d+\.\d+|100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d+\.\d+|\.ts\.net\b|[A-Z]:[\\/]Users[\\/]|BEGIN [A-Z ]*PRIVATE KEY|discord\.com\/api\/webhooks|(?:api[_-]?key|password|token)\s*[:=])/i);
    expect(Boolean(match), file).toBe(false);
  }
});
