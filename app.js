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
 muted=!muted
 $('sound').querySelector('span').textContent=muted?'OFF':'ON'
 window.sfx?.(muted?'mute':'unmute')
}
function draw(f,n,i){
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
 rect(0,0,840,1200,gold);rect(16,16,808,1168,hue)
 rect(26,26,788,1148,gold);rect(32,32,776,1136,'#fff7e1')
 rect(32,32,776,75,hue)
 line('✦　新春 2027　・　第 '+n+' 番　✦',85,38,'#fff3c1')
 if(sheet.naturalWidth)c.drawImage(sheet,i%3*418+6,Math.floor(i/3)*418+67,406,260,32,107,776,497)
 rect(32,569,776,116,hue);rect(32,569,776,7,gold);rect(32,678,776,7,gold)
 line(f.rank,661,100,'#ffec85',695,13)
 line(f.title,757,53,hue)
 const chars=Array.from(f.poem),lines=[]
 while(chars.length){let count=18;while(/[、。！？）」』…]/.test(chars[count]||''))count++;lines.push(chars.splice(0,count).join(''))}
 lines.forEach((t,k)=>line(t,924+(k-(lines.length-1)/2)*51,38,'#311921',712))
 rect(55,1057,730,3,hue)
 line('ラッキーアイテム　'+f.lucky,1110,35,hue)
 line('ドパガキおみくじ　◆　全150種',1153,26,'#805336')
 paper.setAttribute('aria-label',[n+'番',f.rank,f.title,f.poem,f.lucky].join('　'))
 $('save').href=paper.toDataURL()
 $('save').download='omikuji-'+n+'.png'
 const text='第'+n+'番【'+f.rank+'】「'+f.title+'」\n'+f.poem.split('。')[0].slice(0,32)+'。\n#ドパガキおみくじ #おみくじ2027'
 $('share').href='https://twitter.com/intent/tweet?'+new URLSearchParams({text,url:'https://kokuren333.github.io/dopagaki-2027/'})
}
function start(){
 if(busy)return
 busy=true
 let roll=Math.random()*100
 const i=odds.findIndex(p=>(roll-=p)<0)
 const group=fortunes.filter(f=>f.rank===ranks[i])
 const f=group[Math.floor(Math.random()*group.length)],n=fortunes.indexOf(f)+1
 const power=[1,.75,.35,.25,.4,.55,.65,.88,1][i]
 $('back').hidden=true;$('front').hidden=false
 document.body.classList.add('busy')
 window.sfx?.('start',power)
 window.fx?.('charge',power)
 spin(power)
 const cut=$('cut')
 setTimeout(()=>{
 cut.textContent=power===1?'超激震!!':power>.7?'激アツ!!':'開運招福'
 cut.classList.add('show')
 },2000)
 setTimeout(()=>{cut.classList.remove('show');$('pack').classList.add('split')},3500)
 setTimeout(()=>{
 window.sfx?.('reveal',power)
 window.fx?.('burst',power)
 $('flash').classList.add('on')
 $('front').hidden=true;$('back').hidden=false
 document.body.classList.remove('busy');$('pack').classList.remove('split')
 draw(f,n,i)
 if(!sheet.naturalWidth)sheet.onload=()=>draw(f,n,i)
 setTimeout(()=>{$('flash').classList.remove('on');window.fx?.('result',power);busy=false},680)
 },4000)
}
for(const id of ['openPack','again','pack'])$(id).onclick=start
let last=0
card.onpointermove=e=>{
 const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
 card.style.setProperty('--x',x*100+'%');card.style.setProperty('--y',y*100+'%')
 if(!calm.checked)card.style.transform='rotateX('+(0.5-y)*32+'deg) rotateY('+(x-.5)*38+'deg)'
 if(performance.now()-last>320){window.sfx?.('tick',.3);last=performance.now()}
}
card.onpointerleave=card.onpointerup=()=>card.style.transform=''
const lid=document.querySelector('.foil').cloneNode(true)
lid.classList.add('lid')
lid.setAttribute('aria-hidden','true')
$('pack').append(lid)
const reels=document.createElement('div')
reels.id='reels'
reels.setAttribute('aria-hidden','true')
document.body.append(reels)
function spin(power){
 if(calm.checked)return
 const symbol=power===1?'7':power>.7?'5':'3'
 reels.innerHTML='<strong></strong>'.repeat(3)
 const t=performance.now()
 const timer=setInterval(()=>{
 const elapsed=performance.now()-t
 Array.from(reels.children).forEach((node,k)=>{
 if(elapsed>=(k+1)*500){
 node.textContent=symbol;node.className='locked'
 }else node.textContent=Math.floor(elapsed/62+k*4)%10
 })
 if(elapsed>=1980){clearInterval(timer);reels.replaceChildren()}
 },30)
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
