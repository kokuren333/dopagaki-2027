// Mechanical and foil effects. All cues use the audio clock, including the stop.
(() => {
  let ctx, white, master, muted = false, lastTick = -1
  const voices = new Set()
  function init() {
    const Audio = window.AudioContext || window.webkitAudioContext
    if (!Audio) return
    ctx = new Audio({ latencyHint: 'interactive' })
    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -13
    comp.knee.value = 9
    comp.ratio.value = 6
    comp.attack.value = .002
    comp.release.value = .1
    master = ctx.createGain()
    master.gain.value = muted ? 0 : .72
    comp.connect(master).connect(ctx.destination)
    white = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const data = white.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    return comp
  }
  let bus
  window.machineLevel = value=>{
    if(!master)return
    master.gain.cancelScheduledValues(ctx.currentTime)
    master.gain.setTargetAtTime(muted?0:value,ctx.currentTime,.004)
  }
  function play(action, power = .5) {
    if (action === 'mute' || action === 'unmute') {
      muted = action === 'mute'
      if (master) master.gain.setTargetAtTime(muted ? 0 : .72, ctx.currentTime, .007)
      if (muted) return
      action = 'tick'
    }
    if (!bus) bus = init()
    if (!bus) return
    if (ctx.state !== 'running') ctx.resume().catch(() => {})
    const now = ctx.currentTime
    const p = Math.max(0, Math.min(1, power))
    const rand = Math.random
    function sweep(t, duration, from, to, volume, type = 'sine', pan = 0, attack = .002) {
      const start = now + t, end = start + duration
      const noise = type === 'noise'
      const src = noise ? ctx.createBufferSource() : ctx.createOscillator()
      let part = src
      if (noise) {
        src.buffer = white
        src.loop = true
        part = ctx.createBiquadFilter()
        part.type = 'bandpass'
        part.Q.value = 1.15
        src.connect(part)
      } else src.type = type
      part.frequency.setValueAtTime(from, start)
      part.frequency.exponentialRampToValueAtTime(to, end)
      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0, start)
      gain.gain.linearRampToValueAtTime(volume, start + attack)
      gain.gain.exponentialRampToValueAtTime(volume * .003, end - duration * .015)
      gain.gain.linearRampToValueAtTime(0, end)
      part.connect(gain)
      if (pan && ctx.createStereoPanner) {
        const stereo = ctx.createStereoPanner()
        stereo.pan.value = pan
        gain.connect(stereo).connect(bus)
      } else gain.connect(bus)
      voices.add(src)
      src.onended = () => voices.delete(src)
      if (noise) src.start(start, rand())
      else src.start(start)
      src.stop(end)
    }
    function slam(t, v) {
      sweep(t, .38, 185, 37, .73 * v)
      sweep(t, .12, 460, 83, .34 * v, 'triangle')
      sweep(t, .18, 5600, 440, .52 * v, 'noise')
    }
    function coin(t, f, v, pan) {
      sweep(t, .36, f * 1.06, f, v, 'sine', pan)
      sweep(t, .14, f * 2.56, f * 2.52, v * .52, 'sine', pan)
      sweep(t + .012, .065, 6200, 1600, v, 'noise', pan)
    }
    if (action === 'tick') {
      if (now - lastTick < .095 || muted) return
      lastTick = now
      coin(0, 1050 + rand() * 780, .046, rand() - .5)
    }
    if (action === 'start') {
      window.machineLevel(.48)
      for (const src of voices) src.stop(now)
      slam(0, .85)
      // Pull tab, rip across the foil, then engage the reel.
      sweep(.04, .26, 320, 1980, .17, 'triangle')
      sweep(.1, .48, 650, 8400, .38, 'noise', 0, .28)
      for (let i = 0; i < 23; i++) {
        sweep(.125 + i * .015 + rand() * .006, .038, 2000 + rand() * 6500,
              620, .19 + rand() * .19, 'noise', i / 14 - .8)
      }
      for (let i = 1; i <= 3; i++) {
        slam(i * .5, .63)
        coin(i * .5, 960 + rand() * 150, .11, i % 2 ? -.45 : .45)
      }
      for (let i = 0; i < 24; i++) {
        const x = i / 24
        const t = .5 + 1.5 * (1.6 * x - .6 * x * x)
        sweep(t, .051, 570 + x * 620, 145, .23, 'triangle', Math.sin(i * .5) * .6)
        sweep(t, .035, 4700, 1200, .27, 'noise')
      }
      sweep(.5, 1.5, 105, 1040, .109, 'triangle', 0, 1.38)
      sweep(1.25, .75, 300, 5800, .42, 'noise', 0, .689)
      // Two-second cut-in. Sweep down against an accelerating lock.
      slam(2, 1.25)
      sweep(2, .83, 1850, 105, .215, 'sawtooth')
      sweep(2, .76, 6400, 310, .58, 'noise')
      for (let i = 0; i < 2; i++) {
        sweep(2.03 + i * .07, .54, 580, 2170, .17, 'triangle', i ? -.6 : .6)
      }
      sweep(2.5, .989, 140, 1350 + 650 * p, .14, 'triangle', 0, .94)
      sweep(2.5, .989, 220, 8800, .38, 'noise', 0, .94)
      for (let i = 0; i < 16; i++) {
        if (i < 8 && i % 2) continue
        const t = 2.5 + i / 16
        sweep(t, .054, 310, 67, .45)
        sweep(t, .047, 2300 + 100 * i, 850, .205, 'triangle', i % 2 ? -.57 : .57)
      }
    }
    if (action === 'reveal') {
      window.machineLevel(.65)
      slam(0, 1.35)
      sweep(0, 1.54, 6100, 310, .64, 'noise')
      sweep(.035, .67, 310, 2740, .26, 'triangle')
      // An inharmonic struck bell and two offset reflections.
      for (const [t, v, pan] of [[0, 1, 0], [.19, .29, -.72], [.38, .14, .72]]) {
        for (const [f, amp] of [[655,.21],[1313,.14],[1793,.068],[2841,.047],[3965,.027]]) {
          sweep(t, 2.45, f * 1.017, f, amp * v, 'sine', pan)
        }
      }
      for (let i = 0; i < 10 + 16 * p; i++) {
        const x = rand()
        coin(.14 + x * x * 1.69, 910 + rand() * 1280, .11 - x * .065, rand() * 1.8 - .9)
      }
    }
  }
  window.sfx = (action, power) => {
    try { play(action, power) } catch (error) { console.warn('Audio unavailable', error) }
  }
})()


