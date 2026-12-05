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

test('terminal, public contact link, CV and 404 work without external services', async t => {
  const page = await openPage(t, { width: 1440, height: 900 });
  const input = page.getByRole('textbox', { name: 'Project command' });
  const output = page.getByRole('log', { name: 'Project terminal output' });
  await input.fill('ls');
  await input.press('Enter');
  assert.match(await output.textContent(), /FarmConnect/);
  assert.match(await output.textContent(), /PS2000 Interface/);
  await input.fill('cd farmconnect');
  await input.press('Enter');
  assert.equal(await output.locator('p').last().textContent(), 'FarmConnect');
  assert.equal(await page.getByRole('link', { name: 'Connect on LinkedIn' }).getAttribute('href'), linkedIn);

  const cv = await page.request.get(new URL(await page.getByRole('link', { name: /Download CV/ }).getAttribute('href'), origin).href);
  assert.equal(cv.status(), 200);
  assert.match(cv.headers()['content-type'], /^application\/pdf/);
  assert.equal((await cv.body()).toString('ascii', 0, 5), '%PDF-');
  assert.equal((await page.request.get(origin + '/missing-portfolio-test-page')).status(), 404);
});
