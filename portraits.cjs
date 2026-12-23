const { chromium } = require('playwright')
;(async () => {
  const server = require('http')
    .createServer((req, res) => {
      let f = req.url === '/' ? 'index.html' : req.url.slice(1)
      if (!['game.js', 'world.js', 'story.js', 'three.js', 'index.html'].includes(f)) return res.end()
      res.setHeader('Content-Type', f.endsWith('js') ? 'application/javascript' : 'text/html')
      res.end(require('fs').readFileSync('dist/' + f))
    })
    .listen(8157, '127.0.0.1')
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

  await page.setViewportSize({ width: 1120, height: 680 })
  await page.goto('http://127.0.0.1:8157')
  await page.waitForSelector('#pin:not(:empty)')
  await page.screenshot({ path: 'screenshots/new.jpg' })
  // Track actual displacement between two instants during each promenade.
  for (const [id, x, z, name, i] of [
    ['start', 21, -1, 'Joyce', 1],
    ['ledger', -21, -1, 'Svevo', 2],
    ['owner', 0, 28, 'Burton', 3],
  ]) {
    await page.evaluate(
      ({ id, x, z }) => {
        window.onpagehide = null
        localStorage.auto = JSON.stringify({ ...JSON.parse(localStorage.auto), id, x, z, t: 0 })
      },
      { id, x, z },
    )
    await page.reload()
    await page.waitForSelector('#pin:not(:empty)')
    const position = () =>
      page.evaluate(async (i) => {
        const { scene } = await import('/world.js')
        const npc = scene.children.find((m) => m.isGroup && m.userData.writer === i)
        if (!npc) throw new Error('No character in street')
        return npc.position.toArray()
      }, i)
    const start = await position()
    await page.waitForTimeout(i === 1 ? 3150 : i === 2 ? 2300 : 1600)
    const end = await position()
    const distance = Math.hypot(end[0] - start[0], end[2] - start[2])
    console.log(name, 'walked', distance.toFixed(2), 'm')
    if (distance < 0.4) throw Error('No walk cycle for ' + name)
    await page.screenshot({ path: 'screenshots/' + name + '-street.jpg', quality: 92 })
  }
  for (const [id, x, z, name] of [
    ['start', 18.5, -5, 'Joyce'],
    ['ledger', -23.85, -5, 'Svevo'],
    ['owner', -2, 24, 'Burton'],
  ]) {
    await page.evaluate(
      ({ id, x, z }) => {
        window.onpagehide = null
        localStorage.auto = JSON.stringify({ ...JSON.parse(localStorage.auto), id, x, z })
      },
      { id, x, z },
    )
    await page.reload()
    await page.waitForSelector('#pin[hidden]', { state: 'attached', timeout: 3000 })
    await page.keyboard.press('e')
    await page.waitForTimeout(300)
    await page.waitForSelector('dialog.stage figure')
    const title = await page.locator('figcaption').textContent()
    if (!title.includes(name)) throw Error(title)
    await page.screenshot({ path: 'screenshots/' + name + '.jpg', quality: 93 })
    if (id !== 'ledger') {
      await page.locator('dialog button').nth(1).click()
      const heading = await page.locator('dialog h2').textContent()
      if (heading !== (id === 'start' ? 'Ten years early' : 'The spirit of the law'))
        throw Error(heading)
      console.log(title, await page.locator('dialog h2').textContent())
    }
  }
  for (const [file, id, x, z, action] of [
    ['court', 'carry', 21, -34, true],
    ['dock', 'quay', -32, 44, false],
    ['dusk', 'carry', 20, -2, false],
    ['note', 'again', 18.5, -5, true],
  ]) {
    await page.evaluate(
      ({ id, x, z }) => {
        window.onpagehide = null
        localStorage.auto = JSON.stringify({
          ...JSON.parse(localStorage.auto),
          id,
          x,
          z,
          t: 4,
          safe: 24,
          heavy: id === 'carry',
        })
      },
      { id, x, z },
    )
    await page.reload()
    await page.waitForFunction(() => document.querySelector('#pin').textContent.length > 0)
    if (action) await page.keyboard.press('e')
    if (id === 'again') await page.locator('dialog button').first().click()
    await page.waitForTimeout(220)
    await page.screenshot({ path: 'screenshots/' + file + '.jpg', quality: 92 })
  }
  await browser.close()
  server.close()
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
