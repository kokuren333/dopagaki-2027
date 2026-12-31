// One-shot effects, all times relative to the triggering animation.
;(() => {
  let ctx, limiter, output, noise, muted = false
  const random = Math.random
  const recent = new Map()
  function arm() {
    if (!ctx) {
      const Audio = window.AudioContext || window.webkitAudioContext
      if (!Audio) return
      ctx = new Audio({ latencyHint: 'interactive' })
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
      const samples = noise.getChannelData(0)
      for (let i = 0; i < samples.length; i++) samples[i] = random() * 2 - 1
      // Limit the entire effects mix, leaving room for the pack sound.
      limiter = ctx.createWaveShaper()
      limiter.curve = Float32Array.from({length: 2049}, (_, i) => .26 * Math.tanh(2.5 * (i / 1024 - 1)))
      output = ctx.createGain()
      output.gain.value = muted ? 0 : 1
      limiter.connect(output).connect(ctx.destination)
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {})
  }
  // Decode only the selected cinematic effect during the first two reel beats.
  const clips=new Map()
  window.loadCue=index=>{
    arm()
    if(!ctx||clips.has(index))return
    clips.set(index,null)
    fetch('sfx/'+index+'.mp3').then(res=>{
      if(!res.ok)throw new Error(res.status)
      return res.arrayBuffer()
    }).then(data=>ctx.decodeAudioData(data)).then(buffer=>clips.set(index,buffer))
      .catch(()=>clips.delete(index))
  }
  window.playCue=index=>{
    const buffer=clips.get(index)
    if(!buffer||!ctx||muted)return false
    const voice=ctx.createBufferSource()
    voice.buffer=buffer
    const level=ctx.createGain()
    level.gain.value=.92
    voice.connect(level).connect(output)
    voice.start()
    return true
  }
  function hit(name, power = .7) {
    if (name === 'mute' || name === 'unmute') {
      muted = name === 'mute'
      if (!muted) arm()
      if (output) output.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, .005)
      return
    }
    if (name === 'arm') return arm()
    if (muted) return
    if (!ctx) arm()
    if (!ctx || ctx.state === 'closed') return
    const now = ctx.currentTime
    if (now - recent.get(name) < .03) return
    recent.set(name, now)
    const p = Math.min(1, Math.max(0, Number(power) || 0))
    function sweep(t, len, a, b, amp, kind='sine', pan=0, rise=.002) {
      const start = now + t, end = start + len
      const hiss = kind === 'noise'
      const src = hiss ? ctx.createBufferSource() : ctx.createOscillator()
      let tone = src
      if (hiss) {
        src.buffer = noise
        src.loop = true
        tone = ctx.createBiquadFilter()
        tone.type = 'bandpass'
        tone.Q.value = .9
        src.connect(tone)
      } else src.type = kind
      tone.frequency.setValueAtTime(a, start)
      tone.frequency.exponentialRampToValueAtTime(b, end)
      const env = ctx.createGain()
      env.gain.setValueAtTime(0, start)
      env.gain.linearRampToValueAtTime(amp * (.58 + .42 * p), start + rise)
      env.gain.exponentialRampToValueAtTime(.0001, end - .002)
      env.gain.linearRampToValueAtTime(0, end)
      tone.connect(env)
      if (pan && ctx.createStereoPanner) {
        const stereo = ctx.createStereoPanner()
        stereo.pan.value = pan
        env.connect(stereo).connect(limiter)
      } else env.connect(limiter)
      if (hiss) src.start(start, random())
      else src.start(start)
      src.stop(end)
    }
    const air = (t, d, a, b, v, pan, rise) => sweep(t,d,a,b,v,'noise',pan,rise)
    const thud = (t, weight) => {
      sweep(t,.34,168,39,.5*weight)
      sweep(t,.105,345,68,.26*weight,'triangle')
    }
    switch (name) {
      case 'off':
        air(0,.024,7500,320,.85)
        sweep(0,.085,1560,81,.54,'triangle')
        sweep(.012,.158,940,39,.72)
        sweep(.044,.116,240,33,.48,'sine')
        sweep(.07,.115,3750,710,.13)
        break
      case 'boot':
        thud(0,1.15)
        air(0,.35,400,9300,.55,0,.055)
        for (const v of [-1,1])sweep(0,.42,140,3200+v*120,.2,'triangle',v*.8,.12)
        break
      case 'siren':
        for (let i=0;i<3;i++) {
          const t=i*.165
          sweep(t,.103,440,1170,.15,'sawtooth',-.3,.083)
          sweep(t+.083,.085,1170,445,.175,'triangle',.3,.031)
        }
        break
      case 'lock':
        air(0,.045,4200,800,.54)
        sweep(.015,.092,660,280,.26,'triangle')
        sweep(.039,.156,1460,1440,.105)
        break
      case 'charge':
        for (const side of [-1,1]) sweep(0,.85,110,1450+side*65,.14,'triangle',side*.62,.75)
        air(0,.86,180,7700,.4,0,.8)
        break
      case 'crack':
        for (let i=0;i<7;i++) air(i*.022,.088,7800,660,.66-i*.06,random()*2-1)
        air(.072,1.16,345,78,.79)
        thud(.063,1)
        break
      case 'freeze':
        sweep(0,.34,2450,45,.155,'square',0,.081)
        air(0,.303,7200,255,.38)
        sweep(.24,.075,92,37,.42)
        break
      case 'reverse':
        air(0,.465,260,4500,.58,0,.435)
        sweep(0,.46,66,945,.22,'sawtooth',0,.431)
        thud(.444,1)
        sweep(.446,.43,1140,2900,.199,'triangle')
        break
      case 'shatter':
        air(0,.38,3300,8900,.66)
        for (let i=0;i<22;i++) {
          const f = 1320+random()*4880
          sweep(.51*random()**2,.11+random()*.28,f,f*.89,.083,'sine',random()*2-1)
        }
        break
      case 'stamp':
        sweep(0,.17,235,79,.47,'triangle')
        air(0,.083,1600,450,.79)
        air(.055,.071,3100,740,.24)
        break
      case 'rain':
        for (let i=0;i<20+10*p;i++) {
          const t = random()*1.25, pan=random()*1.8-.9, f=1040+random()*960
          sweep(t,.248,f,f*.989,.102,'sine',pan)
          sweep(t+.009,.121,f*2.34,f*2.32,.055,'sine',pan)
          air(t,.042,5500,3100,.21,pan)
        }
        break
      case 'jackpot':
        thud(0,1)
        air(.008,.99,8100,400,.56)
        for (const side of [-1,1]) {
          sweep(.03,.3,330,1650+side*20,.22,'triangle',side*.69,.146)
          sweep(.192,1.73,1670+side*9,1660+side*6,.112,'sine',side*.71)
          sweep(.192,.84,3940+side*14,3900,.068,'sine',side*.63)
        }
        thud(.192,.9)
        break
      case 'tear':
        for(let j=0;j<9;j++)air(j*.012,.038,2600+460*j,700,.36,j*.16-.65)
        sweep(.084,.096,1160,320,.14,'triangle')
        break
      case 'pop':
        sweep(0,.129,280+110*p,1200+880*p,.27,'sine',random()-.5,.032)
        air(.026,.044,3200,8700,.21)
        break
      case 'shine':
        for (let i=0;i<11;i++) {
          const f=1400+1600*random()
          sweep(i*.043,.48,f,f*1.07,.075,'sine',Math.sin(i*.83)*.86,.038)
        }
        air(0,.87,2600,9000,.14,0,.31)
        break
      case 'drum':
        sweep(0,.47,148,74,.48)
        sweep(0,.265,245,165,.226)
        air(0,.104,2200,220,.39)
        break
      case 'laser':
        sweep(0,.334,3300,72,.22,'triangle',-.47)
        sweep(.038,.331,2750,65,.14,'sawtooth',.47)
        break
      case 'whoosh':
        air(0,.287,165,3900,.58,-.74,.224)
        air(.17,.302,4400,350,.54,.74,.066)
        break
    }
  }
  window.hit = (name, power) => {
    try { hit(name, power) } catch (err) { console.warn('Effect unavailable', err) }
  }
})()
