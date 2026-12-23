const { chromium } = require('playwright')
;(async () => {
  const server = require('http')
    .createServer((req, res) => {
      let f = req.url === '/' ? 'index.html' : req.url.slice(1)
      if (!['game.js', 'world.js', 'story.js', 'three.js', 'index.html'].includes(f)) return res.end()
      res.setHeader('Content-Type', f.endsWith('js') ? 'application/javascript' : 'text/html')
      res.end(require('fs').readFileSync('dist/' + f))
    })
    .listen(8153, '127.0.0.1')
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
  const network = await page.context().newCDPSession(page)
  await network.send('Network.enable')
  await network.send('Network.emulateNetworkConditions', {
    offline: false, latency: 40, downloadThroughput: 6250000, uploadThroughput: 6250000,
  })
  const launched = Date.now()
  await page.goto('http://127.0.0.1:8153')
  await page.waitForFunction(() => document.querySelector('#pin').textContent.length > 0)
  await page.keyboard.down('s')
  await page.waitForFunction(() => document.getElementById('title').hidden)
  await page.keyboard.up('s')
  console.log('Local HUD and keyboard response in ms', Date.now() - launched)
  for (const [title, id, x, z] of [
    ['Morning café','start',20,-2],
    ['Quay','quay',-32,44],
    ['Evening tramway','carry',10.5,3],
  ]) {
    if (id !== 'start') {
      await page.evaluate(({id, x, z}) => {
        window.onpagehide = null
        localStorage.auto = JSON.stringify({...JSON.parse(localStorage.auto), x,z,id,heavy:id==='carry',safe:30,t:5})
      }, {id,x,z})
      await page.reload()
    }
    await page.waitForTimeout(950)
    console.log(title, await page.evaluate(async () => {
      const gl = document.querySelector('body>canvas:not(#map)').getContext('webgl2')
      if (!gl) throw Error('No WebGL2')
      const name = gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
      if (!/NVIDIA|Radeon|Intel/i.test(name)||/swiftshader|basic render|software/i.test(name)) throw Error(name)
      const start = performance.now()
      let frames = 0
      while (performance.now() - start < 6000) {
        await new Promise(requestAnimationFrame)
        frames++
      }
      return [name, (frames * 1000) / (performance.now() - start)]
    }))
  }
  await browser.close()
  server.close()
})().catch((e) => {
  console.error(e)
  process.exit(1)
})

