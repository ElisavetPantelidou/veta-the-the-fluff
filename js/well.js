;(()=>{
const contact=document.getElementById('contact')
const find=q=>contact.querySelector(q)
const gate=find('.entrance'),form=find('form'),voice=find('audio'),back=find('.return-well'),well=find('.portal')
const quiet=matchMedia('(prefers-reduced-motion: reduce)')

for(let i=0;i<28;i++){
 const glow=document.createElement('i')
 glow.textContent='✦'
 glow.style.cssText='left:'+(27+Math.random()*45)+'%;top:'+(48+Math.random()*8)+'%;animation-delay:-'+Math.random()*4+'s;font-size:'+(7+Math.random()*11)+'px'
 well.append(glow)
}
function poof(){
 const flash=document.createElement('span')
 flash.className='well-flash'
 find('.pool').append(flash)
 for(let i=0;i<88;i++){
  const star=document.createElement('span')
  star.className='fleck'
  star.textContent=i%3?'✦':'•'
  star.style.setProperty('--tint',['#ffdf95','#fff','#ffaaf4','#94f6ff'][i%4])
  star.style.fontSize=6+Math.random()*18+'px'
  star.setAttribute('aria-hidden','true')
  well.append(star)
  const x=(Math.random()-.5)*well.clientWidth
  const y=well.clientWidth*(.15+Math.random()*.59)
  star.animate([
   {transform:'translate('+x*.32+'px,0) scale(0)',opacity:0},
   {transform:'translate('+x*.58+'px,'+(-y*.53)+'px) scale(1.1) rotate(45deg)',opacity:1,offset:.24},
   {transform:'translate('+x+'px,'+(-y)+'px) scale(.7) rotate(115deg)',opacity:.95,offset:.7},
   {transform:'translate('+x*1.1+'px,'+(-y+22)+'px) scale(.1) rotate(170deg)',opacity:0}
  ],{duration:850+Math.random()*500,delay:Math.random()*250,fill:'both'})
 }
}
function enter(){
 if(contact.classList.contains('diving'))return
 contact.scrollIntoView({block:'center',behavior:quiet.matches?'instant':'smooth'})
 contact.classList.add('diving')
 gate.inert=true
 if(!quiet.matches)poof()
 if(!voice.muted){
  voice.currentTime=0
  voice.play().catch(()=>{})
 }
 setTimeout(()=>{
  well.querySelectorAll('.fleck,.well-flash').forEach(el=>el.remove())
  gate.hidden=true
  contact.classList.replace('diving','inside')
  form.hidden=false
  find('input').focus({preventScroll:true})
 },quiet.matches?0:1650)
}
well.onclick=find('.enter').onclick=enter
back.onclick=()=>{
 voice.pause()
 contact.classList.remove('inside')
 form.hidden=true
 gate.hidden=gate.inert=false
 well.focus({preventScroll:true})
}
window.addEventListener('pagehide',()=>voice.pause())
gate.hidden=back.hidden=false
form.hidden=true
})()

;(()=>{
 const well=document.querySelector('.portal')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const stars=Array.from({length:5},(_,i)=>{
  const group=document.createElement('span')
  group.className='orbit'
  group.setAttribute('aria-hidden','true')
  const star=new Image()
  star.src='images/display/orbit-star.webp'
  star.alt=''
  const dust=Array.from({length:18},(_,j)=>{
   const dot=document.createElement('b')
   dot.textContent=j%3?'•':'✦'
   dot.style.color=['#fff5b4','#abfbff','#f4bdff'][j%3]
   group.append(dot)
   return dot
  })
  group.append(star)
  well.append(group)
  return {group,star,dust}
 })
 let frame,visible=false
 function draw(t){
  const radius=Math.min(.76,innerWidth*.425/well.clientWidth)
  stars.forEach(({group,star,dust},i)=>{
   const a=(motion.matches?0:t/3300)+i*Math.PI*2/5+.3
   const depth=Math.sin(a)
   group.style.zIndex=depth<0?'-1':'1'
   function place(el,angle,dx,dy,size){
    el.style.transform='translate(-50%,-50%) translate('+(well.clientWidth*(radius*Math.cos(angle)+dx))+'px,'+(well.clientHeight*(.39*Math.sin(angle)-.09*Math.cos(angle)+dy))+'px) scale('+size+')'
   }
   place(star,a,0,0,1+depth*.14)
   dust.forEach((dot,j)=>{
    const phase=j*4+i*3
    const glow=Math.sin(phase+(motion.matches?0:t/230))
    dot.style.opacity=(1-j/19)*(.76+.24*glow)
    place(dot,a-.085-j*.022,.022*Math.cos(phase),.025*Math.sin(phase),(.85+.28*glow)*(1-j/28))
   })
  })
  if(visible&&!motion.matches)frame=requestAnimationFrame(draw)
 }
 function refresh(){
  cancelAnimationFrame(frame)
  if(visible)draw(performance.now())
 }
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(well)
 motion.addEventListener('change',refresh)
 window.addEventListener('resize',refresh)
})()
