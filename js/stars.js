;(()=>{
 const field=document.querySelector('#starfield')
 const find=q=>field.querySelector(q)
 const veta=find('.catcher'), panel=find('.game-panel'), start=find('.gold'), pause=find('.rest')
 const demo=document.querySelector('.demo-info a').cloneNode(true)
 demo.className='gold'
 demo.textContent='Play the demo on itch.io ↗'
 const stars=[], keys=new Set()
 let playing=false, score=0, x=.5, target=.5, next=0, last=0, frame
 const still=matchMedia('(prefers-reduced-motion: reduce)')
 const layer=document.createElement('div')
 layer.className='star-magic'
 layer.setAttribute('aria-hidden','true')
 field.prepend(layer)
 function sparkle(left,top,dx,dy,size,life,delay=0){
   if(still.matches)return
   const spark=document.createElement('i')
   spark.textContent=Math.random()<.66?'✦':'•'
   spark.style.cssText='left:'+left+'%;top:'+top+'%;font-size:'+size+'px;color:'+['#fffbdc','#ffcdff','#92fcff','#ffdc86'][Math.floor(Math.random()*4)]
   layer.append(spark)
   const motion=spark.animate([
     {opacity:0,transform:'scale(.1)'},
     {opacity:1,offset:.16},
     {opacity:.85,transform:'translate('+dx*.75+'px,'+dy*.75+'px) rotate(65deg) scale(1)',offset:.54},
     {opacity:0,transform:'translate('+dx+'px,'+(dy+18)+'px) rotate(120deg) scale(.05)'}
   ],{duration:life,delay})
   motion.onfinish=()=>spark.remove()
 }
 function burst(left,top,won){
   if(still.matches)return
   const count=won?82:18
   for(let i=0;i<count;i++){
     const a=i*2.4,r=(won?Math.min(field.clientWidth*.48,310):85)*(.3+Math.random()*.7)
     sparkle(left,top,Math.cos(a)*r,Math.sin(a)*r*.75-(won?0:34),9+Math.random()*17,620+Math.random()*650,won?i*12:0)
   }
 }
 let lastDust=0
 function place(){
   const edge=veta.clientWidth*.44/field.clientWidth
   x=Math.min(1-edge,Math.max(edge,x))
   veta.style.left=x*100+'%'
 }
 function spawn(){
   const img=new Image()
   img.alt=''
   img.src='images/display/orbit-star.webp'
   img.className='falling-star'
   const lane=.1+.8*Math.random()
   img.style.left=lane*100+'%'
   field.prepend(img)
   stars.push({img,x:lane,y:-.09})
 }
 function tick(now){
   const dt=Math.min(.05,(now-last)/1000)
   last=now
   const dir=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'))
   if(dir)target=x+dir*dt*.93
   x+=Math.max(-dt*1.6,Math.min(dt*1.6,target-x))
   place()
   const trail=now-lastDust>85 && !still.matches
   if(trail){
     lastDust=now
     sparkle(x*100,89,(Math.random()-.5)*95,Math.random()*30,9+Math.random()*9,610)
   }
   next-=dt
   if(next<=0){spawn();next=1.05}
   for(let i=stars.length-1;i>=0;i--){
     const star=stars[i]
     star.y+=dt*(.31+.013*score)
     star.img.style.top=star.y*100+'%'
     if(trail)sparkle(star.x*100,star.y*100-4,(Math.random()-.5)*30,-28,8+Math.random()*10,570)
     const caught=Math.abs(star.y-.83)<.115 && Math.abs(star.x-x)*field.clientWidth<(veta.clientWidth+star.img.clientWidth)*.43
     if(caught || star.y>1.1){
       star.img.remove()
       stars.splice(i,1)
       if(caught){
         burst(star.x*100,star.y*100,false)
         find('.score').textContent='★ '+(++score)+' / 7'
         field.dispatchEvent(new CustomEvent('catchstar',{detail:score}))
         if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
           veta.animate([{filter:'brightness(1.6) drop-shadow(0 0 25px gold)'},{filter:'drop-shadow(0 0 12px #9aeaff)'}],350)
         if(score===7){stop(true);return}
       }
     }
   }
   frame=requestAnimationFrame(tick)
 }
 function stop(won=false){
   if(!playing)return
   playing=false
   layer.replaceChildren()
   cancelAnimationFrame(frame)
   keys.clear()
   pause.hidden=true
   panel.hidden=false
   find('strong').textContent=won?'The rift is open!':'Paused'
   start.textContent=won?'Play again':'Resume'
   if(won){
     stars.splice(0).forEach(s=>s.img.remove())
     veta.hidden=true
     find('.game-panel img').hidden=false
     burst(50,35,true)
     start.before(demo)
     start.classList.remove('gold')
   }
   if(field.contains(document.activeElement))(won?demo:start).focus({preventScroll:true})
 }
 start.onclick=()=>{
   if(score===7){
     demo.remove()
     start.classList.add('gold')
     veta.hidden=false
     find('.game-panel img').hidden=true
     x=target=.5
     next=score=0
     find('.score').textContent='★ 0 / 7'
   }
   playing=true
   layer.replaceChildren()
   panel.hidden=true
   pause.hidden=false
   field.focus({preventScroll:true})
   last=performance.now()
   frame=requestAnimationFrame(tick)
 }
 pause.onclick=()=>stop()
 field.onkeydown=e=>{
   if(!playing)return
   if(e.key==='Escape'){stop();return}
   if(['ArrowLeft','ArrowRight'].includes(e.key)){
     e.preventDefault();e.stopPropagation();keys.add(e.key)
   }
 }
 window.addEventListener('keyup',e=>keys.delete(e.key))
 function move(e){
   if(playing && !e.target.closest('button'))target=(e.clientX-field.getBoundingClientRect().left)/field.clientWidth
 }
 field.onpointermove=field.onpointerdown=move
 window.addEventListener('blur',()=>stop())
 new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)stop()}).observe(field)
})()

;(()=>{
 const sea=document.createElement('div')
 sea.className='air-sea'
 sea.setAttribute('aria-hidden','true')
 document.getElementById('play').prepend(sea)
 for(let i=0;i<8;i++){
   const fish=new Image()
   fish.loading='lazy'
   fish.src='images/display/skyfish.webp'
   fish.alt=''
   fish.className='skyfish'
   fish.style.setProperty('--delay',-i*3.7+'s')
   sea.append(fish)
 }
 for(let i=0;i<(lightFX?18:46);i++){
   const bubble=document.createElement('i')
   bubble.style.cssText='left:'+Math.random()*100+'%;width:'+(3+Math.random()**3*16)+'px;animation-duration:'+(9+Math.random()*11)+'s;animation-delay:-'+Math.random()*20+'s'
   sea.append(bubble)
 }
})()
;(()=>{
 const play=document.getElementById('play'), game=document.getElementById('starfield')
 const align=()=>{
   play.style.setProperty('--sea-top',game.offsetTop-41+'px')
   play.style.setProperty('--sea-bottom',game.offsetTop+game.offsetHeight+41+'px')
 }
 const observer=new ResizeObserver(align)
 observer.observe(play)
 observer.observe(game)
 align()
})()
