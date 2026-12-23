window.play = async (route) => {
  let log = [],
    last = '',
    ticks = 0
  function press(k) {
    onkeydown({ key: k, preventDefault() {} })
    onkeyup({ key: k })
  }
  function path(v) {
    let queue = [[Math.round(p.x), Math.round(p.z), null]],
      seen = new Set()
    for (let [x, z, first] of queue) {
      if (Math.hypot(x - v.x, z - v.z) < 1.25) return first || v
      for (let [a, b] of [
        [x + 1, z],
        [x - 1, z],
        [x, z + 1],
        [x, z - 1],
      ]) {
        let k = a * 1000 + b
        if (
          seen.has(k) ||
          a < -35 ||
          Math.max(Math.abs(a), Math.abs(b)) > 46 ||
          blocks.some(([u, w, c = 7.5, d = 6]) => Math.abs(a - u) < c && Math.abs(b - w) < d)
        )
          continue
        seen.add(k)
        queue.push([a, b, first || { x: a, z: b }])
      }
    }
    throw Error('no path ' + state.id + ' ' + JSON.stringify(v))
  }
  for (let loop = 0; loop < 1800; loop++) {
    if (last !== state.id) {
      log.push((last = state.id))
      ticks = 0
    }
    if (ended()) return log
    if (dlg.open) {
      let i = { start: route, news: route, pawn: route, owner: 1, number: 1, finish: route }[state.id] || 0
      dlg.querySelectorAll('button')[i].click()
      continue
    }
    if (state.id === 'type') {
      for (let k of lines.join(' ')) press(k)
      continue
    }
    const target = () => scraps[0]?.position || people[text()[0]].p
    if (!scraps.length && p.distanceTo(target()) < 3) {
      press('e')
      continue
    }
    let v = path(target())
    for (let j = 0; j < 20; j++) {
      let x = v.x - p.x,
        z = v.z - p.z
      held = { ' ': true, d: x > 0.12, a: x < -0.12, s: z > 0.12, w: z < -0.12 }
      frame(prev + 70)
      if (!window.fast) await new Promise(requestAnimationFrame)
      if (Math.hypot(x, z) < 0.23 || (!scraps.length && p.distanceTo(target()) < 3)) break
    }
    if (++ticks > 220) throw Error('stuck ' + last + JSON.stringify([p, v, target()]))
  }
  throw Error(log.join(','))
}
