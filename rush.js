// Each route uses the same 500 ms reel accents, with a different payoff.
;(()=>{
 const routes=[
 // title, art, warning, opening, impact, finish, sound, stop order
 ['雷神降臨',0,'電圧上昇','beam','bolt','glass','crack',[0,1,2]],
 ['福槌一閃',1,'一撃入魂','flame','ring','coins','drum',[1,0,2]],
 ['初夢大波',2,'波乗り開始','sakura','comet','sakura','whoosh',[2,1,0]],
 ['天門開放',3,'神域突入','comet','rainbow','coins','shine',[0,2,1]],
 ['時空逆転',0,'逆回転','ring','glass','bolt','reverse',[2,0,1]],
 ['黄金乱舞',1,'小判注意','coins','flame','coins','rain',[0,1,2]],
 ['春爛漫',2,'桜前線接近','comet','sakura','rainbow','shine',[1,2,0]],
 ['神速突破',3,'限界加速','beam','ring','comet','laser',[0,2,1]],
 ['封印解除',0,'異変発生','bolt','glass','rainbow','freeze',[1,0,2]],
 ['爆福祭',1,'祭り開幕','flame','coins','flame','stamp',[0,1,2]],
 ['流星群',2,'星に願いを','sakura','beam','comet','laser',[2,1,0]],
 ['虹の祝福',3,'天上決戦','ring','rainbow','sakura','shine',[1,2,0]]
 ]
 const stage=document.createElement('div')
 stage.id='stage'
 stage.innerHTML='<div class="signal"></div><div class="cinema"><div></div><span></span></div><button class="push">押せ！</button><div class="seal"></div>'
 document.body.append(stage)
 const [signal,cinema,push,seal]=stage.children
 const art=cinema.firstElementChild,title=cinema.lastElementChild
 let bag=[],last=-1,serial=0
 const pick=a=>a[Math.floor(Math.random()*a.length)]
 window.rush=(power,count)=>{
  const id=++serial
  const at=(time,fn)=>setTimeout(()=>{if(id===serial)fn()},time)
  const sound=name=>window.hit?.(name,power)
  const fx=name=>window.impact?.(name,power)
  const calm=()=>document.body.classList.contains('calm')
  const pulse=(el,frames,ms)=>{if(!calm())el.animate(frames,{duration:ms,easing:'ease-out'})}
  stage.className=''
  if(!bag.length)bag=routes.map((_,i)=>i)
  let ix=pick(bag.filter(n=>n!==last))
  last=ix;bag=bag.filter(n=>n!==ix)
  const [name,pic,warning,opening,slam,end,accent,order]=routes[ix]
  const reverse=ix===4 || Math.random()<.17
  const freeze=ix===8 || Math.random()<.15
  const alarm=power===1 || Math.random()<.28
  const hue=['#b147ff','#ff4a08','#1de4ff','#ffcc11'][pic]
  stage.style.setProperty('--glow',hue)
  stage.style.setProperty('--tilt',pic%2?'6deg':'-6deg')
  signal.textContent=alarm?'⚡　先 バ レ　⚡':warning
  title.textContent=name
  art.style.backgroundPosition='center '+pic*100/3+'%'
  seal.textContent=power===1?'極':count===10?'拾':'開'
  sound('arm')
  sound(alarm?'siren':'whoosh')
  fx(opening)
  stage.classList.add('intro')
  if(alarm)stage.classList.add('alarm')
  ;[500,1000,1500].forEach((t,j)=>at(t,()=>{
   sound(j===2?'stamp':'lock')
   if(j===1)signal.textContent=reverse?'逆 回 転':freeze?'異 変':warning
   if(j===2)fx(freeze?'beam':reverse?'bolt':'ring')
   pulse(document.getElementById('reels'),[{translate:'0 0'},{translate:'0 6px'},{translate:'0 -3px'},{translate:'0 0'}],180)
  }))
  at(1510,()=>{
   if(freeze){stage.classList.add('frozen');sound('freeze')}
   else if(reverse)sound('reverse')
  })
  at(1990,()=>{
   stage.classList.remove('intro','frozen')
   stage.classList.add('scene')
   fx(slam);sound(accent)
   if(freeze)sound('shatter')
  })
  let pushed=false
  function press(){
   if(pushed||id!==serial)return
   pushed=true
   stage.classList.remove('ready')
   stage.classList.add('stamped')
   fx(pic===0?'glass':pic===1?'flame':pic===2?'sakura':'ring')
   sound('stamp')
   if(!calm())navigator.vibrate?.(28)
  }
  push.onclick=press
  at(2290,()=>stage.classList.add('ready'))
  at(2930,()=>{stage.classList.remove('scene');sound('charge')})
  at(3220,press)
  at(3500,()=>{
   stage.className='pause'
   if(freeze||power===1)stage.classList.add('dark')
  })
  at(3990,()=>{
   stage.className=''
   fx(end)
   sound(power===1?'jackpot':end==='coins'?'rain':end==='glass'?'shatter':'shine')
  })
  at(4350,()=>{if(power===1)fx('rainbow')})
  return {order,reverse,freeze}
 }
})()
