;(() => {
  const css = document.createElement('style')
  css.textContent = `
  #grid button.bonus {animation:none}
  #grid button.bonus[data-tier="gold"] {border-color:#fffbb9;box-shadow:0 0 0 2px #ff9e00,0 0 15px #ffbf23}
  #grid button.bonus[data-tier="prism"] {border-color:transparent;background:linear-gradient(var(--hue),var(--hue)) padding-box,linear-gradient(145deg,#ff718b,#ffe78e,#82ffb6,#77e9ff,#dd9bff,#ff74bc) border-box;box-shadow:0 0 0 1px white,0 0 17px #ff7ef7}
  #grid button.bonus b {white-space:nowrap}
  #grid button.bonus[data-tier="prism"] b {font-size:clamp(9px,min(1.65vw,1.85svh),17px)}
  @media(max-width:600px){#grid button.bonus[data-tier="prism"] b{font-size:clamp(9px,1.45svh,13px)}}
  @media(max-height:620px){#grid button.bonus[data-tier="prism"] b{font-size:9px}}
  #grid button.turning {background:transparent!important;box-shadow:none!important;border-color:transparent!important;overflow:visible;transform:none}
  #grid button.turning:after {display:none}
  #grid .turning strong,#grid .turning em {display:block;pointer-events:none;border-radius:9px;box-shadow:0 0 0 2px #ffe499,0 0 10px #ffaf32a6}
  #grid .turning strong {overflow:hidden;background:var(--hue);animation:bonusFace .38s var(--turn) both}
  #grid .turning em {position:absolute;inset:0;display:grid;place-items:center;color:#fff8b4;text-shadow:0 2px #5e1012,0 0 9px #ffd26b;font:900 clamp(20px,4svh,48px)/1 serif;outline:1px solid #ffdf84;outline-offset:-5px;
    background:radial-gradient(circle closest-side,#bd1032 54%,#fff299 56%,#81102e 59%,#fec355 62%,transparent 64%),repeating-conic-gradient(#ffcb522b 0deg 7deg,transparent 7deg 15deg),linear-gradient(145deg,#241249,#7c215c,#23073c);
    animation:bonusBack .16s var(--turn) both}
  #grid .turning em:before,#grid .turning em:after {content:"✦";position:absolute;font-size:.4em;top:10%;left:12%}
  #grid .turning em:after {inset:auto 12% 10% auto}
  #grid .turning em.charge {animation:bonusRise .26s calc(var(--turn) - .26s) forwards,bonusBack .16s var(--turn) forwards}
  #grid .turning[data-tier="prism"] em {--foil:linear-gradient(125deg,#fc3785,#ffdf6d,#80fffd,#a57fff,#ff90c7)}
  @keyframes bonusRise {
    45% {filter:brightness(1.4);transform:rotate(-4deg) scale(1.06)}
    55%,100% {background:radial-gradient(circle closest-side,#9c032b 56%,#fff 58%,transparent 63%),var(--foil,linear-gradient(145deg,#f3920a,#fffecb,#ffb60f,#fffebf));box-shadow:0 0 0 2px white,0 0 20px #ffda42}
    70% {transform:rotate(3deg) scale(1.08)}
  }
  @keyframes bonusBack {
    from {transform:perspective(550px) rotateY(0deg)}
    to {transform:perspective(550px) rotateY(90deg);visibility:hidden}
  }
  @keyframes bonusFace {
    0%,42% {transform:perspective(550px) rotateY(-90deg);visibility:hidden}
    43% {transform:perspective(550px) rotateY(-89deg);visibility:visible;filter:brightness(1.9)}
    76% {transform:perspective(550px) rotateY(9deg) scale(1.07)}
    100% {transform:none;filter:none}
  }`
  document.head.append(css)
  let finish
  window.bonusShow = cards => {
    finish?.()
    const grid = document.getElementById('grid')
    const batch = document.getElementById('batch')
    const calm = document.getElementById('calm')
    const buttons = Array.from(grid.children)
    if (cards.length !== buttons.length || !buttons.length) return
    const timers = []
    const order = buttons.map((_,k) => k)
    // Save the strongest pull for the finale without changing the grid or draw order.
    const last = order.reduce((a,b) => cards[a].power > cards[b].power ? a : b)
    order.push(...order.splice(last,1))
    const settle = btn => {
      if (!btn.classList.contains('turning')) return
      btn.replaceChildren(...btn.firstElementChild.childNodes)
      btn.classList.remove('turning')
    }
    const stop = () => {
      timers.forEach(clearTimeout)
      buttons.forEach(settle)
      batch.removeEventListener('click',stop,true)
      calm?.removeEventListener('change',stop)
      finish = null
    }
    const at = (ms,fn) => timers.push(setTimeout(() => {
      if (batch.hidden || document.body.classList.contains('calm')) stop()
      else fn()
    },ms))
    const reduced = document.body.classList.contains('calm')
    order.forEach((index,k) => {
      const btn = buttons[index]
      const {power,i} = cards[index]
      const rare = i===8 || i===0
      const gold = i===7 || i===1
      const finale = k===order.length-1
      const time = finale ? 1990 : 270+k*154
      btn.classList.add('bonus')
      btn.dataset.tier = rare ? 'prism' : gold ? 'gold' : 'normal'
      if (reduced) return
      btn.style.setProperty('--turn',time+'ms')
      const face = document.createElement('strong')
      const back = document.createElement('em')
      face.append(...btn.childNodes)
      back.setAttribute('aria-hidden','true')
      back.textContent = '福'
      btn.append(face,back)
      btn.classList.add('turning')
      if (rare || gold || finale) {
        back.className = 'charge'
        at(time-190,() => {
          back.textContent = rare ? '極' : gold ? '金' : '結'
          if (finale || rare) window.hit?.('shine',power)
        })
      }
      at(time+160,() => {
        window.hit?.(rare ? 'jackpot' : gold || finale ? 'stamp' : 'pop',power)
        if (finale || rare) window.impact?.(rare ? 'coins' : gold ? 'ring' : 'sakura',power)
      })
      at(time+390,() => settle(btn))
    })
    if (reduced) return
    finish = stop
    batch.addEventListener('click',stop,true)
    calm?.addEventListener('change',stop)
    at(2420,stop)
  }
})()
