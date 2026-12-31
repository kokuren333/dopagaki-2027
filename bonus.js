;(()=>{
 let finish
 window.bonusShow=cards=>{
  finish?.()
  const grid=document.getElementById('grid'), batch=document.getElementById('batch')
  const buttons=Array.from(grid.children)
  buttons.forEach((btn,j)=>{
   btn.classList.add('bonus')
   btn.dataset.tier=cards[j].power===1?'prism':cards[j].power>=.75?'gold':'normal'
  })
  if(document.body.classList.contains('calm'))return
  const timers=[]
  const info=batch.querySelector('p')
  const at=(time,fn)=>timers.push(setTimeout(()=>{
   if(batch.hidden||document.body.classList.contains('calm'))stop()
   else fn()
  },time))
  function settle(btn){
   if(!btn.classList.contains('sealed'))return
   btn.replaceChildren(...btn.firstElementChild.childNodes)
   btn.classList.remove('sealed','ripping','nextPack')
  }
  function stop(){
   timers.forEach(clearTimeout)
   buttons.forEach(settle)
   info.textContent='カードをタップして拡大'
   batch.removeEventListener('click',stop,true)
   document.getElementById('calm').removeEventListener('change',stop)
   finish=null
  }
  finish=stop
  batch.addEventListener('click',stop,true)
  document.getElementById('calm').addEventListener('change',stop)
  info.textContent='開封中　✦　タップで一気に開く'
  const order=buttons.map((_,k)=>k)
  const last=order.reduce((a,b)=>cards[a].power>cards[b].power?a:b)
  order.push(...order.splice(last,1))
  order.forEach((index,k)=>{
   const btn=buttons[index],{power}=cards[index]
   const finale=k===9
   const time=finale?3420:340+k*302
   btn.classList.add('sealed')
   btn.style.setProperty('--side',k%2?1:-1)
   const face=document.createElement('strong')
   face.append(...btn.childNodes)
   btn.append(face)
   for(const cls of ['pouch','cap','zip','spray']){
    const el=document.createElement('em')
    el.className=cls
    btn.append(el)
   }
   at(time-(finale?480:120),()=>{
    btn.classList.add('nextPack')
    if(finale){window.hit?.('charge',power);info.textContent='最後の一袋…！'}
   })
   at(time,()=>{
    btn.classList.add('ripping')
    window.hit?.('tear',power)
    if(finale)window.impact?.('ring',power)
   })
   at(time+190,()=>{
    window.hit?.(power===1?'jackpot':power>=.75||finale?'stamp':'pop',power)
    if(finale||power===1)window.impact?.(power===1?'coins':'sakura',power)
   })
   at(time+590,()=>settle(btn))
  })
  at(4040,stop)
 }
})()
