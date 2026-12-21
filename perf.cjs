const {chromium}=require('playwright');
(async()=>{
const server=require('http').createServer((req,res)=>{let f=req.url==='/'?'index.html':req.url.slice(1);if(!['game.js','world.js','story.js','three.js','index.html'].includes(f))return res.end();res.setHeader('Content-Type',f.endsWith('js')?'application/javascript':'text/html');res.end(require('fs').readFileSync('dist/'+f))}).listen(8153,'127.0.0.1');let browser=await chromium.launch({headless:true,channel:'chromium',args:['--enable-gpu','--use-angle=d3d11','--disable-software-rasterizer']}),page=await browser.newPage({viewport:{width:1920,height:1080}})
page.on('pageerror',e=>console.log(e.message));page.on('console',m=>{if(m.type()==='error')console.log(m.text())})
await page.goto('http://127.0.0.1:8153');await page.waitForTimeout(1100)
await page.screenshot({path:'gpu.jpg'})
console.log(await page.evaluate(async()=>{let gl=document.querySelector('body>canvas:not(#map)').getContext('webgl2');if(!gl)return 'No hardware';let name=gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);if(/swiftshader|basic render/i.test(name))return name;let start=performance.now(),i=0;while(performance.now()-start<4000){await new Promise(requestAnimationFrame);i++}return [name,i*1000/(performance.now()-start)]}));await browser.close();server.close();})().catch(e=>{console.error(e);process.exit(1)})
