import * as T from './three.js'
export const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(48, 1, 0.1, 180),
  r = new T.WebGLRenderer({ antialias: true })
document.body.append(r.domElement)
onresize = () => {
  cam.aspect = innerWidth / innerHeight
  cam.updateProjectionMatrix()
  r.setSize(innerWidth, innerHeight)
}
onresize()
scene.background = new T.Color(0xffeac1)
scene.fog = new T.FogExp2(0xf7dcc0, 0.03)
const hemi = new T.HemisphereLight(0xfff4ff, 0xeabaae, 1.42)
scene.add(hemi)
const sun = new T.DirectionalLight(0xffe4b2, 2.5)
sun.position.set(-54, 64, 32)
scene.add(sun)
r.shadowMap.enabled = true
r.shadowMap.type = T.PCFSoftShadowMap
sun.castShadow = true
Object.assign(sun.shadow.camera, { left: -72, right: 72, top: 76, bottom: -76, near: 1, far: 190 })
sun.shadow.mapSize.set(4096, 4096)
sun.shadow.normalBias = 0.029
sun.shadow.bias = -0.00013
sun.shadow.autoUpdate = false
sun.shadow.needsUpdate = true
const cube = new T.BoxGeometry(),
  ball = new T.SphereGeometry(1, 16, 12),
  tube = new T.CylinderGeometry(1, 1, 1, 20),
  ink = 0x182539,
  gold = 0xefaa38,
  cream = 0xffe4af,
  red = 0xbb3424,
  wood = 0x824036
function group(parent = scene, x = 0, y = 0, z = 0) {
  let g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}
let town = group(),
  mats = {},
  streets = []
function shape(g, c, x, y, z, a, b, d, geo = cube) {
  let m = new T.Mesh(geo, (mats[c] ??= new T.MeshStandardMaterial({ color: c })))
  g.add(m)
  m.position.set(x, y, z)
  m.scale.set(a, b, d)
  return m
}
const oval = (...args) => shape(...args, ball),
  cyl = (...args) => shape(...args, tube)
function sign(g, s, x, y, z, w, h, bg = '#173440') {
  let canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 128
  let c = canvas.getContext('2d')
  c.fillStyle = bg
  c.fillRect(0, 0, 768, 128)
  c.strokeStyle = c.fillStyle = '#ffdf94'
  c.lineWidth = 5
  c.strokeRect(7, 7, 754, 114)
  c.textAlign = 'center'
  c.font = 'bold 76px Georgia'
  c.fillText(s, 384, 91, 726)
  let map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  let m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }))
  g.add(m)
  m.position.set(x, y, z)
  return m
}
let ground = document.createElement('canvas')
ground.width = ground.height = 1024
let ctx = ground.getContext('2d')
ctx.fillStyle = '#635653'
ctx.fillRect(0, 0, 1024, 1024)
for (let j = 0; j < 16; j++)
  for (let i = -1; i < 8; i++) {
    let x = i * 128 + (j % 2) * 64,
      y = j * 64
    ctx.fillStyle = ['#b9a595', '#b09b8c', '#b0a196', '#c4afa0'][Math.floor(Math.random() * 4)]
    ctx.beginPath()
    ctx.roundRect(x, y, 126, 62, Math.random() * 6 + 3)
    ctx.fill()
    ctx.fillStyle = '#ffffff44'
    ctx.fillRect(x + 6, y, 114, 3)
    for (let k = 0; k < 300; k++) {
      ctx.fillStyle = Math.random() > 0.5 ? '#542e2718' : '#fffbee25'
      ctx.fillRect(x + Math.random() * 126, y + Math.random() * 62, Math.random() * 4, 2)
    }
  }
let map = new T.CanvasTexture(ground)
map.colorSpace = T.SRGBColorSpace
map.wrapS = map.wrapT = T.RepeatWrapping
map.repeat.set(12, 12)
map.anisotropy = 8
let street = new T.Mesh(new T.PlaneGeometry(96, 96), new T.MeshStandardMaterial({ map }))
street.rotation.x = -Math.PI / 2
street.receiveShadow = true
street.position.x = 12
scene.add(street)

export let blocks = []
const shops = [
  'POSTA',
  'LIBRERIA',
  'MONTE • PEGNI',
  'K.K. POLIZEI',
  'FARMACIA',
  'BIRRA',
  'TELEGRAFO',
  'MODA',
  'CAFFÈ S. MARCO',
  'PANE',
  'LLOYD',
  'EDICOLA',
  'VIAGGI',
  'TABACCHI',
  'PANE',
]
const trim = [0x794366, 0xb13828, 0x294668, 0x14645e, 0xa64722]
function brush(w, h, fn) {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  fn(el.getContext('2d'), w, h)
  let tex = new T.CanvasTexture(el)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
function print(g, map, x, y, z, w, h, lit = true) {
  let mat = lit
    ? new T.MeshStandardMaterial({ map, transparent: true, roughness: 0.92 })
    : new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
  let m = new T.Mesh(new T.PlaneGeometry(w, h), mat)
  m.position.set(x, y, z)
  g.add(m)
  m.receiveShadow = lit
  return m
}
const bulbs = [],
  illuminated = [],
  paperWindows = []
const glow = brush(128, 128, (c) => {
  let f = c.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (let [n, v] of [
    [0, '#fffac3'],
    [0.13, '#ffdf97ea'],
    [0.24, '#ffb94a75'],
    [0.55, '#fa83342b'],
    [1, '#fba93500'],
  ])
    f.addColorStop(n, v)
  c.fillStyle = f
  c.fillRect(0, 0, 128, 128)
})
function gaslight(g, x, z) {
  let halo = new T.Sprite(
    new T.SpriteMaterial({ map: glow, blending: T.AdditiveBlending, depthWrite: false }),
  )
  halo.position.set(x, 3.34, z + 0.32)
  halo.scale.set(3.21, 3.21, 1)
  g.add(halo)
  let pool = print(g, glow, x, 0.081, z + 0.68, 9.2, 7.7, false)
  pool.rotation.x = -Math.PI / 2
  pool.material.blending = T.AdditiveBlending
  bulbs.push(halo, pool)
}
let lastNight
export function twilight(night) {
  if (night === lastNight) return
  lastNight = night
  for (let m of bulbs) m.material.opacity = night ? (m.isSprite ? 0.88 : 0.47) : 0.1
  for (let m of illuminated) m.material.emissive.setHex(night ? 0xfb9935 : 0x19100a)
  for (let m of paperWindows) {
    m.material.emissiveMap = m.material.map
    m.material.emissive.setHex(night ? 0xffde96 : 0x251607)
  }
  scene.fog.color.setHex(night ? 0x655575 : 0xf7dcc0)
  scene.background.copy(scene.fog.color)
  hemi.color.setHex(night ? 0xc0c5ff : 0xfff4ff)
  hemi.groundColor.setHex(night ? 0x906a7c : 0xeabaae)
  hemi.intensity = night ? 1.15 : 1.42
  sun.intensity = night ? 1.54 : 2.5
  sun.color.setHex(night ? 0xffaf83 : 0xffe4b2)
  waterfront.material.uniforms.evening.value = night ? 1 : 0
}

const shade = brush(128, 128, (c) => {
  let f = c.createRadialGradient(64, 64, 0, 64, 64, 64)
  f.addColorStop(0, '#221629cf')
  f.addColorStop(0.48, '#311b31a0')
  f.addColorStop(1, '#29223b00')
  c.fillStyle = f
  c.fillRect(0, 0, 128, 128)
})
function contact(g) {
  let m = print(g, shade, 0.18, 0.067, -0.08, 2.15, 1.24, false)
  m.rotation.x = -Math.PI / 2
}
function rod(g, color, from, to, width = 0.026) {
  let a = new T.Vector3(...from),
    b = new T.Vector3(...to),
    v = b.clone().sub(a)
  let m = cyl(g, color, ...a.lerp(b, 0.5).toArray(), width, v.length(), width)
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())
  return m
}
const stamps = [
  '✦',
  'LIBRI',
  'III',
  'K. K.',
  '✚',
  '•',
  'POSTE',
  'MODA',
  'C S M',
  'FORNO',
  '✦',
  'NOTIZIE',
  'VIAGGI',
  'T',
  'PANE',
]
function windowpanes(n) {
  return brush(384, 512, (c, w, h) => {
    let tint = c.createLinearGradient(0, 0, 0, h)
    tint.addColorStop(0, '#1e2634')
    tint.addColorStop(0.38, '#524443')
    tint.addColorStop(0.67, n === 8 ? '#c57a3c' : '#856451')
    tint.addColorStop(1, '#251e28')
    c.fillStyle = tint
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 3; i++) {
      c.fillStyle = '#271d23'
      c.fillRect(i * 153 + 37, 280, 12, 134)
      c.fillRect(i * 153 + 5, 278, 79, 7)
      if ([8, 9, 14].includes(n)) {
        c.fillStyle = '#ffd492'
        c.beginPath()
        c.ellipse(46 + i * 153, 265, 29, 12, 0.06, 0, Math.PI * 2)
        c.fill()
      } else
        for (let j = 0; j < 6; j++) {
          c.fillStyle = ['#9d4839', '#ad794e', '#293b45'][j % 3]
          c.fillRect(i * 153 + j * 13 + 7, 238 + (j % 3) * 6, 11, 40 - (j % 3) * 6)
        }
    }
    let glow = c.createRadialGradient(192, 109, 2, 192, 109, 134)
    glow.addColorStop(0, '#ffefad')
    glow.addColorStop(0.14, '#ffc560bb')
    glow.addColorStop(1, '#ffab3200')
    c.fillStyle = glow
    c.fillRect(0, 0, w, 300)
    c.fillStyle = '#2c2028'
    c.fillRect(189, 0, 6, 95)
    c.beginPath()
    c.ellipse(192, 96, 42, 21, 0, Math.PI, 2 * Math.PI)
    c.fill()
    for (let a of [0, 1]) {
      c.save()
      if (a) {
        c.translate(w, 0)
        c.scale(-1, 1)
      }
      for (let i = 0; i < 8; i++) {
        c.fillStyle = ['#752929', '#c05336', '#873330', '#ab452d'][i % 4]
        c.beginPath()
        c.moveTo(0, 0)
        c.lineTo(177 - i * 19, 0)
        c.quadraticCurveTo(128 - i * 14, 190, 36 - i * 4, 256)
        c.lineTo(101 - i * 12, 417)
        c.lineTo(0, 417)
        c.fill()
      }
      c.fillStyle = '#e0aa53'
      c.fillRect(0, 250, 42, 13)
      c.restore()
    }
    c.fillStyle = '#e8fcff18'
    c.beginPath()
    c.moveTo(0, 207)
    c.lineTo(w, 10)
    c.lineTo(w, 117)
    c.lineTo(0, 314)
    c.fill()
    c.fillStyle = '#ffdf95'
    c.textAlign = 'center'
    c.font = 'bold 44px Georgia'
    c.fillText(stamps[n], 192, 210, 218)
    c.fillStyle = '#252330'
    c.fillRect(0, 408, w, 104)
    c.fillRect(0, 0, w, 12)
    c.strokeStyle = '#d69854'
    c.lineWidth = 3
    c.strokeRect(17, 424, 350, 68)
    c.strokeRect(6, 6, 372, 498)
  })
}
function front(g, n, h) {
  const glaze = windowpanes(n),
    c = trim[n % 5]
  for (let i of [-5, -2.5, 2.5, 5]) {
    paperWindows.push(print(g, glaze, i, 1.29, 5.26, 2, 2.54))
    for (let a of [-1, 1]) shape(g, c, i + a * 1.05, 1.28, 5.28, 0.14, 2.6, 0.16)
  }
  for (let a of [-1, 1]) {
    shape(g, 0x381f25, a * 0.44, 1.29, 5.24, 0.82, 2.59, 0.11)
    shape(g, 0x365061, a * 0.44, 1.56, 5.32, 0.68, 1.77, 0.08)
    for (let y of [0.42, 1.42, 2.05]) shape(g, wood, a * 0.44, y, 5.39, 0.75, 0.064, 0.1)
    oval(g, gold, a * 0.14, 1.19, 5.46, 0.061, 0.1, 0.078)
    for (let j = 0; j < 3; j++) {
      let u = group(g, a * (2.8 + j * 0.64), 5.04, 6.13)
      cyl(u, wood, 0, 0, 0, 0.22, 0.34, 0.21)
      for (let k = -1; k <= 1; k++)
        oval(u, k === 0 ? 0x314e35 : 0x44664a, k * 0.11, 0.29, 0, 0.15, 0.22, 0.14).rotation.z =
          -k * 0.58
      oval(u, red, 0.12, 0.52, 0.08, 0.095, 0.099, 0.095)
      oval(u, gold, -0.12, 0.45, 0.09, 0.079, 0.079, 0.079)
    }
    if (n === 8 || n === 9 || n === 14) {
      // Bistro tables, bentwood chairs and tiny cups.
      let t = group(g, 4.38 * a, 0, 6.37)
      cyl(t, ink, 0, 0.44, 0, 0.063, 0.84, 0.063)
      cyl(t, ink, 0, 0.09, 0, 0.34, 0.09, 0.34)
      cyl(t, cream, 0, 0.9, 0, 0.55, 0.1, 0.55)
      cyl(t, wood, 0.1, 1, 0, 0.18, 0.03, 0.18)
      cyl(t, cream, 0.1, 1.08, 0, 0.09, 0.14, 0.09)
      cyl(t, wood, 0.1, 1.155, 0, 0.077, 0.01, 0.077)
      for (let s of [-1, 1]) {
        let q = group(t, s * 0.82, 0, 0)
        cyl(q, wood, 0, 0.49, 0, 0.29, 0.075, 0.29)
        for (let k of [-1, 1])
          for (let l of [-1, 1])
            cyl(q, wood, k * 0.17, k === s ? 0.65 : 0.25, l * 0.18, 0.033, k === s ? 1.19 : 0.5, 0.033)
        shape(q, wood, s * 0.17, 1.2, 0, 0.065, 0.14, 0.46)
      }
    } else {
      cyl(g, wood, a * 5.62, 0.37, 6.2, 0.38, 0.63, 0.38)
      for (let i = 0; i < 9; i++)
        oval(
          g,
          i % 3 ? 0x294c3b : 0x56704a,
          a * 5.62 + 0.2 * Math.sin(i * 4),
          0.98 + i * 0.052,
          6.2 + 0.21 * Math.cos(i * 4),
          0.28,
          0.51,
          0.25,
        ).rotation.z = Math.sin(i) * 0.37
    }
    for (let j = 0; j < 3; j++) {
      let x = a * 6.64,
        y = 1.33 + j * 2.91
      for (let t of [-1, 1]) shape(g, c, x, y, t * 1.21, 0.1, 2.17, 0.69)
    }
    // Illustrated advertising placards at the street corners
    let ad = brush(256, 384, (b, w, h) => {
      let paper = ['#ffd883', '#f7dcb3', '#94c6bd'][n % 3],
        dark = ['#952d23', '#214443', '#17304a'][n % 3]
      b.fillStyle = paper
      b.fillRect(0, 0, w, h)
      b.strokeStyle = b.fillStyle = dark
      b.lineWidth = 9
      b.strokeRect(8, 8, 240, 368)
      b.font = 'bold 54px Georgia'
      b.textAlign = 'center'
      b.fillText(['LLOYD', 'OPERA', 'TRIESTE'][n % 3], 128, 68, 216)
      b.beginPath()
      b.arc(128, 172, 79, 0, 7)
      b.fill()
      b.fillStyle = paper
      b.font = '116px Georgia'
      b.fillText(['⚓', '♫', '✶'][n % 3], 128, 209)
      b.fillStyle = dark
      b.font = 'bold 26px Georgia'
      b.fillText(['ADRIATICO', 'TEATRO VERDI', 'IL PICCOLO'][n % 3], 128, 291, 216)
      b.fillRect(30, 305, 196, 3)
      b.fillText('MCMIV', 128, 346)
    })
    print(g, ad, a * 6.96, 1.73, 3.41, 1.61, 2.41).rotation.y = (a * Math.PI) / 2
  }
  // Pediments and dark shutters distinguish rooflines
  for (let x of [-5, -2.5, 0, 2.5, 5]) {
    for (let s of [-1, 1])
      shape(g, cream, x + s * 0.49, 6.98, 5.24, 1.12, 0.14, 0.39).rotation.z = -s * 0.31
    if (n % 2 === 0) for (let s of [-1, 1]) shape(g, c, x + s * 1, 5.72, 5.14, 0.36, 2.16, 0.14)
  }
  if (n === 2)
    for (let k = -1; k <= 1; k++) {
      rod(g, ink, [k * 0.42, 4.45, 6.6], [k * 0.5, 3.77 - Math.abs(k) * 0.17, 6.88])
      oval(g, gold, k * 0.5, 3.58 - Math.abs(k) * 0.17, 6.88, 0.23, 0.23, 0.23)
    }
  if (n === 3 || n === 8 || n === 11) {
    let disk = brush(256, 256, (b) => {
      b.translate(128, 128)
      b.fillStyle = '#ffe4af'
      b.strokeStyle = '#172e38'
      b.lineWidth = 18
      b.beginPath()
      b.arc(0, 0, 117, 0, 7)
      b.fill()
      b.stroke()
      b.fillStyle = b.strokeStyle
      for (let j = 0; j < 12; j++) {
        b.rotate(Math.PI / 6)
        b.fillRect(-3, -100, 6, 16)
      }
      b.lineWidth = 9
      b.beginPath()
      b.moveTo(-50, -35)
      b.lineTo(0, 0)
      b.lineTo(10, -81)
      b.stroke()
    })
    print(g, disk, 0, 5.95, 6.41, 1.65, 1.65)
  }
}

function harbour() {
  const water = new T.Mesh(
    new T.PlaneGeometry(260, 260),
    new T.ShaderMaterial({
      uniforms: { clock: { value: 0 }, evening: { value: 0 } },
      vertexShader:
        'varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}',
      fragmentShader: `varying vec3 v;uniform float clock;uniform float evening;
 void main(){vec2 a=v.xz;float t=clock;
 float b=sin(a.y*20.+t*2.+sin(a.x*4.+t))*sin(a.x*1.6-a.y*11.+t);
 float f=.5+.5*sin(a.y*8.+b*2.5+t+sin(a.x*3.+t));
 vec3 col=mix(vec3(.021,.125,.18),vec3(.077,.37,.405),f*.64+.29*b+.2);
 col+=vec3(.54,.46,.28)*smoothstep(.78,.97,b);
 col=mix(col,vec3(.93,.78,.61),smoothstep(10.,56.,distance(cameraPosition,v)));
 col=mix(col,col*vec3(.43,.32,.56)+vec3(.43,.22,.09)*max(0.,sin(a.y*1.13+b))*smoothstep(.3,.9,f),evening);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`,
    }),
  )
  water.rotation.x = -Math.PI / 2
  water.position.y = -0.4
  scene.add(water)
  shape(town, 0x866651, -35.9, -0.5, 0, 0.35, 1, 96)
  for (let i = -12; i <= 12; i++) {
    let z = 4 * i
    shape(town, cream, -35.72, 0, z, 0.49, 0.17, 3.97)
    cyl(town, ink, -35.5, 0.34, z, 0.19, 0.68, 0.19)
    cyl(town, ink, -35.5, 0.68, z, 0.27, 0.14, 0.27)
    if (i % 2 === 0) rod(town, wood, [-35.5, 0.52, z], [-39, 0.64, z + 3], 0.043)
  }
  for (let i = -3; i <= 3; i++) {
    let b = group(town, -39.8, 0, i * 14 + 2)
    oval(b, ink, 0, 0.12, 0, 2.13, 1.24, 6.72)
    oval(b, wood, 0, 0.7, 0, 2.08, 0.53, 6.38)
    for (let x of [-1.72, 1.72]) {
      shape(b, cream, x, 0.87, 0, 0.17, 0.11, 6.44)
      for (let z of [-3, -1.5, 0, 1.5, 3]) {
        oval(b, ink, x * 1.1, 0.55, z, 0.12, 0.18, 0.18)
        oval(b, gold, x * 1.15, 0.55, z, 0.05, 0.12, 0.12)
      }
    }
    shape(b, cream, 0, 1.67, 2, 2.41, 1.27, 2.86)
    shape(b, wood, 0, 2.34, 2, 2.82, 0.17, 3.14)
    for (let z of [1, 2, 3]) shape(b, ink, 1.22, 1.87, z, 0.05, 0.47, 0.74)
    cyl(b, wood, 0, 6, -1, 0.107, 11, 0.107)
    for (let y of [4, 7, 9]) {
      rod(b, wood, [-1.91, y, -2.7], [1.91, y, 0.7], 0.068)
      oval(b, cream, 0, y - 0.25, -1, 2.48, 0.35, 0.32).rotation.y = -0.729
    }
    for (let z of [-5, 5])
      for (let x of [-1.42, 1.42])
        for (let k = 0; k < 3; k++) rod(b, ink, [x, 0.67, z - 0.36 * k], [0, 10 - k * 0.9, -1], 0.026)
    for (let k = -2; k <= 2; k++) {
      rod(b, wood, [1.68, 1, k], [1.68, 1.47, k], 0.04)
    }
    rod(b, wood, [1.68, 1.47, -2], [1.68, 1.47, 2], 0.035)
    shape(b, red, 0.84, 10.7, -1, 1.7, 0.74, 0.04)
    shape(b, cream, 0.84, 10.7, -1.025, 1.7, 0.24, 0.065)
  }
  for (let i of [-4, -2, 0, 2, 5]) {
    let x = i * 8.4,
      b = group(town, x, 0, 36 + Math.cos(i) * 2)
    for (let j = 0; j < 3; j++) {
      let q = group(b, (j - 1) * 1.32, 0.61, (j % 2) * 0.35)
      shape(q, 0xa6663e, 0, 0, 0, 1.23, 1.2, 1.18)
      for (let a of [-1, 1]) {
        shape(q, wood, a * 0.51, 0, 0, 0.1, 1.26, 1.24)
        shape(q, wood, 0, a * 0.51, 0.6, 1.2, 0.09, 0.09)
      }
      shape(q, 0xca8955, 0, 0, 0.61, 1.45, 0.108, 0.06).rotation.z = 0.75
    }
    blocks.push([x, 36 + Math.cos(i) * 2, 2.37, 1.24])
    cyl(b, wood, 0, 1.93, 0, 0.5, 1.46, 0.5)
    for (let y of [1.4, 2.4]) cyl(b, ink, 0, y, 0, 0.51, 0.13, 0.51)
  }
  return water
}

const waterfront = harbour()
let n = 0
for (let z of [-43, -15, 13, 40])
  for (let x of [-42, -21, 0, 21, 42]) {
    if (x === -42 || z === 40) {
      n++
      continue
    }
    let g = group(town, x, 0, z),
      h = 10 + (n % 3) * 2,
      w = 13
    streets.push(g)
    blocks.push([x, z])
    shape(
      g,
      [0xd28a64, 0xf1c57f, 0x94b5ac, 0xe49d84, 0xe6c799][(n + Math.floor(n / 5)) % 5],
      0,
      h / 2,
      0,
      w,
      h,
      10,
    )
    front(g, n, h)
    for (let y of [0.3, 3.9, h - 0.5, h]) shape(g, cream, 0, y, 0, w + 0.6, 0.28, 10.5)
    shape(g, wood, 0, h + 0.5, 0, 13.2, 1, 10)
    for (let i of [-5, -2.5, 0, 2.5, 5]) {
      for (let y = 5.7; y < h - 1; y += 2.7) {
        shape(g, cream, i, y, 5, 1.65, 2.35, 0.26)
        shape(g, ink, i, y, 5.16, 1.35, 2, 0.1)
        for (let a of [-0.3, 0.3]) {
          let pane = shape(g, 0x57707a, i + a, y, 5.23, 0.51, 1.8, 0.05)
          if ((n + i * 2 + Math.round(y)) % 3 === 0) {
            pane.material = pane.material.clone()
            pane.userData.lit = true
            illuminated.push(pane)
          }
        }
        shape(g, cream, i, y + 0.4, 5.28, 1.4, 0.09, 0.08)
        shape(g, cream, i, y - 1.15, 5.2, 1.9, 0.18, 0.5)
        shape(g, cream, i, y + 1.2, 5.1, 1.85, 0.16, 0.4)
      }
      shape(g, ink, i, 1.32, 5.05, 2.14, 2.65, 0.15)
      shape(g, i ? 0x446171 : wood, i, 1.25, 5.16, 1.92, 2.45, 0.08)
      shape(g, gold, i, 1.2, 5.22, 0.06, 2.35, 0.05)
      shape(g, cream, i + 1.22, 1.46, 5.06, 0.32, 2.91, 0.5)
    }
    for (let side of [-1, 1])
      for (let dz of [-3, 0, 3])
        for (let y = 2; y < h - 1; y += 3) {
          shape(g, cream, side * 6.51, y, dz, 0.22, 2.4, 1.77)
          shape(g, ink, side * 6.65, y, dz, 0.1, 2, 1.45)
          shape(g, cream, side * 6.73, y, dz, 0.1, 0.1, 1.45)
        }
    sign(g, shops[n], 0, 3.37, 5.35, 7, 0.9, n % 2 ? '#783029' : '#173440')
    for (let i = -10; i <= 10; i++) {
      let c = i % 2 ? cream : trim[n % 5]
      shape(g, c, i * 0.6, 2.77, 5.81, 0.61, 0.11, 1.6).rotation.x = 0.32
      oval(g, c, i * 0.6, 2.5, 6.54, 0.31, 0.21, 0.07)
    }
    for (let i of [-6, 6]) {
      let l = group(g, i, 0, 7)
      cyl(l, ink, 0, 1.55, 0, 0.063, 3.1, 0.063)
      cyl(l, ink, 0, 0.33, 0, 0.17, 0.66, 0.17)
      const bulb = oval(l, cream, 0, 3.35, 0, 0.26, 0.41, 0.26)
      bulb.material = bulb.material.clone()
      bulb.userData.lit = true
      illuminated.push(bulb)
      gaslight(g, i, 7)
      for (let k of [-1, 1]) rod(l, ink, [0, 3.07, 0], [k * 0.38, 2.6, 0], 0.031)
      cyl(l, ink, 0, 3.72, 0, 0.32, 0.12, 0.32)
      oval(l, gold, 0, 3.88, 0, 0.09, 0.15, 0.09)
      oval(g, 0x866e64, i, 0.012, 7, 0.5, 0.01, 0.27)
    }
    n++
  }
for (let i = -6; i <= 6; i++) {
  oval(town, 0x789994, i * 14, -5, -70, 20, 16 + 6 * Math.cos(i), 13)
  let g = group(town, i * 8, 0, -54)
  shape(g, cream, 0, 8, 0, 7, 16, 7)
  oval(g, 0x387570, 0, 16, 0, 3.6, 5, 3.6)
  cyl(g, gold, 0, 21, 0, 0.12, 3, 0.12)
}
// Wrought iron balconies, tram rails, enamel medallions and red pennants
for (let z of [-43, -15, 13, 40])
  for (let x of [-42, -21, 0, 21, 42]) {
    if (x === -42 || z === 40) continue
    let b = group(streets.find((s) => s.position.x === x && s.position.z === z))
    shape(b, cream, 0, 4.5, 5.63, 6.84, 0.18, 1.43)
    for (let i = -15; i <= 15; i++) {
      shape(b, ink, i * 0.215, 4.98, 6.3, 0.034, 0.9, 0.045)
      if (i % 3 === 0) oval(b, gold, i * 0.215, 5.4, 6.3, 0.063, 0.085, 0.063)
    }
    for (let y of [4.65, 5.31]) shape(b, ink, 0, y, 6.3, 6.58, 0.063, 0.074)
    for (let a of [-1, 1]) {
      let medal = group(b, a * 5, 3.4, 5.33)
      oval(medal, ink, 0, 0, 0, 0.49, 0.46, 0.09)
      oval(medal, gold, 0, 0, 0.072, 0.39, 0.37, 0.055)
      shape(medal, ink, 0, 0, 0.13, 0.33, 0.33, 0.04).rotation.z = Math.PI / 4
      for (let j = 0; j < 12; j++) shape(b, cream, a * 6.32, 0.32 + j * 0.62, 5.08, 0.53, 0.57, 0.26)
    }
    for (let i = -4; i <= 4; i++) shape(b, cream, i * 1.39, 7.55, 5.24, 0.32, 0.46, 0.48)
    shape(b, cream, 0, 7.83, 5.24, 13.3, 0.17, 0.6)
    shape(b, 0x998378, 0, 0.016, 6.44, 13.9, 0.03, 2.88)
    shape(b, cream, 0, 0.042, 7.95, 13.9, 0.05, 0.16)
  }
for (let x of [-10.5, 10.5, 31.5])
  for (let a of [-1, 1]) {
    shape(town, 0x544742, x + a * 0.83, 0.012, 0, 0.115, 0.024, 94)
    shape(town, cream, x + a * 0.83, 0.029, 0, 0.032, 0.014, 94)
  }
for (let i = -9; i <= 9; i++) {
  let b = group(town, i * 5, 0, 47)
  cyl(b, ink, 0, 0.34, 0, 0.19, 0.68, 0.19)
  cyl(b, ink, 0, 0.68, 0, 0.26, 0.11, 0.26)
  cyl(b, cream, 0, 0.45, 0, 0.2, 0.12, 0.2)
}

// Batch the repeating architectural elements
function batchStatic(parent) {
  parent.updateWorldMatrix(true, true)
  const inv = parent.matrixWorld.clone().invert()
  for (let geo of [cube, ball, tube]) {
    let all = []
    parent.traverse((o) => {
      if (o.geometry === geo && !o.isInstancedMesh && !o.userData.lit) all.push(o)
    })
    if (!all.length) continue
    let batch = new T.InstancedMesh(geo, new T.MeshStandardMaterial(), all.length)
    all.forEach((o, i) => {
      batch.setMatrixAt(i, inv.clone().multiply(o.matrixWorld))
      batch.setColorAt(i, o.material.color)
      o.removeFromParent()
    })
    batch.receiveShadow = batch.castShadow = true
    parent.add(batch)
  }
}
streets.forEach(batchStatic)
batchStatic(town)
export function stageSet(p, portrait) {
  for (let b of streets) {
    let dz = b.position.z - p.z
    b.visible = portrait || dz <= 5.45 || Math.abs(b.position.x - p.x) > 10.6
  }
}
// Locations for conversations presented as illustrated pages.
function readingSpot(i,x,z) {
  const root=group(scene,x,0,z)
  contact(root)
  cyl(root,ink,0,.12,0,.48,.13,.48)
  cyl(root,wood,0,.62,0,.115,1.04,.115)
  cyl(root,gold,0,1.03,0,.2,.08,.2)
  cyl(root,wood,0,1.13,0,.78,.14,.78)
  cyl(root,cream,0,1.21,0,.76,.035,.76)
  if(i===1){
    cyl(root,wood,-.25,1.26,0,.25,.036,.25)
    cyl(root,cream,-.25,1.38,0,.15,.23,.15)
    cyl(root,0x3e1b12,-.25,1.5,0,.132,.02,.132)
    shape(root,cream,.29,1.256,.08,.41,.03,.59).rotation.y=-.24
    rod(root,ink,[.14,1.31,0],[.52,1.31,.3],.024)
  }else{
    for(let j=0;j<3;j++){
      let book=group(root,0,1.32+j*.19,0)
      book.rotation.y=j%2?.18:-.2
      shape(book,i===2?0x315953:0x58243a,0,0,0,.93,.18,.64)
      shape(book,cream,0,0,.02,.86,.106,.68)
    }
    if(i===3)for(let a of [-1,1]){
      const leaf=group(root,a*.235,1.87,0)
      leaf.rotation.z=a*.24
      shape(leaf,cream,0,0,0,.48,.07,.68)
      for(let j=-2;j<=2;j++)shape(leaf,ink,0,.04,j*.1,.33,.012,.012)
    }
  }
  sign(root,['','J. JOYCE','I. SVEVO','I. BURTON'][i],0,.905,.72,1.56,.36)
  return {root,p:root.position,x,z}
}
export function person(i, x, z) {
  if(i>=1 && i<=3)return readingSpot(i,x,z)
  let root = group(scene, x, 0, z),
    g = group(root),
    coat = [0x1d7280, wood, 0x68557e, 0x89304b, 0x345044, ink, 0x305589, red, 0xcc7023][i],
    skin = i === 0 ? 0xca7849 : 0xe89969
  let width = [0.36, 0.28, 0.53, 0.39, 0.51, 0.34, 0.56, 0.29, 0.4][i]
  contact(root)
  let legs = [],
    arms = [],
    eyes = [],
    extras = []
  for (let a of [-1, 1]) {
    let leg = group(g, a * 0.155, 0.66, 0)
    legs.push(leg)
    cyl(leg, ink, 0, -0.29, 0, 0.111, 0.54, 0.111)
    oval(leg, 0x281f29, 0, -0.54, 0.062, 0.133, 0.115, 0.218)
    let arm = group(g, a * width, 1.27, 0)
    arms.push(arm)
    oval(arm, coat, 0, -0.24, 0, 0.125, 0.37, 0.14)
    oval(arm, skin, 0, -0.56, 0, 0.107, 0.135, 0.11)
  }
  oval(g, coat, 0, 1, 0, width, 0.56, 0.32)
  cyl(g, coat, 0, 0.78, 0, width, i === 3 ? 0.85 : 0.36, 0.31)
  for (let y of [0.77, 0.96, 1.15]) oval(g, gold, 0, y, 0.32, 0.036, 0.036, 0.028)
  let head = group(g, 0, 1.77, 0)
  oval(head, skin, 0, 0, 0, 0.394, 0.45, 0.365)
  oval(head, ink, 0, 0.135, -0.09, 0.43, 0.4, 0.355)
  for (let a of [-1, 1]) {
    oval(head, skin, 0.389 * a, 0, 0, 0.09, 0.12, 0.08)
    const eye = group(head, 0.143 * a, 0.025, 0.33)
    eyes.push(eye)
    oval(eye, 0xfff2d1, 0, 0, 0, 0.111, 0.137, 0.06)
    oval(eye, ink, -0.014 * a, 0, 0.056, 0.055, 0.081, 0.03)
    oval(eye, 0xffffff, -0.018, 0.032, 0.084, 0.017, 0.017, 0.008)
    oval(head, ink, 0.153 * a, 0.174, 0.335, 0.119, 0.033, 0.03).rotation.z = a * 0.18
  }
  oval(head, skin, 0, -0.063, 0.4, 0.092, 0.088, 0.11 + i * 0.01)
  let mouth = oval(head, 0x64222a, 0, -0.221, 0.31, 0.087, 0.021, 0.019)
  if ([1, 2, 4, 5, 6].includes(i))
    for (let a of [-1, 1])
      oval(head, i === 2 ? cream : ink, a * 0.123, -0.16, 0.37, 0.16, 0.056, 0.06).rotation.z =
        a * (i - 3) * 0.21
  let hat = group(head, 0, 0.31, 0),
    hc = i === 0 ? red : i === 3 ? 0x652447 : i === 6 ? gold : ink
  cyl(
    hat,
    hc,
    0,
    0,
    i === 0 ? 0.08 : 0,
    [0.43, 0.48, 0.53, 0.75, 0.45, 0.44, 0.41, 0.5, 0.42][i],
    0.07,
    0.46,
  )
  oval(hat, hc, 0, 0.068, 0, 0.408, 0.23, 0.39)
  if (i === 1 || i === 5) cyl(hat, hc, 0, 0.2, 0, 0.35, i === 1 ? 0.65 : 0.41, 0.34)
  if (i === 3 || i === 7) oval(hat, red, 0.32, 0.31, 0, 0.085, 0.41, 0.09).rotation.z = -0.45
  if (i === 8) for (let a of [-1, 0, 1]) oval(hat, cream, a * 0.22, 0.24, 0, 0.23, 0.26, 0.29)
  cyl(hat, i === 0 ? red : gold, 0, 0.06, 0, 0.415, 0.063, 0.405)
  let scarf = group(g, 0, 1.404, 0)
  cyl(g, i ? cream : gold, 0, 1.39, 0, 0.32, 0.166, 0.318)
  // Each role carries a different prop, set at a readable angle.
  const lapel = i === 0 ? 0x153d46 : i === 8 ? cream : ink
  for (let a of [-1, 1]) {
    oval(g, lapel, 0.136 * a, 1.21, 0.273, 0.081, 0.22, 0.041).rotation.z = -a * 0.59
    oval(head, i === 0 ? 0xb34f3b : 0xdb6650, 0.258 * a, -0.094, 0.266, 0.074, 0.048, 0.035)
    cyl(arms[a > 0 ? 1 : 0], lapel, 0, -0.465, 0, 0.127, 0.09, 0.14)
    if (i === 0 || i === 3 || i === 7)
      for (let j = 0; j < 3; j++)
        oval(head, 0x3e2020, a * (0.29 + 0.038 * j), 0.234 - 0.048 * j, 0.21, 0.083, 0.108, 0.086)
  }
  if (i === 0) {
    for (let j = 0; j < 7; j++) {
      let seg = group(j ? extras.at(-1) : scarf, j ? 0.157 : 0.15, 0, j ? 0 : -0.23)
      shape(seg, j === 5 ? red : gold, 0.08, 0, 0, 0.164, 0.166, 0.054)
      extras.push(seg)
    }
    for (let j = 0; j < 4; j++)
      shape(extras.at(-1), gold, 0.185, -0.068 + 0.045 * j, 0, 0.09, 0.028, 0.036)
    cyl(g, 0xca6c16, 0, 1.345, 0, 0.34, 0.094, 0.34)
    oval(hat, 0x882429, 0, 0.314, 0, 0.073, 0.061, 0.073)
    oval(hat, gold, -0.27, 0.093, 0.315, 0.07, 0.063, 0.026)
    for (let a of [-1, 1]) {
      shape(g, wood, 0, 1, a * 0.318, 0.087, 0.94, 0.045).rotation.z = 0.74 * a
      oval(head, gold, a * 0.392, -0.123, 0.072, 0.04, 0.064, 0.04)
    }
    const bag = group(g, 0.304, 0.704, -0.22)
    shape(bag, 0x582a25, 0, 0, 0, 0.48, 0.389, 0.29)
    shape(bag, 0xa6532c, 0, 0.047, -0.143, 0.48, 0.25, 0.058)
    shape(bag, gold, 0, -0.02, -0.18, 0.104, 0.112, 0.036)
  } else if (i === 1) {
    for (let a of [-1, 1])
      oval(g, red, a * 0.096, 1.371, 0.326, 0.109, 0.079, 0.049).rotation.z = -a * 0.25
    const book = group(arms[1], 0, -0.64, 0.116)
    shape(book, cream, 0, 0, 0, 0.4, 0.51, 0.094)
    shape(book, 0x642239, 0, 0, 0.052, 0.436, 0.54, 0.043)
    shape(book, gold, 0, 0.083, 0.085, 0.273, 0.059, 0.018)
    cyl(hat, 0x942633, 0, 0.157, 0, 0.367, 0.099, 0.367)
  } else if (i === 2 || i === 4) {
    for (let a of [-1, 1]) {
      let rim = new T.Mesh(
        new T.TorusGeometry(0.128, 0.014, 6, 24),
        new T.MeshStandardMaterial({ color: gold }),
      )
      head.add(rim)
      rim.position.set(a * 0.149, 0, 0.408)
      if (i === 4 && a < 0) rim.visible = false
    }
    for (let j = 0; j < 11; j++)
      oval(
        g,
        gold,
        0.042 * j,
        1 - 0.185 * Math.sin((Math.PI * j) / 10),
        0.341 - j * 0.014,
        0.024,
        0.026,
        0.024,
      )
    if (i === 4)
      for (let j = 0; j < 7; j++)
        oval(
          head,
          0x34202a,
          -0.233 + j * 0.079,
          -0.241 + 0.011 * (j - 3) ** 2,
          0.204,
          0.117,
          0.237,
          0.116,
        )
    if (i === 2) shape(arms[0], 0x6d2d29, 0, -0.6, 0.1, 0.57, 0.44, 0.2)
  } else if (i === 3) {
    let parasol = group(g, -0.58, 0.79, -0.06)
    parasol.rotation.z = 0.31
    cyl(parasol, ink, 0, 0.67, 0, 0.036, 1.78, 0.036)
    shape(parasol, 0x963344, 0, 1.48, 0, 1.27, 0.1, 1.27).rotation.y = 0.63
    oval(parasol, 0xac4459, 0, 1.5, 0, 0.9, 0.32, 0.9)
    oval(g, 0x642036, 0, 0.485, 0, 0.614, 0.428, 0.493)
  } else if (i === 5) {
    oval(hat, gold, 0, 0.24, 0.36, 0.117, 0.139, 0.051)
    for (let a of [-1, 1]) {
      oval(g, gold, a * 0.337, 1.29, 0, 0.159, 0.089, 0.216)
      oval(g, gold, a * 0.149, 1.1, 0.285, 0.037, 0.037, 0.038)
    }
    cyl(g, wood, 0, 0.869, 0, 0.376, 0.107, 0.343)
    shape(g, gold, 0, 0.862, 0.351, 0.17, 0.11, 0.04)
  } else if (i === 6) {
    for (let j = 0; j < 4; j++) shape(g, cream, 0, 0.86 + j * 0.105, 0.32, 0.335, 0.048, 0.03)
    for (let j = 0; j < 3; j++) {
      let ring = new T.Mesh(
        new T.TorusGeometry(0.32, 0.047, 7, 22),
        new T.MeshStandardMaterial({ color: 0xc9924a }),
      )
      g.add(ring)
      ring.position.set(-0.49, 1.115, 0.131 + 0.069 * j)
    }
  } else if (i === 7) {
    for (let j = 0; j < 4; j++)
      cyl(arms[0], cream, 0, -0.58 + 0.038 * j, j * 0.05, 0.067, 0.59, 0.067).rotation.z = 1.3
    shape(g, 0xe6ad51, 0, 0.99, 0.314, 0.086, 0.93, 0.045).rotation.z = 0.54
  } else {
    oval(g, cream, 0, 0.866, 0.245, 0.34, 0.488, 0.107)
    for (let j = 0; j < 3; j++)
      oval(arms[0], 0xd68227, j * 0.114, -0.355, 0.184, 0.086, 0.51, 0.094).rotation.z = 0.27 - j * 0.24
  }
  // Narrow ink edge around large puppet forms.
  let line = new T.MeshBasicMaterial({ color: 0x2c1e29, side: T.BackSide })
  let edges = []
  g.traverse((m) => {
    if (m.isMesh && m.geometry === ball && m.scale.length() > 0.35) edges.push(m)
  })
  for (let m of edges) {
    let edge = new T.Mesh(ball, line)
    edge.scale.set(1 + 0.009 / m.scale.x, 1 + 0.009 / m.scale.y, 1 + 0.009 / m.scale.z)
    m.add(edge)
  }

  g.scale.y = [1, 1.15, 0.91, 1.06, 0.85, 1.13, 1, 0.87, 0.96][i]
  return { eyes, extras, mouth, root, g, hat, head, arms, legs, scarf, p: root.position, x, z }
}
export let machine = group()
shape(machine, ink, 0, 0, 0, 1.1, 0.22, 0.7)
shape(machine, ink, 0, 0.17, -0.17, 0.97, 0.36, 0.36)
cyl(machine, 0x39282a, 0, 0.39, -0.19, 0.1, 1.35, 0.1).rotation.z = Math.PI / 2
shape(machine, cream, 0, 0.495, -0.19, 0.73, 0.26, 0.024)
for (let j = 0; j < 3; j++)
  shape(machine, ink, -0.043, 0.532 + j * 0.027, -0.174, 0.51 - j * 0.044, 0.012, 0.006)
for (let a of [-1, 1]) cyl(machine, gold, 0.685 * a, 0.39, -0.19, 0.078, 0.082, 0.078).rotation.z = 1.57
shape(machine, wood, 0, 0.245, -0.039, 1.12, 0.081, 0.049)
shape(machine, gold, 0, 0.125, 0.351, 0.64, 0.05, 0.066)
for (let j = 0; j < 3; j++)
  for (let i = -4; i <= 4; i++)
    cyl(machine, gold, 0.108 * i, 0.133, 0.318 - j * 0.115, 0.043, 0.056, 0.043)
export function page() {
  let g = group()
  shape(g, cream, 0, 0, 0, 0.62, 0.84, 0.035)
  for (let i = -2; i <= 2; i++) shape(g, ink, 0, i * 0.1, 0.022, 0.48, 0.022, 0.01)
  return g
}
export { T, waterfront }

// The tram is street scenery. It fades when it would pass over Mila.
function electricCar() {
  const body = group()
  shape(body, ink, 0, 0.47, 0, 1.9, 0.34, 5.3)
  shape(body, 0x8d231b, 0, 1.14, 0, 2.15, 1.12, 5.41)
  shape(body, cream, 0, 2.28, 0, 2.13, 1.25, 5.38)
  shape(body, 0x36535c, 0, 2.27, 0, 2.16, 0.92, 5.41)
  shape(body, wood, 0, 2.88, 0, 2.31, 0.18, 5.68)
  shape(body, 0xd2c39f, 0, 3.02, 0, 2.19, 0.17, 5.56)
  shape(body, wood, 0, 3.18, 0, 1.35, 0.26, 3.66)
  for (let a of [-1, 1]) {
    for (let z of [-1.64, 1.64]) cyl(body, ink, 0.85 * a, 0.359, z, 0.36, 0.21, 0.36).rotation.z = 1.57
    for (let j = -3; j <= 3; j++) shape(body, cream, 1.091 * a, 2.32, j * 0.867, 0.065, 1.05, 0.105)
    for (let j = -1; j <= 1; j++) shape(body, cream, j * 0.85, 2.31, 2.71 * a, 0.083, 1.05, 0.084)
    shape(body, gold, 0, 0.78, 2.723 * a, 2.14, 0.06, 0.05)
    shape(body, gold, 1.09 * a, 0.78, 0, 0.05, 0.06, 5.42)
    shape(body, ink, 0, 0.58, 2.83 * a, 2.29, 0.134, 0.22)
    oval(body, ink, 0, 1.09, 2.74 * a, 0.24, 0.24, 0.12)
    oval(body, 0xffedac, 0, 1.09, 2.81 * a, 0.175, 0.175, 0.132)
    sign(body, '2  •  STAZIONE', 0, 1.59, a * 2.764, 1.8, 0.38).rotation.y = a === 1 ? 0 : Math.PI
    sign(body, 'TRAMVIE', 1.085 * a, 1.17, 0, 2.32, 0.43, '#82241d').rotation.y = a * 1.57
  }
  rod(body, ink, [0, 3.26, 0], [0, 5.52, -2.1], 0.045)
  batchStatic(body)
  for (let m of body.children)
    if (m.material) {
      m.material.transparent = true
      m.castShadow = false
    }
  contact(body)
  body.children.at(-1).scale.set(1.53, 5, 1)
  return body
}
const streetcar = electricCar()
const birds = Array.from({ length: 14 }, (_, i) => {
  const b = group(),
    wings = []
  oval(b, 0x455364, 0, 0.17, 0, 0.124, 0.117, 0.212)
  oval(b, 0x243c44, 0, 0.318, 0.136, 0.093, 0.11, 0.093)
  oval(b, gold, 0, 0.316, 0.24, 0.038, 0.028, 0.069)
  for (let a of [-1, 1]) {
    const wing = group(b, 0.081 * a, 0.21, 0)
    oval(wing, 0x85939b, 0.065 * a, 0, -0.085, 0.095, 0.051, 0.19)
    wings.push(wing)
  }
  let s = print(b, shade, 0, 0.052, 0, 0.63, 0.49, false)
  s.rotation.x = -1.57
  return {
    b,
    wings,
    s,
    x: [15, -30, 34, 4, -17, 18, -3][i % 7] + (i % 3) * 0.66,
    z: [-3, 40, 24, -31, 27, 1, -1][i % 7] + (i % 4) * 0.44,
  }
})
const trail = brush(512, 64, (c) => {
  let f = c.createLinearGradient(0, 0, 512, 0)
  f.addColorStop(0, '#fffce000')
  f.addColorStop(0.75, '#fffce0bc')
  f.addColorStop(1, '#fffce000')
  c.strokeStyle = f
  c.lineWidth = 2
  for (let i = 0; i < 3; i++) {
    c.beginPath()
    c.moveTo(0, 23 + i * 17)
    c.bezierCurveTo(260, 41 + i * 7, 420, 8 + i * 13, 512, 23 + i * 6)
    c.stroke()
  }
})
const streaks = Array.from({ length: 16 }, (_, i) =>
  print(scene, trail, 0, 0, 0, 4 + (i % 6), 0.46, false),
)
export function traffic(t, gust, p, portrait) {
  const loc = ((t * 4.92 + 17) % 114) - 57
  streetcar.position.set(10.5, 0, loc)
  let fade = Math.min(1, Math.max(0, (Math.hypot((p.x - 10.5) * 2, loc - p.z - 2) - 5) * 0.48))
  streetcar.visible = !portrait && fade > 0
  if (streetcar.visible) for (let m of streetcar.children) if (m.material) m.material.opacity = fade
  for (let [i, { b, wings, s, x, z }] of birds.entries()) {
    let a = t * 0.54 + i * 1.27,
      dx = x + Math.cos(a) * 0.76,
      dz = z + Math.sin(a) * 0.76
    let flap = Math.max(0, 1 - Math.hypot(p.x - dx, p.z - dz) / 4)
    b.visible = !portrait && Math.hypot(p.x - dx, p.z - dz) < 28
    if (!b.visible) continue
    b.position.set(dx + flap * (i % 2 ? 3 : -3), 0.032 + flap * 2.5, dz - flap * 2)
    b.rotation.y = -a
    s.visible = flap < 0.025
    wings.forEach((w, j) => {
      w.scale.x = 1 + flap * 3
      w.rotation.z = (j ? 1 : -1) * (flap * Math.sin(19 * t) - 0.86 * (1 - flap))
    })
  }
  for (let [i, m] of streaks.entries()) {
    m.visible = !portrait && gust > 0.075
    if (!m.visible) continue
    m.position.set(
      p.x + ((t * (14 + (i % 4)) + i * 13.6) % 34) - 17,
      0.31 + (i % 5) * 0.56 + 0.16 * Math.sin(t * 4 + i),
      p.z + 2 - ((i * 7) % 19),
    )
    m.material.opacity = gust * 0.85
    m.rotation.z = 0.054 * Math.sin(i + t)
  }
  return Math.hypot(p.x - 10.5, p.z - loc)
}
