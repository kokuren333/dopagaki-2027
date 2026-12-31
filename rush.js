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
  // Reel stops, cut-in, pause after the strike. The countdown uses one clock.
  const rhythms=[
   [400,870,1620,2840,410],[310,690,1290,1510,290],
   [480,820,2330,2580,620],[390,940,1560,1940,770],
   [530,1140,1830,2400,890],[440,900,1480,2820,350],
   [340,660,1020,1290,270],[490,970,1670,2030,520],
   [260,490,760,980,200],[480,910,1530,2720,590],
   [420,830,1250,1470,380],[400,850,2100,2420,710],
   [380,730,1380,1960,820]
  ]
  const reprise=reverse&&!freeze
  const pattern=blackout?0:freeze?9:reprise?5:ix
  const [first,second,third,scene,gap]=rhythms[pattern]
  const times=[first,second,third]
  const quick=pattern===8||pattern===6
  const interactive=!quick&&[0,2,4,5,9,10,12].includes(pattern)
  const pause=scene+(interactive?1550:quick?1150:1340)
  const duration=pause+gap
  const pack=document.getElementById('pack')
  pack.getAnimations({subtree:true}).forEach(anim=>{
   if(['tear','drop','charge'].includes(anim.animationName))anim.playbackRate=3500/pause
  })
  if(pattern===2||pattern===11){
   at(second+140,()=>{window.machineLevel(.06);music.volume=.025})
   for(let t=second+350;t<third-90;t+=410)at(t,()=>{
    sound('drum')
    flare(document.querySelectorAll('.drum')[order.indexOf(2)],hue)
   })
  }
  if(reprise){
   at(1640,()=>{window.machineLevel(.04);music.volume=.02})
   at(2030,()=>{
    sound('reverse');fx('beam')
    const strip=document.querySelectorAll('.strip')[order.indexOf(2)]
    if(!strip||calm())return
    const from=-(strip.children.length-1)*100
    strip.animate([{transform:'translateY('+from+'%)'},{transform:'translateY('+(from+520)+'%)',offset:.36},{transform:'translateY('+from+'%)'}],{duration:610,easing:'ease-in-out'})
   })
   at(2640,()=>{sound('stamp');fx('ring')})
  }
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
   window.machineLevel(.21)
  }
  if(blackout)at(1180,()=>{
   gate()
   sound('off')
   if(!calm())body.classList.add('blackout')
  })
  if(freeze)at(1570,()=>{gate();sound('freeze')})
  if(blackout||freeze)at(scene-10,release)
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
  const cue=blackout?0:ix
  window.loadCue?.(cue)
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

  })
  at(scene,()=>{
   stage.classList.remove('intro','frozen')
   window.machineLevel(.21)
   stage.classList.add('scene')
   fx(blackout?'rainbow':slam)
   if(!window.playCue?.(cue))sound(blackout?'boot':accent)
   if(blackout){fx('ring');at(scene+170,()=>sound('jackpot'))}
   else if(pic===1)at(scene+220,()=>{fx('coins');sound('rain')})
   else if(pic===2)at(scene+320,()=>{fx('sakura');sound('shine')})
   else if(pic===0)at(scene+190,()=>{fx('bolt');sound('crack')})
   else at(scene+290,()=>{fx('comet');sound('laser')})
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
  if(interactive)at(scene+210,()=>stage.classList.add('ready'))
  at(scene+940,()=>{stage.classList.remove('scene')})
  if(!quick)at(pause-835,()=>sound('charge'))
  at(pause-310,press)
  at(pause,()=>{
   window.machineLevel(0)
   music.pause()
   stage.className='pause'
   if(freeze||power===1)stage.classList.add('dark')
  })
  at(duration-10,()=>{
   stage.className=''
   fx(end)
   sound(power===1?'jackpot':end==='coins'?'rain':end==='glass'?'shatter':'shine')
  })
  at(duration+350,()=>{if(power===1)fx('rainbow')})
  return {order,reverse,freeze,times,easing,scene,pause,duration}
 }
})()
