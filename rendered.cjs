const { chromium } = require('playwright')
;(async () => {
  const server = require('http')
    .createServer((req, res) => {
      let f = req.url === '/' ? 'index.html' : req.url.slice(1)
      if (!['game.js', 'world.js', 'story.js', 'three.js', 'index.html'].includes(f)) return res.end()
      res.setHeader('Content-Type', f.endsWith('js') ? 'application/javascript' : 'text/html')
      res.end(require('fs').readFileSync('dist/' + f))
    })
    .listen(8151, '127.0.0.1')
  let browser = await chromium.launch({
      headless: true,
      channel: 'chromium',
      args: ['--enable-gpu', '--use-angle=d3d11', '--disable-software-rasterizer'],
    }),
    page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
  page.on('pageerror', (e) => console.log(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text())
  })
  await page.goto('http://127.0.0.1:8151')
  await page.waitForTimeout(1100)
  await page.screenshot({ path: 'view.jpg' })
  await page.route('**/game.js', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body:
        require('fs')
          .readFileSync('dist/game.js', 'utf8')
          .replaceAll('requestAnimationFrame(frame)', 'void 0')
          .replace('r.render(scene, cam)', 'if(!window.fast)r.render(scene, cam)') +
        '\n' +
        require('fs').readFileSync('driver.js', 'utf8') +
        '\nframe(prev+60);window.fast=false;',
    }),
  )
  for (let route of [0, 1]) {
    await page.evaluate(() => {
      window.onpagehide = null
      localStorage.clear()
    })
    await page.reload()
    let result = await page.evaluate((i) => window.play(i), route)
    console.log(result)
    if (result.at(-1) !== ['poet', 'mila'][route]) throw Error('ending')
    await page.screenshot({ path: 'end' + route + '.jpg' })
  }

  await browser.close()
  server.close()
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
