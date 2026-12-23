import {
  scene,
  cam,
  r,
  person,
  blocks,
  T,
  machine,
  page,
  waterfront,
  stageSet,
  traffic,
  twilight,
} from './world.js'
import { cast, homes, book, letters, plate } from './story.js'
const $ = (s) => document.querySelector(s),
  dlg = $('dialog'),
  paper = $('#print'),
  people = homes.map(([x, z], i) => person(i, x, z)),
  me = people[0],
  p = me.p
let keys = JSON.parse(localStorage.keys || 'null') || {
    north: 'w',
    south: 's',
    west: 'a',
    east: 'd',
    talk: 'e',
    brace: ' ',
    menu: 'Escape',
  },
  held = {},
  bind,
  audio,
  beat = 0
function tone(f, len = 0.12, v = 0.035, type = 'triangle') {
  if (!audio || !state.sound) return
  let o = audio.createOscillator(),
    a = audio.createGain()
  o.type = type
  o.frequency.value = f
  o.connect(a)
  a.connect(audio.destination)
  a.gain.setValueAtTime(v, audio.currentTime)
  a.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + len)
  o.start()
  o.stop(audio.currentTime + len)
}
let noise,
  air,
  whistle,
  lastBell = -40,
  stepIndex = 0
function windBand(frequency, q) {
  const src = audio.createBufferSource(),
    filter = audio.createBiquadFilter(),
    volume = audio.createGain()
  src.buffer = noise
  src.loop = true
  filter.type = 'bandpass'
  filter.frequency.value = frequency
  filter.Q.value = q
  volume.gain.value = 0
  src.connect(filter).connect(volume).connect(audio.destination)
  src.start()
  return { filter, volume }
}
function sound() {
  if (audio) {
    if (audio.state === 'suspended') audio.resume()
    return
  }
  audio = new AudioContext()
  noise = audio.createBuffer(1, audio.sampleRate * 3, audio.sampleRate)
  let data = noise.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  air = windBand(340, 0.8)
  whistle = windBand(670, 32)
}
function foley(freq, duration, gain) {
  if (!audio || !state.sound) return
  const snap = audio.createBufferSource(),
    band = audio.createBiquadFilter(),
    a = audio.createGain()
  snap.buffer = noise
  band.type = 'bandpass'
  band.frequency.value = freq
  band.Q.value = 0.84
  snap.connect(band).connect(a).connect(audio.destination)
  a.gain.setValueAtTime(gain, audio.currentTime)
  a.gain.exponentialRampToValueAtTime(0.00001, audio.currentTime + duration)
  snap.start(0, Math.random() * 2, duration)
}
function ambience(t, gust, dist, walking, weight) {
  if (!audio) return
  let level = state.sound && !document.hidden ? (dlg.open ? 0.26 : 1) : 0
  const now = audio.currentTime
  air.volume.gain.setTargetAtTime(level * (0.036 + 0.32 * gust), now, 0.15)
  air.filter.frequency.setTargetAtTime(225 + gust * 397, now, 0.1)
  whistle.volume.gain.setTargetAtTime(level * 0.28 * gust * gust, now, 0.18)
  whistle.filter.frequency.setTargetAtTime(580 + gust * 206 + Math.sin(t * 3) * 47, now, 0.18)
  if (dist < 12 && t - lastBell > 10 && !dlg.open) {
    lastBell = t
    for (let j of [0, 240])
      setTimeout(() => {
        tone(1175, 0.77, 0.045, 'sine')
        tone(1745, 0.41, 0.018)
      }, j)
  }
  let step = Math.floor(stride / Math.PI)
  if (walking && step !== stepIndex) {
    stepIndex = step
    foley(step % 2 ? 1220 : 919, 0.122, 0.119)
    tone(weight ? 84 : 116, 0.094, weight ? 0.06 : 0.027)
    if (weight) foley(3560, 0.115, 0.055)
  }
}
// A waltz in D minor, played in phrases with breaks for the harbour.
const bass = [38, 45, 38, 41, 43, 38, 45, 45, 38, 45, 41, 48, 43, 38, 45, 38]
const melody = [
  [69, 74, 77],
  [76, 73, 69],
  [74, 69, 65],
  [69, 72, 77],
  [79, 77, 74],
  [77, 76, 74],
  [73, 71, 69],
  [64, 0, 69],
  [62, 65, 69],
  [73, 76, 81],
  [81, 77, 72],
  [76, 72, 67],
  [70, 74, 79],
  [77, 74, 69],
  [76, 73, 69],
  [74, 0, 0],
]
const pitch = (n) => 440 * 2 ** ((n - 69) / 12)
setInterval(() => {
  if (!audio || !state.sound || document.hidden || state.id === 'type') return
  let bar = Math.floor(beat / 6) % 28,
    k = beat++ % 6
  if (bar >= 16) return
  let base = bass[bar],
    v = dlg.open ? 0.32 : 0.71
  if (!k) tone(pitch(base), 0.63, v * 0.046)
  if (k === 2 || k === 4) for (let n of [base + 12, base + 19]) tone(pitch(n), 0.28, v * 0.015)
  let note = melody[bar][k / 2]
  if (note) {
    tone(pitch(note), 0.52, v * 0.031, 'sine')
    tone(pitch(note + 12), 0.24, v * 0.009)
    foley(1500, 0.046, 0.024 * v)
  }
}, 189)

const fresh = () => ({
  id: 'start',
  x: 20,
  z: -2,
  t: 0,
  words: [],
  sound: true,
  sub: true,
  gossip: 0,
  left: [],
  index: 0,
})
let state = JSON.parse(localStorage.auto || 'null') || fresh(),
  scraps = [],
  message = '',
  until = 0
const text = () => book[state.id],
  key = (k) => (keys[k] === ' ' ? 'Space' : keys[k].toUpperCase()),
  down = (k) => held[keys[k]] || false
function save(slot = 'auto') {
  state.x = p.x
  state.z = p.z
  localStorage[slot] = JSON.stringify(state)
}
function restore(s) {
  state = s
  $('#title').hidden = state.id !== 'start'
  lastBell = -40
  message = ''
  until = 0
  p.set(s.x, 0, s.z)
  dlg.close()
  rebuild()
  save()
}
function rebuild() {
  scraps.forEach((m) => scene.remove(m))
  scraps = state.left.map(() => page())
  paper.hidden = state.id !== 'type'
  document.body.classList.toggle('typing', !paper.hidden)
  if (state.id === 'type') typeset()
  twilight(!!state.heavy || state.id === 'release')
  if (ended()) talk()
  hud()
}
const ended = () => ['poet', 'mila'].includes(state.id)
function hud() {
  const cap = (k) => '<kbd>' + key(k).replaceAll('<', '&lt;') + '</kbd>'
  $('#bar').innerHTML = [
    ['north', 'west', 'south', 'east'].map(cap).join('') + ' Move',
    cap('talk') + ' Talk / lift',
    cap('brace') + ' Brace',
    cap('menu') + ' Journal',
  ]
    .map((k) => '<span>' + k + '</span>')
    .join('')
  if (state.id === 'type') return
  $('#goal').innerHTML =
    '<small>TRIESTE &nbsp; ✦ &nbsp; 20 OCTOBER 1904</small><h2>' +
    text()[1] +
    '</h2><div class=name>' +
    (scraps.length
      ? scraps.length + ' loose in the wind'
      : state.drop
        ? 'Recover the typewriter'
        : cast[text()[0]]) +
    '</div>'
}
function modal(who, title, line, options) {
  $('#title').hidden = true
  dlg.className = cast.includes(who) ? 'stage' : who.includes('Fin') ? 'fin' : ''
  dlg.dataset.actor = cast.indexOf(who)
  const engraved = [1, 2, 3].includes(Number(dlg.dataset.actor))

  if (cast.includes(who))
    for (let j = 0; j < 7; j++)
      setTimeout(
        () =>
          tone(
            (168 + cast.indexOf(who) * 21) * [1, 1.26, 1.1, 1.4, 0.9, 1, 0.81][j],
            0.105,
            0.027,
            'triangle',
          ),
        j * 85,
      )
  held = {}
  dlg.innerHTML = '<small>' + who + '</small><h2>' + title + '</h2><p>' + line + '</p>'
  if (engraved) dlg.insertAdjacentHTML('afterbegin', plate(Number(dlg.dataset.actor)))
  for (let [s, fn] of options) {
    if (!fn) {
      const h = document.createElement('small')
      h.textContent = s
      dlg.append(h)
      continue
    }
    let b = document.createElement('button')
    b.textContent = s
    if (s.startsWith('✉')) b.className = 'mail'
    b.onclick = () => {
      sound()
      tone(360)
      dlg.close()
      fn()
    }
    dlg.append(b)
  }
  if (!dlg.open) dlg.showModal()
}
dlg.oncancel = (e) => {
  e.preventDefault()
  bind = null
  dlg.close()
  if (ended()) talk()
}
function correspondence(name, next = journal) {
  const [mark, title, ...lines] = letters[name]
  modal(mark, title, lines.join('</p><p>'), [
    [next === journal ? 'Back to journal' : 'Keep in journal', next],
  ])
  dlg.className = 'letter'
}
function choose(id, word) {
  const note = {
    again: 'joyce',
    owner: id === 'ledger' ? 'burton' : null,
    ghost: 'burton',
    ledger: 'svevo',
    books: 'burton',
    hats: 'svevo',
    correction: 'proof',
  }[state.id]
  if (note && !state.mail?.includes(note) && !id.startsWith('return')) {
    ;(state.mail ??= []).push(note)
    correspondence(note, () => advance(id, word))
  } else advance(id, word)
}
function journal(note = '') {
  const vocab = state.words.join('<br>') || 'Slavic languages • some Italian • no German'
  const news = state.gossip ? rumor() : 'No street news yet.'
  modal(
    'The Typewriter of Trieste',
    'Mila’s notebook',
    vocab + '<span class=notice>' + news + '</span>',
    [
      ...(state.mail?.length
        ? [
            ['Correspondence  /  fictional papers'],
            ...state.mail.map((n) => ['✉ ' + letters[n][1], () => correspondence(n)]),
          ]
        : []),
      [note || 'Game'],
      [
        'Save',
        () => {
          save('slot')
          journal('Saved in this browser ✓')
        },
      ],
      ...(localStorage.slot ? [['Load', () => restore(JSON.parse(localStorage.slot))]] : []),
      [
        'Music & FX ' + (state.sound ? 'on' : 'off'),
        () => {
          state.sound = !state.sound
          journal()
        },
      ],
      [
        'Captions ' + (state.sub ? 'on' : 'off'),
        () => {
          state.sub = !state.sub
          journal()
        },
      ],
      [
        'New game',
        () =>
          modal('Restart', 'Start over?', 'Your manual save will remain.', [
            ['Restart', () => restore(fresh())],
            ['Cancel', journal],
          ]),
      ],
      [
        'Resume',
        () => {
          if (ended()) talk()
        },
      ],
      ['Select a control to change its key'],
      ...Object.keys(keys).map((k) => [
        k + ' · ' + key(k),
        () => {
          bind = k
          journal()
          dlg.querySelector('p').textContent = 'Press a key for ' + k
        },
      ]),
    ],
  )
  dlg.className = 'notebook'
}
function rumor() {
  return (
    (state.gossip === 1
      ? 'Pina → Lina · '
      : state.gossip === 2
        ? 'Lina → Kraus · '
        : 'Kraus → Svevo · ') +
    (state.lie
      ? [
          '',
          'Mila translates for the Emperor.',
          'Mila speaks for the Crown.',
          'Mila is the Emperor in disguise.',
        ]
      : ['', 'Mila knows three languages.', 'Mila knows thirty languages.', 'Mila invented Esperanto.'])[
      state.gossip
    ]
  )
}
function say(s) {
  message = s
  until = state.t + 4
  foley(2200, 0.23, 0.15)
}
function advance(id, word) {
  if (word && !state.words.includes(word)) {
    state.words.push(word)
    say('New entry   ✦   ' + word)
  }
  if (['honest', 'lie'].includes(id)) {
    state.lie = id === 'lie'
    state.news = state.t + 3
  }
  if (id === 'scraps' || id === 'proofs') {
    let a = id === 'scraps' ? [-31, 43] : [-21, 22]
    state.left = (
      id === 'scraps'
        ? [
            [4, -8],
            [10, -11],
            [-3, -13],
          ]
        : [
            [9, -8],
            [11, -14],
            [-11, -11],
            [2, 8],
          ]
    ).map(([x, z]) => [a[0] + x, a[1] + z])
  }
  if (id === 'carry') {
    state.heavy = true
    state.safe = state.t + 5
    say('Hold ' + key('brace') + ' when the wind gauge turns red.')
  }
  state.id = id
  save()
  rebuild()
  if (!ended() && id !== 'type' && !scraps.length && people[text()[0]].p.distanceTo(p) < 3.2) talk()
}
function talk() {
  let [i, title, line, ...choices] = text()
  if (state.id === 'cop' && state.words.some((w) => w.startsWith('PFAND')))
    line = line.replace('PFANDSCHEIN', 'pawn receipt')
  if (state.id === 'valid') line = line.replace('GÜLTIG.', 'GÜLTIG (valid).')
  if (state.id === 'carry')
    line =
      (state.lie
        ? '“Your Imperial Majesty!” Kraus salutes so hard his hat rotates. “Lina says you are travelling incognito. I’ve alerted the entire district.” '
        : '“Professor! Did you really invent Esperanto?” ') + line
  if (state.id === 'rumour' && !state.lie)
    line =
      'Lina has baked a cake in the shape of a dictionary. “They ordered an unabridged one. I had to borrow a second oven.”'
  if (state.id === 'cake')
    line = (state.lie ? 'LONG LIVE MILA I. ' : 'HAPPY BIRTHDAY ESPERANTO. ') + line
  modal(
    ended() ? 'The Typewriter of Trieste   ✦   Fin' : cast[i],
    title,
    line,
    ended()
      ? [
          ['Play again', () => restore(fresh())],
          ['Journal', journal],
        ]
      : choices.map(([s, id, w]) => [s, () => choose(id, w)]),
  )
}
const lines = ['THE WIND', 'HAS NO PASSPORT', 'YET ENTERS EVERY HOUSE', 'WITHOUT EVEN KNOCKING']
function typeset() {
  let full = lines.join(' '),
    i = state.index
  paper.innerHTML =
    '<section><small>II &nbsp; / &nbsp; THE DEPOSITION &nbsp; ✦ &nbsp; TRIESTE 1904</small><br>Type the sentence, including spaces. Errors cost a letter.<h1>' +
    full.slice(0, i) +
    '<strong>' +
    full.slice(i, i + 1).replace(' ', '␣') +
    '</strong><span style="opacity:.35">' +
    full.slice(i + 1) +
    '</span></h1>' +
    i +
    ' / ' +
    full.length +
    ' strikes<progress value=' +
    i +
    ' max=' +
    full.length +
    '></progress></section>'
  if (i) paper.firstChild.className = 'hit'
}
function interact() {
  if (state.drop) {
    if (Math.hypot(p.x - state.drop[0], p.z - state.drop[1]) < 2.6) {
      state.drop = null
      state.safe = state.t + 6
      hud()
      tone(210)
    }
    return
  }
  let i = people.findIndex((o, i) => i && p.distanceTo(o.p) < 3.2)
  if (i < 1) return
  if (i === text()[0] && !scraps.length) talk()
  else
    modal(
      cast[i],
      'On the street',
      state.gossip && [8, 5, 2].slice(0, state.gossip).includes(i)
        ? rumor()
        : [
            '',
            'I’m writing a novel in instalments. The furniture went first.',
            'I’ve just had my last cigarette. This one is a footnote.',
            'Kindly keep your thumb off the footnotes. It’s rather crowded in here.',
            'Interest is the only thing I take in literature.',
            'No loitering. Unless you have a chair.',
            'Never spit east in February.',
            'Evening edition! Tomorrow’s mistakes today!',
            'I knead for a living. So does Joyce.',
          ][i],
      [['Continue', () => {}]],
    )
}
const norm = (e) => (e.key.length === 1 ? e.key.toLowerCase() : e.key)
onkeydown = (e) => {
  let k = norm(e)
  if (e.repeat) return
  $('#title').hidden = true
  if (bind) {
    e.preventDefault()
    let prev = Object.keys(keys).find((a) => keys[a] === k)
    if (prev) keys[prev] = keys[bind]
    keys[bind] = k
    bind = null
    localStorage.keys = JSON.stringify(keys)
    hud()
    journal()
    return
  }
  if (dlg.open) {
    if (['stage', 'letter', 'engraving'].includes(dlg.className) && ['1', '2', '3'].includes(k))
      dlg.querySelectorAll('button')[Number(k) - 1]?.click()
    return
  }
  sound()
  if ((k === keys.menu && state.id !== 'type') || k === 'Escape') {
    e.preventDefault()
    journal()
    return
  }
  if (state.id === 'type') {
    let full = lines.join(' ')
    if (k.length !== 1) return
    if (full[state.index] === k.toUpperCase()) {
      state.index++
      foley(2260, 0.056, 0.44)
      tone(234, 0.066, 0.053)
      if (full[state.index] === ' ') tone(1374, 0.25, 0.024, 'sine')
    } else {
      state.index = Math.max(0, state.index - 1)
      tone(74)
    }
    if (state.index === full.length) {
      tone(980, 0.6)
      advance('release')
    } else typeset()
    return
  }
  held[k] = true
  if (k === keys.talk) interact()
}
onkeyup = (e) => (held[norm(e)] = false)
onblur = () => (held = {})
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
function move(v, dx, dz) {
  for (let axis of ['x', 'z']) {
    let old = v[axis]
    v[axis] = clamp(old + (axis === 'x' ? dx : dz), axis === 'x' ? -35.25 : -46, 46)
    if (blocks.some(([x, z, w = 7.14, h = 5.75]) => Math.abs(v.x - x) < w && Math.abs(v.z - z) < h))
      v[axis] = old
  }
}
const flakes = Array.from({ length: 18 }, () => {
  let m = page()
  m.scale.setScalar(0.4)
  return m
})
let prev = performance.now(),
  stride = 0,
  vel = new T.Vector3()

function frame(now) {
  requestAnimationFrame(frame)
  let dt = clamp((now - prev) / 1000, 0, 0.075)
  prev = now
  if (dlg.open || state.id === 'type') dt = 0
  let t = (state.t += dt),
    gust = Math.pow((1 + Math.sin(t * 0.82)) / 2, 3),
    force = 0.31 + gust * 2.65,
    heavy = state.heavy && !state.drop,
    brace = down('brace')
  if (state.news && t > state.news && state.gossip < 3) {
    state.gossip++
    state.news = t + 16
    say(rumor())
  }
  let dx = +down('east') - down('west'),
    dz = +down('south') - down('north'),
    walking = dx || dz,
    speed = ((heavy ? 3.1 : 5.7) * (brace ? 0.46 : 1)) / Math.max(1, Math.hypot(dx, dz))
  vel.lerp(
    new T.Vector3(
      dx * speed + (brace || (!walking && !heavy) ? 0 : force * (heavy ? 1 : 0.56)),
      0,
      dz * speed,
    ),
    1 - Math.exp(-dt * (heavy ? 4 : 13)),
  )
  move(p, vel.x * dt, vel.z * dt)
  if (walking) {
    let a = Math.atan2(dx, dz) - me.g.rotation.y
    me.g.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * (1 - Math.exp(-dt * 17))
    stride += dt * (heavy ? 7 : brace ? 8 : 12)
  }
  if (heavy && gust > 0.94 && !brace && t > state.safe && dt) {
    state.drop = [p.x, p.z]
    say('Clang! Lift the machine with ' + key('talk'))
    tone(83, 0.6, 0.12)
    foley(610, 0.34, 0.56)
    hud()
  }
  const speaker = dlg.open && dlg.className === 'stage' ? Number(dlg.dataset.actor) : -1,
    rt = now * 0.001
  waterfront.material.uniforms.clock.value = t
  people.forEach(
    ({ root, g, hat, head, arms, legs, scarf, p: v, x, z, eyes, extras, mouth, act }, i) => {
      root.visible = (speaker < 0 || speaker === i) && (!i || p.distanceTo(v) < 40)
      if (act) return act(dt, rt, gust, p, i === speaker)
      const close = i === speaker
      let a = t * (0.65 + i * 0.115) + i,
        walk = i ? Math.cos(a * 0.53) : walking ? 1 : 0
      if (i) {
        v.x = x + Math.sin(a * 0.53) * 2 + gust * 0.58
        v.z = z + Math.cos(a * 0.53) * 0.74
        g.rotation.y = close
          ? 0.44
          : p.distanceTo(v) < 4
            ? Math.atan2(p.x - v.x, p.z - v.z)
            : walk * 1.45
      }
      if (close) {
        a = rt * 1.7 + i
        walk = 0
      }
      for (let eye of eyes) eye.scale.y = 1 - 0.97 * Math.pow(Math.max(0, Math.sin(rt * 1.85 + i)), 165)
      mouth.scale.y = close ? 0.028 + 0.043 * Math.abs(Math.sin(rt * 16) * Math.sin(rt * 3)) : 0.021
      head.rotation.y = close ? 0.128 * Math.sin(rt * 2) : 0.065 * Math.sin(a * 2)
      head.rotation.x = close ? 0.069 * Math.sin(rt * 4 + i) : 0
      for (let j = 0; j < extras.length; j++)
        extras[j].rotation.z = 0.27 * Math.sin(t * 9 - j * 0.87) - 0.036
      g.rotation.z = (i ? 0.045 * Math.sin(a) : 0) + force * 0.048
      g.position.y = Math.abs(Math.sin(i ? a * 4 : stride)) * Math.abs(walk) * (0.045 + i * 0.008)
      head.rotation.z = 0.09 * Math.sin(a * 2)
      hat.position.x = gust * 0.13
      hat.position.y = 0.31 + gust * (i % 3) * 0.13
      hat.rotation.z = -gust * 0.22
      scarf.rotation.z = 0.17 * Math.sin(t * 9)
      scarf.rotation.y = -g.rotation.y + 0.28
      legs.forEach((l, j) => {
        l.rotation.x = (j ? 1 : -1) * walk * 0.55 * Math.sin(i ? a * 4 : stride)
        arms[j].rotation.z = close
          ? (j ? 1 : -1) * (0.31 + 0.29 * Math.sin(a * 2 + j))
          : i === 3 && j === 0
            ? -0.53
            : 0
        arms[j].rotation.x =
          close && j === 1
            ? -0.72 - 0.58 * Math.sin(a * 3)
            : !i && heavy
              ? -1.17
              : -l.rotation.x + (i ? 0.24 * Math.sin(a * 3 + j) : 0)
      })
    },
  )
  machine.visible = !!state.heavy && speaker < 0
  if (state.drop) {
    let v = new T.Vector3(state.drop[0], 0.18, state.drop[1])
    move(v, force * dt * 0.58, 0)
    state.drop = [v.x, v.z]
    machine.position.copy(v)
    machine.rotation.set(0, t * 0.2, 0)
  } else if (heavy) {
    me.g.updateWorldMatrix(true, false)
    machine.position.set(0.08, 1.02, 0.79).applyMatrix4(me.g.matrixWorld)
    machine.rotation.set(0, me.g.rotation.y, 0.12 * gust)
  }
  flakes.forEach((m, i) => {
    m.position.set(
      p.x + ((t * 2.6 + i * 7 + force * 0.65) % 34) - 17,
      1.6 + Math.sin(t * 2 + i) * 1.4,
      p.z - ((i * 11) % 23) + 4,
    )
    m.visible = speaker < 0
    m.rotation.set(t * 3 + i, t + i, i)
  })
  scraps.forEach((m, i) => {
    let [x, z] = state.left[i]
    m.position.set(x + gust * 1.7, 0.94 + 0.35 * Math.sin(t * 3), z)
    m.rotation.y = Math.sin(t * 3)
  })
  let j = scraps.findIndex((m) => m.position.distanceTo(p) < 2)
  if (j >= 0 && dt) {
    state.left.splice(j, 1)
    foley(3300, 0.21, 0.17)
    tone(720)
    rebuild()
    save()
  }
  if (speaker > 0) {
    const v = people[speaker].p,
      dist = Math.max(speaker === 1 ? 4.21 : 3.84, 4.75 / cam.aspect)
    cam.position.set(v.x + 0.16, 1.69, v.z + dist)
    cam.lookAt(v.x + 0.16, speaker === 1 ? 1.61 : 1.45, v.z)
    cam.setViewOffset(innerWidth, innerHeight, innerWidth * 0.238, 0, innerWidth, innerHeight)
  } else {
    if (cam.view?.enabled) cam.clearViewOffset()
    const quay = clamp((-p.x - 24) / 7, 0, 1)
    cam.position.set(p.x + quay * 1.23, 4.8 + quay * 0.78, p.z + 7.54 + quay * 1.8)
    cam.lookAt(p.x - quay * 1.15, 1.05 + quay * 0.42, p.z - 1.3)
  }
  stageSet(p, speaker > 0)
  ambience(t, gust, traffic(t, gust, p, speaker > 0), walking, heavy)
  cam.updateMatrixWorld()
  let target = state.drop
    ? machine
    : scraps.length
      ? scraps.reduce((a, b) => (a.position.distanceTo(p) < b.position.distanceTo(p) ? a : b))
      : people[text()?.[0] || 1].root
  drawMap(target.position)
  let d = target.position.distanceTo(p),
    u = target.position.clone()
  u.y = scraps.length ? 1.7 : 3.25
  u.project(cam)
  let pin = $('#pin')
  pin.hidden = state.id === 'type' || ended() || d < 3.15
  let sx = target.position.x - p.x,
    sz = target.position.z - p.z
  pin.style.left = clamp(sz > 3 ? 50 + sx * 2 : (u.x + 1) * 50, 7, 93) + '%'
  pin.style.top = clamp(sz > 3 ? 82 : (1 - u.y) * 50, Math.abs(sx) > 6 ? 34 : 16, 82) + '%'
  pin.textContent =
    (target.position.z > p.z + 3
      ? '↓ '
      : target.position.x > p.x + 5
        ? '→ '
        : target.position.x < p.x - 5
          ? '← '
          : '↑ ') +
    Math.ceil(d) +
    ' m'
  let hint = $('#hint'),
    near = people.find((o, i) => i && p.distanceTo(o.p) < 3.2)
  hint.hidden =
    state.id === 'type' || dlg.open || !(near || (state.drop && d < 2.6) || (until > t && state.sub))
  hint.textContent =
    state.drop && d < 2.6
      ? key('talk') + '  Lift'
      : until > t && state.sub
        ? message
        : near
          ? key('talk') + '  ' + cast[people.indexOf(near)]
          : message
  $('#wind').classList.toggle('alarm', gust > 0.55 && !brace)
  $('#wind').innerHTML =
    '<small>Bora &nbsp; ⟶</small><h2>' +
    '▰'.repeat(Math.ceil(force * 2)) +
    '<span style="opacity:.23">' +
    '▰'.repeat(6 - Math.ceil(force * 2)) +
    '</span></h2><i>' +
    (brace ? 'Braced' : gust > 0.55 ? 'Brace now!' : heavy ? 'Carrying · 14 kg' : 'Eastward') +
    '</i>'
  r.render(scene, cam)
}
restore(state)
requestAnimationFrame(frame)
setInterval(() => save(), 2500)
onpagehide = () => save()
const chart = $('#map').getContext('2d')
function drawMap(v) {
  chart.setTransform(2, 0, 0, 2, 0, 0)
  chart.fillStyle = '#173745'
  chart.fillRect(0, 0, 196, 196)
  chart.save()
  chart.translate(98, 98)
  let mx = clamp(p.x, -19, 24),
    mz = clamp(p.z, -22, 22)
  chart.scale(1.78, 1.78)
  chart.translate(-mx, -mz)
  chart.fillStyle = '#edd8ab'
  chart.fillRect(-36, -48, 91, 96)
  chart.fillStyle = '#ccac73'
  for (let x of [-10.5, 10.5, 31.5]) chart.fillRect(x - 0.42, -48, 0.84, 96)
  chart.fillStyle = '#887051'
  for (let [x, z, w = 7, h = 5.5] of blocks) chart.fillRect(x - w, z - h, 2 * w, 2 * h)
  chart.fillStyle = '#619899'
  for (let i = -11; i <= 11; i++) chart.fillRect(-54, i * 4, 14, 0.45)
  chart.restore()
  chart.strokeStyle = '#2a2633'
  chart.lineWidth = 1.8
  for (let [a, c, b] of [
    [v, '#c93320', 7],
    [p, '#fffcea', 4.8],
  ]) {
    let x = (a.x - mx) * 1.78,
      z = (a.z - mz) * 1.78,
      l = Math.max(1, Math.hypot(x, z) / 83)
    chart.beginPath()
    chart.arc(98 + x / l, 98 + z / l, b, 0, 7)
    chart.fillStyle = c
    chart.fill()
    chart.stroke()
  }
  chart.fillStyle = '#192b38'
  chart.fillRect(84, 0, 28, 22)
  chart.font = 'bold 14px Georgia'
  chart.fillStyle = '#ffde88'
  chart.fillText('N', 92, 16)
}
