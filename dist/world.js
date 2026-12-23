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
// The three writers are modelled from the user's portrait studies.
// Cross-sections run bottom to top; depth controls the tailoring of the profile.
function turned(parent, color, points, depth = 1) {
  const geom = new T.LatheGeometry(
    points.map(([r, h]) => new T.Vector2(r, h)),
    36,
  )
  return shape(parent, color, 0, 0, 0, 1, 1, depth, geom)
}
function trimLine(parent, color, points, radius) {
  const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
  return shape(parent, color, 0, 0, 0, 1, 1, 1, new T.TubeGeometry(path, 18, radius, 7, false))
}
function ring(parent, color, x, y, z, r, w) {
  return shape(parent, color, x, y, z, 1, 1, 1, new T.TorusGeometry(r, w, 8, 32))
}
// Svevo's last cigarette. The paper follows his lip, but the smoke drifts
// in world space so it trails behind him when he turns or changes direction.
function cigarette(head, root) {
  const stem = group(head, 0.047, -0.265, 0.383)
  stem.rotation.order = 'YXZ'
  stem.rotation.y = 0.91
  const roll = (color, z, length, radius) => {
    const mesh = cyl(stem, color, 0, 0, z, radius, length, radius)
    mesh.rotation.x = Math.PI / 2
    return mesh
  }
  roll(0xfff4d7, 0.26, 0.53, 0.032)
  roll(0x85412b, 0.523, 0.028, 0.033)
  const ember = roll(0xff4b14, 0.552, 0.045, 0.033)
  ember.material = new T.MeshBasicMaterial({ color: 0xff501c })
  roll(0x777272, 0.59, 0.04, 0.031)
  roll(0xc9bbb0, 0.61, 0.013, 0.029)
  const light = new T.Sprite(new T.SpriteMaterial({
    map: glow, blending: T.AdditiveBlending, depthWrite: false,
  }))
  stem.scale.z = 0.8
  stem.add(light)
  light.position.z = 0.552
  const mist = brush(64, 64, (c) => {
    const gradient = c.createRadialGradient(32, 32, 0, 32, 32, 32)
    gradient.addColorStop(0, '#fffcf5')
    gradient.addColorStop(.39, '#e4edfbaf')
    gradient.addColorStop(1, '#ccd8f000')
    c.fillStyle = gradient
    c.fillRect(0, 0, 64, 64)
  })
  const plume = group(root)
  const trail = Array.from({ length: 36 }, (_, j) => {
    const age = j / 35
    const puff = new T.Sprite(new T.SpriteMaterial({
      map: mist, transparent: true, depthWrite: false, opacity: .48 * (1 - age) ** 1.5,
    }))
    puff.scale.setScalar(.074 + .235 * age)
    plume.add(puff)
    return { puff, point: new T.Vector3(), age }
  })
  const source = new T.Vector3()
  let last = -Infinity, wasClose
  return (now, gust, close) => {
    if (!root.visible) return
    const draw = Math.max(0, Math.sin(now * 1.57)) ** 6
    stem.rotation.x = .21 - .12 * draw + (close ? .055 * Math.sin(now * 14) : 0)
    ember.material.color.setRGB(1, .06 + .53 * draw, .009)
    light.scale.setScalar(.14 + .15 * draw)
    light.material.opacity = .4 + .4 * draw
    ember.getWorldPosition(source)
    const reset = now - last > .22 || wasClose !== close
    const follow = 1 - Math.exp(-34 * (now - last))
    last = now
    wasClose = close
    let upstream = source
    for (const { puff, point, age } of trail) {
      if (reset || !age) point.copy(source)
      else point.lerp(upstream, follow)
      upstream = point
      const curl = Math.sin(age * 11 - now * 2.9) + .4 * Math.sin(age * 17 - now * 4.2)
      puff.position.copy(point).sub(root.position)
      puff.position.x += age * (.27 + gust * 1.52) + .15 * Math.sqrt(age) * curl
      puff.position.y += .019 + age * (1.25 - .52 * gust)
      puff.position.z += age * .075 * Math.cos(age * 8 - now * 3)
    }
  }
}

function writer(i, x, z) {
  const joy = i === 1,
    sve = i === 2,
    isa = i === 3
  const coat = joy ? 0x116270 : sve ? 0xa24524 : 0x592d7b
  const piping = joy ? 0x10394a : sve ? 0x532033 : 0x2a194d
  const accent = joy ? 0xd43129 : sve ? 0xf7ad39 : 0x179e9a
  const skin = joy ? 0xf2af79 : sve ? 0xcf7952 : 0xf3b78c
  const hair = joy ? 0x39232a : sve ? 0x281c25 : 0x72332c
  const lace = 0xffefc8,
    shoe = 0x291c2a
  const root = group(scene, x, 0, z),
    g = group(root)
  root.userData.writer = i
  contact(root)
  const hip = joy ? 0.88 : sve ? 0.64 : 0.69,
    shoulder = joy ? 1.56 : sve ? 1.34 : 1.42
  const width = joy ? 0.315 : sve ? 0.485 : 0.395
  const body = group(g, 0, hip, 0),
    h = shoulder - hip
  const part = (c, a, b, d, e, f, k) => oval(body, c, a, b, d, e, f, k)
  const limbs = [],
    eyes = [],
    brows = [],
    loose = []
  const head = group(body, 0, h + (joy ? 0.56 : 0.52), 0.025)
  const hat = group(head, 0, 0.32, 0)
  // The eyes are articulated as units so the glint stays inside a blink.
  head.scale.set(...(joy ? [0.94, 1.115, 1] : sve ? [1.17, 1.015, 1.06] : [1, 1, 1]))
  // Shape the jaw as part of the face so there is no seam across the cheeks.
  const face = turned(
    head,
    skin,
    [
      [0, -0.492],
      [0.13, -0.465],
      [0.23, -0.404],
      [joy ? 0.29 : 0.314, -0.327],
      [joy ? 0.342 : 0.361, -0.244],
      [0.392, -0.127],
      [0.409, 0],
      [0.402, 0.118],
      [0.369, 0.226],
      [0.279, 0.357],
      [0.169, 0.429],
      [0, 0.462],
    ],
    0.94,
  )
  const vertices = face.geometry.attributes.position
  for (let j = 0; j < vertices.count; j++) {
    const forward = Math.max(0, -vertices.getY(j) - 0.08)
    vertices.setZ(j, vertices.getZ(j) + forward * (joy ? 0.285 : 0.2))
  }
  face.geometry.computeVertexNormals()
  oval(head, hair, 0, 0.082, -0.118, 0.43, 0.404, 0.338)
  for (let a of [-1, 1]) {
    oval(head, skin, 0.4 * a, -0.008, -0.017, 0.085, 0.122, 0.076)
    oval(head, 0xc96551, 0.427 * a, -0.024, 0.031, 0.043, 0.073, 0.034)
    oval(head, 0xd66850, 0.248 * a, -0.112, 0.277, 0.083, 0.047, 0.033)
    let eye = group(head, 0.154 * a, 0.016, 0.346)
    eyes.push(eye)
    oval(eye, lace, 0, 0, 0, 0.108, 0.122, 0.052)
    oval(eye, joy ? 0x254d54 : isa ? 0x29656c : 0x643525, -a * 0.012, -0.004, 0.044, 0.064, 0.083, 0.032)
    oval(eye, ink, -a * 0.012, -0.008, 0.065, 0.043, 0.064, 0.017)
    oval(eye, 0xffffef, -0.026, 0.028, 0.082, 0.02, 0.021, 0.008)
    let brow = oval(head, hair, a * 0.16, 0.163, 0.349, 0.122, sve ? 0.043 : 0.028, 0.024)
    brows.push(brow)
    if (isa) {
      trimLine(
        eye,
        hair,
        [
          [a * 0.147, 0.087, 0],
          [a * 0.082, 0.089, 0.02],
          [0, 0.122, 0.02],
          [-a * 0.063, 0.097, 0.016],
        ],
        0.013,
      )
      oval(head, gold, a * 0.407, -0.135, 0.029, 0.038, 0.05, 0.042)
      oval(head, accent, a * 0.408, -0.201, 0.034, 0.043, 0.061, 0.042)
    }
  }
  oval(
    head,
    skin,
    0,
    -0.041,
    0.388,
    joy ? 0.068 : 0.088,
    joy ? 0.162 : 0.108,
    joy ? 0.129 : 0.102,
  ).rotation.x = -0.32
  oval(head, joy ? 0xe4986c : skin, 0, -0.106, 0.443, 0.09, 0.056, joy ? 0.109 : 0.066)
  const mouth = oval(head, isa ? 0xa22137 : 0x602327, 0, -0.255, 0.361, 0.085, 0.026, 0.026)
  if (!isa)
    for (let a of [-1, 1]) {
      oval(
        head,
        hair,
        0.115 * a,
        -0.179,
        0.405,
        sve ? 0.17 : 0.134,
        sve ? 0.073 : 0.04,
        0.054,
      ).rotation.z = -a * (sve ? 0.25 : 0.18)
      if (sve) oval(head, hair, 0.218 * a, -0.207, 0.377, 0.078, 0.036, 0.048).rotation.z = -a * 0.64
    }
  if (joy) {
    for (let a of [-1, 1]) {
      ring(head, ink, 0.166 * a, 0.018, 0.428, 0.152, 0.019)
      ring(head, 0xffce61, 0.166 * a, 0.018, 0.442, 0.152, 0.008)
      rod(head, ink, [0.318 * a, 0.023, 0.426], [0.421 * a, 0.077, 0.003], 0.013)
      oval(head, hair, 0.365 * a, 0.131, 0.025, 0.054, 0.164, 0.129)
    }
    trimLine(
      head,
      gold,
      [
        [-0.033, 0.06, 0.44],
        [0, 0.08, 0.464],
        [0.033, 0.06, 0.44],
      ],
      0.013,
    )
    turned(
      hat,
      0xe5a344,
      [
        [0, -0.04],
        [0.34, -0.028],
        [0.58, 0.01],
        [0.628, 0.055],
        [0.629, 0.085],
        [0.415, 0.058],
        [0.405, 0.301],
        [0.358, 0.385],
        [0.22, 0.365],
        [0, 0.34],
      ],
      0.94,
    )
    cyl(hat, 0x962434, 0, 0.131, 0, 0.418, 0.119, 0.395)
    cyl(hat, piping, 0, 0.074, 0, 0.427, 0.022, 0.408)
    shape(hat, red, -0.29, 0.132, 0.31, 0.166, 0.106, 0.047).rotation.y = -0.71
    // Long split teal tails with a vermilion lining.
    for (let a of [-1, 1]) {
      let tail = group(body, a * 0.149, 0.24, -0.152)
      loose.push(tail)
      oval(tail, coat, 0, -0.251, 0, 0.194, 0.423, 0.119)
      oval(tail, red, 0, -0.354, 0.042, 0.159, 0.297, 0.091)
    }
  } else if (sve) {
    // High forehead, dark hair at the temples, short rounded derby.
    for (let a of [-1, 1]) {
      oval(head, hair, a * 0.362, 0.16, 0.013, 0.074, 0.181, 0.126).rotation.z = a * 0.35
      for (let k = 0; k < 3; k++)
        oval(
          head,
          0x664240,
          a * (0.4 - 0.015 * k),
          0.083 + k * 0.032,
          0.105,
          0.021,
          0.05,
          0.033,
        ).rotation.z = -a * 0.47
    }
    turned(
      hat,
      0x30233a,
      [
        [0, 0],
        [0.45, 0],
        [0.55, 0.05],
        [0.56, 0.108],
        [0.481, 0.075],
        [0.395, 0.077],
        [0.38, 0.228],
        [0.33, 0.32],
        [0.238, 0.38],
        [0, 0.415],
      ],
      0.92,
    )
    cyl(hat, 0xe58432, 0, 0.119, 0, 0.4, 0.084, 0.373)
    cyl(hat, cream, 0, 0.16, 0, 0.397, 0.015, 0.368)
  } else {
    // A pinned lace mantilla and full sleeves frame Burton's reading pose.
    for (let a of [-1, 1]) {
      oval(head, hair, a * 0.207, 0.306, 0.18, 0.255, 0.162, 0.205).rotation.z = -a * 0.57
      for (let k = 0; k < 4; k++)
        oval(head, hair, a * 0.37, 0.18 - 0.095 * k, 0.093 - 0.045 * k, 0.092, 0.14, 0.102)
    }
    oval(head, hair, 0, 0.128, -0.439, 0.337, 0.318, 0.239)
    oval(hat, lace, 0, 0.099, -0.133, 0.486, 0.151, 0.435)
    for (let j = -6; j <= 6; j++) {
      let a = j * 0.195
      oval(
        hat,
        lace,
        0.452 * Math.sin(a),
        0.165 - 0.226 * (1 - Math.cos(a)),
        0.342 * Math.cos(a) - 0.038,
        0.084,
        0.071,
        0.078,
      )
    }
    for (let a of [-1, 1]) {
      const veil = group(hat, 0.25 * a, 0.097, -0.235)
      loose.push(veil)
      oval(veil, 0xf9cc9d, 0.083 * a, -0.305, -0.129, 0.212, 0.487, 0.135)
      for (let j = -1; j <= 1; j++)
        oval(veil, lace, 0.083 * a + j * 0.103, -0.56, -0.104, 0.084, 0.237, 0.105)
    }
    for (let j = 0; j < 6; j++)
      oval(
        hat,
        0xda4252,
        0.37 + 0.091 * Math.cos(j * 1.047),
        0.005 + 0.09 * Math.sin(j * 1.047),
        0.232,
        0.067,
        0.067,
        0.056,
      )
    oval(hat, gold, 0.37, 0.005, 0.292, 0.052, 0.053, 0.034)
  }
  // Jacket, waistcoat, shirt points and silk ties.
  if (!isa) {
    let radius = joy ? 0.343 : 0.536,
      depth = joy ? 0.81 : 0.75
    turned(
      body,
      coat,
      [
        [0, -0.149],
        [radius, -0.118],
        [radius, 0.03],
        [radius * 0.96, 0.32],
        [width, h - 0.03],
        [0.246, h + 0.102],
        [0, h + 0.11],
      ],
      depth,
    )
    part(sve ? 0x68243a : 0xeba942, 0, h * 0.49, sve ? 0.35 : 0.23, width * 0.48, 0.39, 0.072)
    part(lace, 0, h - 0.077, sve ? 0.344 : 0.252, 0.183, 0.22, 0.062)
    for (let a of [-1, 1]) {
      part(piping, a * width * 0.57, h - 0.171, sve ? 0.327 : 0.214, 0.098, 0.304, 0.069).rotation.z =
        -a * (sve ? 0.59 : 0.44)
      part(cream, a * 0.119, h + 0.036, sve ? 0.36 : 0.26, 0.098, 0.102, 0.05).rotation.z = a * 0.42
      part(
        joy ? red : 0x163d4b,
        a * 0.096,
        h + 0.007,
        sve ? 0.443 : 0.355,
        0.111,
        0.078,
        0.049,
      ).rotation.z = -a * 0.23
    }
    part(joy ? 0xac1b29 : 0x26747b, 0, h + 0.008, sve ? 0.461 : 0.389, 0.065, 0.066, 0.048)
    for (let j = 0; j < 3; j++)
      part(gold, 0, 0.085 + j * 0.128, sve ? 0.424 : 0.303, 0.031, 0.032, 0.021)
    if (sve) {
      trimLine(
        body,
        gold,
        [
          [0, 0.321, 0.429],
          [0.182, 0.161, 0.41],
          [0.33, 0.16, 0.33],
          [0.471, 0.293, 0.152],
        ],
        0.014,
      )
      part(lace, -0.369, 0.5, 0.286, 0.082, 0.087, 0.033).rotation.z = 0.8
      part(gold, 0.33, 0.177, 0.324, 0.091, 0.098, 0.037)
      part(cream, 0.33, 0.177, 0.36, 0.069, 0.074, 0.013)
      rod(body, ink, [0.33, 0.18, 0.376], [0.347, 0.224, 0.376], 0.009)
      rod(body, ink, [0.33, 0.18, 0.376], [0.295, 0.17, 0.376], 0.008)
    }
  } else {
    turned(
      body,
      coat,
      [
        [0, -0.46],
        [0.661, -0.46],
        [0.65, -0.36],
        [0.585, -0.152],
        [0.425, 0.152],
        [0.334, 0.284],
        [0.406, 0.554],
        [0.361, h],
        [0.184, h + 0.098],
        [0, h + 0.102],
      ],
      0.83,
    )
    cyl(body, accent, 0, 0.284, 0, 0.371, 0.115, 0.313)
    turned(
      body,
      accent,
      [
        [0.648, -0.463],
        [0.671, -0.462],
        [0.664, -0.389],
        [0.636, -0.389],
      ],
      0.83,
    )
    turned(
      body,
      gold,
      [
        [0.627, -0.346],
        [0.66, -0.346],
        [0.654, -0.316],
        [0.623, -0.316],
      ],
      0.83,
    )
    part(piping, 0, -0.02, -0.315, 0.478, 0.419, 0.32)
    for (let j = -5; j <= 5; j++) {
      let a = j * 0.255
      part(
        lace,
        0.313 * Math.sin(a),
        h + 0.071 - 0.09 * Math.cos(a),
        0.312 * Math.cos(a),
        0.067,
        0.09,
        0.077,
      )
      part(
        gold,
        0.31 * Math.sin(a),
        h - 0.018 - 0.159 * Math.cos(a),
        0.334 * Math.cos(a),
        0.029,
        0.029,
        0.029,
      )
    }
    part(gold, 0, h - 0.162, 0.354, 0.085, 0.101, 0.038)
    part(accent, 0, h - 0.163, 0.387, 0.062, 0.08, 0.025)
  }
  cyl(body, lace, 0, h + 0.076, 0, 0.245, 0.129, 0.248)
  // Articulated elbows and knees. The props are parented to the wrist.
  for (let a of [-1, 1]) {
    let thigh = group(g, a * (sve ? 0.19 : 0.143), hip, 0),
      L = (hip - 0.105) / 2
    let shin = group(thigh, 0, -L, 0)
    for (let m of [thigh, shin])
      oval(m, piping, 0, -L * 0.48, 0, sve ? 0.143 : 0.108, L * 0.68, sve ? 0.145 : 0.121)
    let foot = group(shin, 0, -L, 0)
    oval(foot, shoe, 0, 0, 0.073, 0.131, 0.108, 0.222)
    oval(foot, 0x1a1722, 0, -0.058, 0.081, 0.139, 0.046, 0.227)
    const upper = group(body, width * a, h - 0.041, 0),
      fore = group(upper, 0, -0.335, 0),
      hand = group(fore, 0, -0.322, 0)
    oval(upper, coat, 0, -0.144, 0, isa ? 0.184 : 0.126, isa ? 0.256 : 0.227, isa ? 0.195 : 0.144)
    oval(fore, coat, 0, -0.138, 0, 0.112, 0.218, 0.119)
    cyl(fore, isa ? accent : piping, 0, -0.206, 0, 0.117, 0.098, 0.12)
    cyl(fore, gold, 0, -0.169, 0, 0.119, 0.023, 0.122)
    cyl(fore, lace, 0, -0.263, 0, 0.107, 0.064, 0.11)
    oval(hand, skin, 0, -0.018, 0, 0.093, 0.119, 0.102)
    oval(hand, skin, -a * 0.073, -0.01, 0.056, 0.052, 0.069, 0.054)
    limbs.push({ a, thigh, shin, foot, upper, fore, hand })
  }
  const prop = group(body)
  if (joy) {
    const pen = group(limbs[1].hand, 0, 0, 0.042)
    rod(pen, ink, [0, -0.207, -0.08], [0, 0.296, 0.138], 0.024)
    oval(pen, gold, 0, 0.303, 0.141, 0.029, 0.072, 0.03).rotation.x = 0.43
    const pad = group(limbs[0].hand, 0, -0.065, 0.061)
    shape(pad, 0x91313a, 0, 0, 0, 0.298, 0.382, 0.083)
    shape(pad, cream, 0, 0, 0.039, 0.25, 0.331, 0.02)
    shape(pad, gold, 0, 0, 0.056, 0.061, 0.38, 0.014)
  } else if (sve) {
    const folio = group(limbs[0].hand, 0, -0.166, 0)
    shape(folio, 0x46212c, 0, 0, 0, 0.196, 0.359, 0.551)
    for (let a of [-1, 1]) shape(folio, 0xc36d2c, 0, 0, 0.152 * a, 0.217, 0.383, 0.046)
    shape(folio, gold, 0, 0.038, 0.28, 0.142, 0.089, 0.023)
  } else {
    prop.position.set(0, h - 0.302, 0.559)
    for (let a of [-1, 1]) {
      let leaf = group(prop)
      leaf.rotation.z = a * 0.29
      shape(leaf, 0x116663, a * 0.205, 0, 0, 0.422, 0.05, 0.482)
      shape(leaf, gold, a * 0.2, 0.031, 0, 0.396, 0.022, 0.441)
      shape(leaf, lace, a * 0.2, 0.06, 0, 0.39, 0.052, 0.44)
      for (let j = -2; j <= 2; j++)
        shape(leaf, 0x654132, a * 0.201, 0.09, j * 0.064, 0.285, 0.009, 0.014)
      shape(leaf, gold, a * 0.202, -0.03, 0.015, 0.262, 0.009, 0.044)
    }
    shape(prop, red, 0.024, -0.053, 0.239, 0.044, 0.224, 0.025)
  }
  const line = new T.MeshBasicMaterial({ color: 0x261829, side: T.BackSide }),
    edges = []
  g.traverse((m) => {
    if (m.isMesh && m.geometry === ball && m.scale.length() > 0.343) edges.push(m)
  })
  for (const m of edges) {
    const edge = new T.Mesh(ball, line)
    edge.scale.set(1 + 0.008 / m.scale.x, 1 + 0.008 / m.scale.y, 1 + 0.008 / m.scale.z)
    m.add(edge)
  }
  const rig = { root, g, head, body, hat, eyes, mouth, brows, limbs, loose, prop, hip, shoulder }
  return { root, g, p: root.position, x, z, act: promenade(i, rig, x, z) }
}

// Arc length drives the feet. A brief stop at each end gives every writer time
// for a signature gesture, and the local clock pauses while Mila is talking.
function promenade(i, rig, x, z) {
  const { root, g, head, body, hat, eyes, mouth, brows, limbs, loose, prop } = rig
  const joy = i === 1,
    sve = i === 2,
    isa = i === 3
  const smoke = sve ? cigarette(head, root) : null
  const period = joy ? 12 : sve ? 16 : 14,
    span = joy ? 2.51 : sve ? 2.85 : 2.32
  const tau = Math.PI * 2
  let time = joy ? 0.32 : i,
    phase = 0,
    yaw = 0,
    speed = 0
  const clamp = (v) => Math.max(0, Math.min(1, v))
  const smooth = (v) => clamp(v) ** 2 * (3 - 2 * clamp(v))
  function path(s) {
    const u = (s / period) % 1,
      v = (u * 2) % 1
    const k = smooth((v - 0.18) / 0.82)
    const sign = u < 0.5 ? 1 : -1
    return { dx: span * (2 * k - 1) * sign, dz: 0.65 + 0.68 * Math.sin(k * Math.PI) * sign, turn: sign }
  }
  const start = path(time)
  root.position.set(x + start.dx, 0, z + start.dz)
  return function act(dt, now, gust, p, close) {
    const near = clamp((4.8 - root.position.distanceTo(p)) / 1.7)
    const before = path(time)
    time += dt * (1 - near)
    const { dx, dz, turn } = path(time)
    const dxdt = dx - before.dx,
      dzdt = dz - before.dz,
      distance = Math.hypot(dxdt, dzdt)
    phase += distance * (joy ? 4.55 : sve ? 5.15 : 6.34)
    if (dt > 0) speed += (clamp((distance / dt) * 1.04) - speed) * (1 - Math.exp(-dt * 12))
    root.position.set(x + dx + gust * (sve ? 0.093 : 0.21), 0, z + dz)
    let facing = distance > 0.00001 ? Math.atan2(dxdt, dzdt) : 0.29 * turn
    if (near > 0.49) facing = Math.atan2(p.x - root.position.x, p.z - root.position.z)
    let d = facing - yaw
    yaw += Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-9 * dt))
    g.rotation.y = close ? 0.265 : yaw
    const clock = close ? now : time,
      walk = close ? 0 : speed,
      beat = Math.sin(phase) * walk
    const talk = close ? 1 : 0,
      pose = close ? 0.7 + 0.3 * Math.sin(now * 2.1) : (1 - walk) * (0.5 + 0.5 * Math.sin(clock * 3))
    const sway = walk * Math.cos(phase)
    g.position.y = walk * (joy ? 0.071 : sve ? 0.042 : 0.014) * Math.abs(Math.sin(phase))
    body.rotation.x = (joy ? 0.035 : sve ? -0.062 : 0.018) + Math.sin(clock * 2) * 0.02
    body.rotation.z = (joy ? -0.058 : sve ? 0.01 : 0.034) + (sve ? 0.119 : 0.048) * sway + 0.044 * gust
    body.rotation.y = beat * (isa ? 0.05 : 0.104)
    head.rotation.z =
      (joy ? -0.112 : 0.022) + (joy ? 0.135 : 0.058) * Math.sin(clock * (joy ? 2.61 : 1.72))
    head.rotation.x =
      (isa ? 0.32 * (1 - talk) : 0) + (sve ? 0.096 : 0.064) * Math.sin(clock * (close ? 4 : 2))
    head.rotation.y = (isa ? 0.13 : 0.17) * Math.sin(clock * 1.89) + 0.09 * talk
    for (const eye of eyes) eye.scale.y = 1 - 0.97 * Math.max(0, Math.cos(1.84 * now + i)) ** 156
    for (let j = 0; j < 2; j++)
      brows[j].rotation.z = (j ? 1 : -1) * ((sve ? -0.17 : 0.18) + 0.145 * pose)
    brows[1].position.y = 0.16 + pose * 0.046
    mouth.scale.y = close ? 0.036 + 0.037 * Math.abs(Math.sin(now * 14) * Math.cos(now * 2)) : 0.018
    smoke?.(now, gust, close)
    hat.position.y = (joy ? 0.281 : sve ? 0.33 : 0.323) + gust * (joy ? 0.092 : sve ? 0.026 : 0.009)
    hat.rotation.z = (joy ? -0.15 : sve ? 0.096 : 0) - gust * (joy ? 0.177 : 0.07)
    hat.rotation.x = joy ? 0.097 : sve ? 0.038 : 0
    for (let j = 0; j < loose.length; j++) {
      const m = loose[j]
      m.rotation.x = (isa ? 0.28 : 0.32) + gust * 0.46 + 0.13 * Math.sin(time * 8 + j)
      m.rotation.z = 0.16 * gust + 0.096 * Math.sin(time * 6 + j * 2)
    }
    prop.rotation.x = isa ? -0.58 + 0.045 * Math.sin(clock * 3) : 0
    for (const { a, thigh, shin, foot, upper, fore, hand } of limbs) {
      const flex = Math.max(0, -a * Math.cos(phase)) * walk
      thigh.rotation.x = a * beat * (joy ? 0.41 : sve ? 0.35 : 0.28) - 0.29 * flex
      shin.rotation.x = flex * (joy ? 0.67 : sve ? 0.49 : 0.52)
      foot.rotation.x = -thigh.rotation.x - shin.rotation.x + 0.17 * flex
      upper.rotation.z = a * (sve ? 0.157 : 0.094)
      upper.rotation.x = -thigh.rotation.x * 0.8
      fore.rotation.x = -0.21
      if (joy && a > 0) {
        upper.rotation.x = -0.38 - 0.53 * pose - 0.12 * beat
        fore.rotation.x = -1.11 - 0.77 * pose
        hand.rotation.x = -upper.rotation.x - fore.rotation.x + 0.27 * Math.sin(clock * 5)
        hand.rotation.z = 0.14 + 0.34 * Math.sin(clock * 5.2)
      } else if (joy) {
        hand.rotation.x = -upper.rotation.x - fore.rotation.x - 0.14
      } else if (sve && a > 0) {
        upper.rotation.x = -0.21 - 0.29 * pose - 0.21 * beat
        fore.rotation.x = -1.17 - 0.64 * pose
        fore.rotation.z = -0.94 * pose
      } else if (sve) {
        upper.rotation.x = -0.21 * beat
        fore.rotation.x = 0
        hand.rotation.x = -upper.rotation.x
      } else {
        upper.rotation.x = -0.38
        upper.rotation.z = 0.12 * a
        fore.rotation.x = -1.32
        fore.rotation.z = -0.52 * a
      }
    }
  }
}

export function person(i, x, z) {
  if (i >= 1 && i <= 3) return writer(i, x, z)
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
  } else if (i === 4) {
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
