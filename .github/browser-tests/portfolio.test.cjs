const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { resolve } = require('node:path');
const { after, before, test } = require('node:test');
const { setTimeout: delay } = require('node:timers/promises');
const { chromium } = require('playwright');

const root = resolve(__dirname, '..', '..');
const origin = 'http://127.0.0.1:5219';
const linkedIn = 'https://www.linkedin.com/in/ognjen-drazic-b4b68b353';
let app;
let browser;

before(async () => {
  const dll = resolve(root, 'bin/Debug/net10.0/OgnjenDrazic.Web.dll');
  app = spawn(process.env.PORTFOLIO_DOTNET || 'dotnet', [dll, '--urls', origin], {
    cwd: root,
    env: { ...process.env, ASPNETCORE_ENVIRONMENT: 'Development' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let log = '';
  let startError;
  app.on('error', error => { startError = error; });
  for (const stream of [app.stdout, app.stderr]) {
    stream.on('data', text => { log = (log + text).slice(-4000); });
  }

  for (let attempt = 0; attempt < 60; attempt++) {
    if (startError) throw startError;
    if (app.exitCode !== null) break;
    const response = await fetch(origin, { signal: AbortSignal.timeout(500) }).catch(() => null);
    if (response?.ok && (await response.text()).includes('id="work"')) {
      const executablePath = process.env.PORTFOLIO_CHROMIUM;
      browser = await chromium.launch(executablePath ? { executablePath } : {});
      return;
    }
    await delay(250);
  }
  throw new Error('The built portfolio did not start. Run dotnet build first.\n' + log);
});

after(async () => {
  try {
    await browser?.close();
  } finally {
    app?.kill();
  }
});

async function openPage(t, viewport, isMobile = false) {
  const page = await browser.newPage({ viewport, isMobile, hasTouch: isMobile, reducedMotion: 'reduce' });
  t.after(() => page.close());
  assert.equal((await page.goto(origin, { waitUntil: 'networkidle' })).status(), 200);
  return page;
}

test('desktop projects fit without horizontal scrolling', async t => {
  const page = await openPage(t, { width: 1440, height: 900 });
  const rail = page.locator('[data-project-rail]');
  assert.ok(await rail.getByRole('heading', { name: 'FarmConnect', exact: true }).isVisible());
  assert.ok(await rail.getByRole('heading', { name: 'PS2000 Interface', exact: true }).isVisible());
  assert.equal(await page.getByRole('button', { name: 'Next project' }).count(), 0);
  assert.ok(await rail.evaluate(element => {
    const frame = element.getBoundingClientRect();
    return element.scrollWidth <= element.clientWidth + 2
      && [...element.children].every(card => {
        const box = card.getBoundingClientRect();
        return box.left >= frame.left - 1 && box.right <= frame.right + 1;
      });
  }));
});

test('tablet links stay below the header when reverse tabbing', async t => {
  const page = await openPage(t, { width: 768, height: 900 });
  const links = page.locator('[data-project-rail] .project-link');
  const count = await links.count();
  assert.ok(count >= 2);
  // Enter the project list from below with a real keyboard sequence.
  await page.getByRole('link', { name: 'Connect on LinkedIn' }).focus();
  for (let index = count - 1; index >= 0; index--) {
    await page.keyboard.press('Shift+Tab');
    const position = await links.nth(index).evaluate(link => {
      const bounds = link.getBoundingClientRect();
      const header = document.querySelector('[data-site-header]').getBoundingClientRect();
      return { focused: document.activeElement === link, gap: bounds.top - header.bottom };
    });
    assert.ok(position.focused, 'Expected the project link to receive keyboard focus');
    assert.ok(position.gap >= 0, 'Sticky header must not cover the focused link');
  }
});

test('mobile menu navigates to Work and arrows can reach the last card', async t => {
  const page = await openPage(t, { width: 390, height: 844 }, true);
  const menu = page.getByRole('button', { name: 'Menu' });
  await menu.click();
  assert.equal(await menu.getAttribute('aria-expanded'), 'true');
  await page.keyboard.press('Escape');
  assert.equal(await menu.getAttribute('aria-expanded'), 'false');

  await menu.click();
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Work', exact: true }).click();
  await page.waitForURL(origin + '/#work');
  assert.equal(await menu.getAttribute('aria-expanded'), 'false');
  const next = page.getByRole('button', { name: 'Next project' });
  const rail = page.locator('[data-project-rail]');
  const count = await rail.locator('[data-project]').count();
  for (let index = 1; index < count; index++) await next.click();
  await page.waitForFunction(() => document.querySelector('[data-project-next]').getAttribute('aria-disabled') === 'true');
  assert.ok(await rail.evaluate(element => element.scrollLeft > 0));
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
});

test('scattered hero logos and the contact box stay usable across screen sizes', async t => {
  for (const width of [320, 390, 768, 880, 1024, 1440]) {
    const page = await openPage(t, { width, height: 900 }, width < 689);
    const tools = page.getByRole('region', { name: 'Tools I use' });
    assert.equal(await tools.count(), 1);
    assert.equal(await tools.getByRole('listitem').count(), 11);
    for (const name of ['JavaScript', 'TypeScript', 'C', 'C++', 'C#', 'React Native']) {
      assert.equal(await tools.getByRole('img', { name, exact: true }).count(), 1);
    }
    assert.equal(await page.getByRole('region', { name: 'Project terminal' }).count(), 0);
    assert.equal(await tools.locator('img').count(), 10);
    await tools.locator('img').evaluateAll(images => Promise.all(images.map(image => image.decode())));
    assert.equal(await tools.getByRole('link', { name: 'Zephyr RTOS' }).getAttribute('href'), 'https://zephyrproject.org/');
    const contact = page.getByRole('region', { name: 'Get in touch' });
    assert.equal(await contact.getByRole('link', { name: 'Connect on LinkedIn' }).getAttribute('href'), linkedIn);
    const layout = await page.evaluate(() => {
      const intro = document.querySelector('.intro').getBoundingClientRect();
      const tools = document.querySelector('.tools-panel').getBoundingClientRect();
      const items = Array.from(document.querySelectorAll('.tool-item'));
      const marks = items.map(item => item.getBoundingClientRect());
      const isGrid = getComputedStyle(document.querySelector('.tool-scatter')).display === 'grid';
      const tilted = items.some(item => getComputedStyle(item).transform.split(',').length === 6
        && Math.abs(Number(getComputedStyle(item).transform.split(',')[1])) > .01);
      const unboxed = [document.querySelector('.tools-panel'), ...items].every(element => {
        const style = getComputedStyle(element);
        return style.backgroundColor === 'rgba(0, 0, 0, 0)' && style.borderTopWidth === '0px';
      });
      const fit = marks.every(mark => mark.left >= tools.left && mark.right <= tools.right
        && mark.top >= tools.top && mark.bottom <= tools.bottom);
      const overlap = marks.some((mark, index) => marks.slice(index + 1).some(other =>
        mark.left < other.right && mark.right > other.left && mark.top < other.bottom && mark.bottom > other.top));
      const about = document.querySelector('#about .section-heading').getBoundingClientRect();
      const contact = document.querySelector('.contact-panel').getBoundingClientRect();
      return {
        noOverflow: document.documentElement.scrollWidth === innerWidth,
        unboxed, fit, overlap, isGrid, tilted,
        toolsAside: tools.left >= intro.right,
        toolsBelow: tools.top >= intro.bottom,
        contactAside: contact.left >= about.right,
        contactBelow: contact.top >= about.bottom,
      };
    });
    assert.ok(layout.noOverflow, `Horizontal overflow at ${width}px`);
    assert.ok(layout.unboxed && layout.fit && !layout.overlap, `Logo layout at ${width}px: ${JSON.stringify(layout)}`);
    assert.equal(layout.isGrid, width <= 688);
    assert.equal(layout.tilted, width > 688);
    assert.ok(width >= 865 ? layout.toolsAside : layout.toolsBelow);
    assert.ok(width > 688 ? layout.contactAside : layout.contactBelow);
  }
});

test('CV and 404 work without external services', async t => {
  const page = await openPage(t, { width: 1440, height: 900 });
  const cv = await page.request.get(new URL(await page.getByRole('link', { name: /Download CV/ }).getAttribute('href'), origin).href);
  assert.equal(cv.status(), 200);
  assert.match(cv.headers()['content-type'], /^application\/pdf/);
  assert.equal((await cv.body()).toString('ascii', 0, 5), '%PDF-');
  assert.equal((await page.request.get(origin + '/missing-portfolio-test-page')).status(), 404);
});
