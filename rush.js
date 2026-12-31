// Each route uses the same 500 ms reel accents, with a different payoff.
;(()=>{
 const routes=[
 // title, art, warning, opening, impact, finish, sound, stop order
 ['超復活',3,'運命始動','comet','rainbow','coins','boot',[0,1,2]],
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
 window.rush=(power,count,music)=>{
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
  const blackout=ix===0 || (power===1&&Math.random()<.28)
  const reverse=!blackout&&(ix===5 || Math.random()<.14)
  const freeze=!blackout&&(ix===9 || Math.random()<.12)
  const times=blackout?[440,880,1620]:ix===8?[750,1120,1350]:ix===2?[460,840,1520]:[500,1000,1500]
  const easing=ix===8?'cubic-bezier(.6,0,.87,.5)':reverse?'cubic-bezier(.16,.67,.48,.96)':'cubic-bezier(.26,.34,.74,1)'
  const body=document.body
  const gate=()=>{
   body.classList.add('stopped')
   music.pause()
   window.machineLevel(0)
  }
  const release=()=>{
   body.classList.remove('stopped','blackout')
   music.volume=.09
   if(!music.muted&&!document.hidden)music.play().catch(()=>{})
   window.machineLevel(.32)
  }
  if(blackout)at(1180,()=>{
   gate()
   sound('off')
   if(!calm())body.classList.add('blackout')
  })
  if(freeze)at(1570,()=>{gate();sound('freeze')})
  if(blackout||freeze)at(1980,release)
  const flare=(node,color)=>{
   if(!node||calm())return
   const led=document.createElement('u')
   led.className='pulseLED'
   led.style.color=color
   node.append(led)

   setTimeout(()=>led.remove(),410)
  }
  const alarm=power===1 || Math.random()<.28
  const hue=['#b147ff','#ff4a08','#1de4ff','#ffcc11'][pic]
  stage.style.setProperty('--glow',hue)
  stage.style.setProperty('--tilt',pic%2?'6deg':'-6deg')
  signal.replaceChildren(...Array.from({length:3},()=>document.createElement('span')))
  title.textContent=''
  art.style.backgroundPosition='center '+pic*100/3+'%'
  seal.textContent=power===1?'極':count===10?'拾':'開'
  sound('arm')
  sound(alarm?'siren':'whoosh')
  fx(opening)
  stage.classList.add('intro')
  if(alarm){
   stage.classList.add('alarm')
   ;[0,165,330].forEach(t=>at(t,()=>flare(signal,'#ff4500')))
  }
  ;times.forEach((t,j)=>at(t,()=>{
   if(blackout&&j===2)return
   flare(document.querySelectorAll('.drum')[order.indexOf(j)],hue)
   if(!freeze||j!==2){
    const effects=[['bolt','crack'],['flame','drum'],['sakura','whoosh'],['beam','laser']][pic]
    if(j===0||j===2){fx(effects[0]);sound(reverse?'reverse':effects[1])}
   }
   sound(j===2?'stamp':'lock')
   signal.children[j].classList.add('on')
   if(j===2)fx(freeze?'beam':reverse?'bolt':'ring')
   pulse(document.getElementById('reels'),[{translate:'0 0'},{translate:'0 6px'},{translate:'0 -3px'},{translate:'0 0'}],180)
  }))
  at(1510,()=>{
   if(freeze)stage.classList.add('frozen')
   else if(reverse)sound('reverse')
  })
  at(1990,()=>{
   stage.classList.remove('intro','frozen')
   stage.classList.add('scene')
   fx(blackout?'rainbow':slam);sound(blackout?'boot':accent)
   if(blackout){fx('ring');at(2160,()=>sound('jackpot'))}
   else if(pic===1)at(2210,()=>{fx('coins');sound('rain')})
   else if(pic===2)at(2310,()=>{fx('sakura');sound('shine')})
   else if(pic===0)at(2180,()=>{fx('bolt');sound('crack')})
   else at(2280,()=>{fx('comet');sound('laser')})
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
   flare(stage,hue)
   const pack=document.getElementById('pack')
   pulse(pack,[{translate:'0 0'},{translate:'0 -22px'},{translate:'6px 4px'},{translate:'-5px 0'},{translate:'0 0'}],195)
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
  return {order,reverse,freeze,times,easing}
 }
})()
