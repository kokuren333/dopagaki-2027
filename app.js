const $=id=>document.getElementById(id)
const ranks=['Super大凶','大凶','凶','末吉','小吉','中吉','吉','大吉','Hyper大吉']
const odds=[1,4,10,12,15,18,20,17,3]
const colors=['#620094','#192874','#085596','#007565','#317514','#0076ab','#af185d','#b11202','#99194a']
const sheet=new Image()
sheet.src='sheep.webp'
const card=$('card'), paper=$('print'), c=paper.getContext('2d'), calm=$('calm')
let busy=false, muted=false
$('rates').innerHTML=ranks.map((r,i)=>'<div>'+r+'<span>'+odds[i]+'%</span></div>').reverse().join('')
$('info').onclick=()=>document.querySelector('dialog').showModal()
$('closeInfo').onclick=()=>document.querySelector('dialog').close()
calm.checked=matchMedia('(prefers-reduced-motion:reduce)').matches
calm.onchange=()=>document.body.classList.toggle('calm',calm.checked)
calm.onchange()
$('sound').onclick=()=>{
 muted=!muted; music.muted=muted;if(!muted)playMusic()
 $('sound').querySelector('span').textContent=muted?'OFF':'ON'
 window.hit?.(muted?'mute':'unmute')
 window.sfx?.(muted?'mute':'unmute')
}
function draw(f,n,i){
 c.clearRect(0,0,840,1200)
 c.save()
 const clip=(x,y,w,h,r)=>{
  c.beginPath()
  if(c.roundRect)c.roundRect(x,y,w,h,r)
  else{
   c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r)
   c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r)
  }
  c.clip()
 }
 clip(0,0,840,1200,59)
 const hue=colors[i]
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 function line(str,y,size,col,max=740,stroke=0){
 c.font='900 '+size+'px "Yu Gothic",sans-serif'
 c.textAlign='center'
 c.lineJoin='round'
 if(stroke){c.strokeStyle='#320d1a';c.lineWidth=stroke;c.strokeText(str,420,y,max)}
 c.fillStyle=col;c.fillText(str,420,y,max)
 }
 const gold=c.createLinearGradient(0,0,840,1200)
 ;['#fff5ac','#bb6605','#fffcdc','#ffb01a','#fffaaf','#974300','#fffeba'].forEach((v,k)=>gold.addColorStop(k/6,v))
 rect(0,0,840,1200,gold);clip(16,16,808,1168,43);rect(16,16,808,1168,hue)
 clip(26,26,788,1148,33);rect(26,26,788,1148,gold);clip(32,32,776,1136,27);rect(32,32,776,1136,'#fff7e1')
 rect(32,32,776,75,hue)
 line('✦　新春 2027　・　第 '+n+' 番　✦',85,38,'#fff3c1')
 rect(32,107,776,462,hue)
 c.save();clip(32,107,776,462,33)
 if(sheet.naturalWidth)c.drawImage(sheet,i%3*418+6,Math.floor(i/3)*418+67,406,260,32,107,776,497)
 c.restore()
 rect(32,569,776,116,hue);rect(32,569,776,7,gold);rect(32,678,776,7,gold)
 line(f.rank,661,100,'#ffec85',695,13)
 line(f.title,757,53,hue)
 const chars=Array.from(f.poem),lines=[]
 while(chars.length){let count=18;while(/[、。！？）」』…]/.test(chars[count]||''))count++;lines.push(chars.splice(0,count).join(''))}
 lines.forEach((t,k)=>line(t,924+(k-(lines.length-1)/2)*51,38,'#311921',712))
 rect(55,1057,730,3,hue)
 line('ラッキーアイテム　'+f.lucky,1110,35,hue)
 line('ドパガキおみくじ　◆　全150種',1153,26,'#805336')
 c.restore()
 paper.setAttribute('aria-label',[n+'番',f.rank,f.title,f.poem,f.lucky].join('　'))
 $('save').onclick=()=>{
  const modal=$('photos'), img=$('photo')
  img.src=paper.toDataURL('image/png')
  const hint=$('hint'),native=$('native')
  hint.textContent=matchMedia('(pointer:coarse)').matches?'画像を長押しして写真に保存':'画像を右クリックして保存'
  native.hidden=true
  modal.showModal()
  paper.toBlob(blob=>{
   if(!blob||!modal.open||!navigator.canShare)return
   const data={files:[new File([blob],'omikuji-'+n+'.png',{type:'image/png'})]}
   if(!navigator.canShare(data))return
   native.hidden=false
   native.onclick=()=>navigator.share(data).catch(err=>{
    if(err.name!=='AbortError')hint.textContent='画像を長押しして保存してください'
   })
  })
 }
 $('dismiss').onclick=()=>$('photos').close()
 const text='第'+n+'番【'+f.rank+'】「'+f.title+'」\n'+f.poem.split('。')[0].slice(0,32)+'。\n#ドパガキおみくじ #おみくじ2027'
 $('share').href='https://twitter.com/intent/tweet?'+new URLSearchParams({text,url:'https://kokuren333.github.io/dopagaki-2027/'})
}
const music=new Audio('bgm.mp3')
music.loop=true
music.volume=.33
function playMusic(){if(!muted)music.play().catch(()=>{})}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)music.pause()
 else if(!muted && music.currentTime>0)playMusic()
})
function pick(){
 let roll=Math.random()*100
 const i=odds.findIndex(p=>(roll-=p)<0)
 const group=fortunes.filter(f=>f.rank===ranks[i])
 const f=group[Math.floor(Math.random()*group.length)],n=fortunes.indexOf(f)+1
 const power=[1,.75,.35,.25,.4,.55,.65,.88,1][i]
 return {f,n,i,power}
}
function showOne({f,n,i},multiple){
 $('batch').hidden=true
 $('back').hidden=false
 $('return').hidden=!multiple
 draw(f,n,i)
 if(!sheet.naturalWidth)sheet.onload=()=>draw(f,n,i)
}
$('return').onclick=()=>{$('batch').hidden=false;$('back').hidden=true}
function showBatch(cards){
 $('batch').hidden=false
 $('grid').replaceChildren()
 cards.forEach((entry,k)=>{
  const {f,n,i}=entry
  const btn=document.createElement('button')
  btn.style.setProperty('--hue',colors[i])
  btn.style.animationDelay=k*110+'ms'
  btn.innerHTML='<span>第'+n+'番</span><div style="background-position:'+i%3*50+'% '+Math.floor(i/3)*50+'%"></div><b>'+f.rank+'</b>'
  btn.onclick=()=>showOne(entry,true)
  $('grid').append(btn)
 })
 window.bonusShow?.(cards)
}
function start(count=1){
 if(busy)return
 busy=true
 sheet.onload=null
 const cards=Array.from({length:count},pick)
 const power=Math.max(...cards.map(entry=>entry.power))
 music.volume=.11;playMusic()
 $('batch').hidden=true
 $('back').hidden=true;$('front').hidden=false
 document.body.classList.add('busy')
 window.fx?.('charge',power)
 const route=window.rush(power,count,music)
 window.sfx?.('start',power,route)
 spin(power,route)
 setTimeout(()=>{music.volume=0;$('pack').classList.add('split')},route.pause)
 setTimeout(()=>{
 window.sfx?.('reveal',power)
 window.fx?.('burst',power)
 $('flash').classList.add('on')
 $('front').hidden=true
 document.body.classList.remove('busy');$('pack').classList.remove('split')
 busy=false
 if(count===10)showBatch(cards)
 else showOne(cards[0],false)
 setTimeout(()=>{if(!busy){music.volume=.33;if(!document.hidden)playMusic()}},640)
 setTimeout(()=>{$('flash').classList.remove('on');if(!busy)window.fx?.('result',power)},680)
 },route.duration)
}
for(const id of ['openPack','again','pack','next'])$(id).onclick=()=>start()
document.querySelectorAll('.ten').forEach(btn=>{
 btn.onclick=()=>start(10)
 btn.addEventListener('pointerup',e=>{
  if(e.pointerType==='touch'&&e.isPrimary&&btn.contains(document.elementFromPoint(e.clientX,e.clientY)))start(10)
 })
})
let last=0,tx=0,ty=0,x=0,y=0,frame=0,prev=0
function tilt(t){
 const ease=1-Math.exp(-Math.min(48,t-prev)/75)
 prev=t
 x+=(tx-x)*ease;y+=(ty-y)*ease
 card.style.setProperty('--x',50+x*48+'%')
 card.style.setProperty('--y',50+y*48+'%')
 card.style.transform='rotateX('+(-y*19)+'deg) rotateY('+(x*23)+'deg) scale('+(1+.04*Math.hypot(x,y))+')'
 card.style.boxShadow=Array.from({length:6},(_,j)=> (-x*j)+'px '+(1-y)*j+'px 0 '+(j%2?'#bb751c':'#ffee91')).join(',')+', '+(-24*x)+'px '+(20-18*y)+'px 38px #120022cc,0 0 28px #ffbb44'
 frame=Math.abs(tx-x)+Math.abs(ty-y)>.001?requestAnimationFrame(tilt):0
}
function moveCard(e){
 if(calm.checked)return
 const r=card.parentElement.getBoundingClientRect()
 const clamp=v=>Math.max(-1,Math.min(1,v))
 tx=clamp((e.clientX-r.left-r.width/2)*2/card.offsetWidth)
 ty=clamp((e.clientY-r.top-card.offsetTop)*2/card.offsetHeight-1)
 if(!frame)frame=requestAnimationFrame(tilt)
 if(performance.now()-last>320){window.sfx?.('tick',.3);last=performance.now()}
}
card.onpointerdown=e=>{card.setPointerCapture(e.pointerId);moveCard(e)}
card.onpointermove=moveCard
card.onpointerleave=card.onpointercancel=card.onpointerup=()=>{tx=ty=0;if(!frame)frame=requestAnimationFrame(tilt)}
const lid=document.querySelector('.foil').cloneNode(true)
lid.classList.add('lid')
lid.setAttribute('aria-hidden','true')
$('pack').append(lid)
const reels=document.createElement('div')
reels.id='reels'
reels.setAttribute('aria-hidden','true')
document.body.append(reels)
function spin(power,route){
 if(calm.checked)return
 const digit=()=>String(Math.floor(Math.random()*10))
 const lucky=power===1?'7':power>.7?'5':'3'
 let symbols=digit()+digit()+digit()
 if(power===1||Math.random()<power*.32)symbols=lucky.repeat(3)
 else if(new Set(symbols).size===1)symbols=symbols.slice(0,2)+((Number(symbols[2])+1)%10)
 reels.innerHTML='<svg width="0" height="0" style="position:absolute;width:0"><defs>'+[
 ['metal','#fffde8','#eda223','#fff9c6','#99510a','#fff774'],
 ['ruby','#fff4ad','#ff3910','#fe0600','#890018','#fc4a00'],
 ['ice','#faffff','#45edff','#027bff','#100a8a','#2abaff'],
 ['violet','#ffedff','#ff56fa','#af12ff','#460087','#ff62de']
 ].map(([id,...stops])=>'<linearGradient id="'+id+'" x2="0%" y2="100%">'+stops.map((color,i)=>'<stop offset="'+i*25+'%" stop-color="'+color+'"/>').join('')+'</linearGradient>').join('')+'</defs></svg>'
 const bank=document.createElement('div')
 bank.className='bank'
 reels.append(bank)
 function face(d){
 const paint=d===7||d===5?'ruby':d%2?'violet':'ice'
 const text=(stroke,w,dy,fill)=>'<text x="60" y="'+(121+dy)+'" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="1000" font-size="132" textLength="84" lengthAdjust="spacingAndGlyphs" stroke-linejoin="round" stroke="'+stroke+'" stroke-width="'+w+'" fill="'+fill+'">'+d+'</text>'
 return '<svg viewBox="0 0 120 150"><g transform="skewX(-9) translate(11 0)">'+text('#13001a',21,5,'#240020')+text('#9c4809',17,4,'#ffe18c')+text('url(#metal)',14,0,'gold')+text('#64080e',5,0,'white')+text('#fffcce',1.5,0,'url(#'+paint+')')+'</g><path d="M92 10 L95 24 109 27 95 30 92 44 89 30 75 27 89 24Z" fill="white"/></svg>'
 }
 for(let k=0;k<3;k++){
 const drum=document.createElement('div'),strip=document.createElement('div')
 drum.className='drum';strip.className='strip'
 drum.append(strip);bank.append(drum)
 const slot=route.order[k], steps=6+slot*6
 strip.innerHTML=Array.from({length:steps+1},(_,j)=>face((Number(symbols[k])+j)%10)).join('')
 const duration=route.times[slot]
 const travel=-steps*100
 if(route.reverse){
  strip.innerHTML=Array.from(strip.children).reverse().map(el=>el.outerHTML).join('')
  strip.style.transform='translateY('+travel+'%)'
 }
 const path=[{transform:'translateY('+travel+'%)'},{transform:'translateY(0)'}]
 strip.animate(route.reverse?path.reverse():path,{duration,easing:route.easing})
 setTimeout(()=>{
 drum.classList.add('lit')
 strip.animate([{translate:'0 0'},{translate:'0 8%'},{translate:'0 -3%'},{translate:'0 0'}],{duration:190})
 },duration)
 }
 setTimeout(()=>reels.replaceChildren(),route.scene)
}

const glitter=document.createElement('canvas')
glitter.className='stars'
glitter.width=560;glitter.height=800
card.append(glitter)
const g=glitter.getContext('2d')
const sparks=Array.from({length:120},(_,j)=>({
 x:Math.random()*560,y:j<90?Math.random()*448:Math.random()*800,
 phase:Math.random()*6.28,speed:1.8+Math.random()*3,size:j%4?5:19+Math.random()*19
}))
for(const s of sparks)if(s.y>448)s.x=s.x<280?9:551
function sparkle(t){
 requestAnimationFrame(sparkle)
 if($('back').hidden||calm.checked||document.hidden)return
 g.clearRect(0,0,560,800)
 for(const s of sparks){
 const f=Math.sin(t*.001*s.speed+s.phase)
 if(f<.66)continue
 const r=s.size*(f-.66)*3
 g.save();g.translate(s.x,s.y);g.rotate(.24*f)
 const light=g.createRadialGradient(0,0,0,0,0,r)
 light.addColorStop(0,'white');light.addColorStop(.24,'#fff393af');light.addColorStop(1,'#ffc61700')
 g.fillStyle=light;g.fillRect(-r,-r,r*2,r*2)
 g.fillStyle='white';g.beginPath()
 for(let k=0;k<4;k++){
 g.lineTo(r,0);g.quadraticCurveTo(0,0,0,r);g.rotate(Math.PI/2)
 }
 g.fill();g.restore()
 }
}
requestAnimationFrame(sparkle)




