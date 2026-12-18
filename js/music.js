;(()=>{
 const get=q=>document.querySelector(q)
 const music=get('#music'), voice=get('#voice'), bell=get('#windbell')
 const key=get('#music-key'), well=get('#contact .sound')
 let context, bus, active=false, muted=false
 try { muted=localStorage.furaMuted==='1' } catch {}
 function display(on){
   active=on
   voice.muted=!on
   const label=on?'Sound on':'Sound off'
   for(const button of [bell,key,well]){
     button.setAttribute('aria-pressed',String(on))
     button.title=on?'Mute all sounds':'Play music and sounds'
   }
   well.textContent=get('.bell-label').textContent=label
 }
 function chime(){
   if(!active || !window.AudioContext) return
   context ||= new AudioContext()
   if(context.state==='suspended') context.resume()
   if(bus) bus.disconnect()
   bus=context.createGain()
   bus.connect(context.destination)
   ;[784,1174.66,1568].forEach((frequency,i)=>{
     const note=context.createOscillator(), gain=context.createGain()
     const t=context.currentTime+i*.17
     note.frequency.value=frequency
     gain.gain.setValueAtTime(0,t)
     gain.gain.linearRampToValueAtTime(.034/(i+1),t+.012)
     gain.gain.exponentialRampToValueAtTime(.00001,t+2.6)
     note.connect(gain).connect(bus)
     note.start(t)
     note.stop(t+2.7)
   })
 }
 get('#veta').addEventListener('veta-glow',()=>{
   if(!active || !bus)return
   const output=bus
   ;[523.25,659.26,784,1046.5,784].forEach((hz,i)=>{
     const t=context.currentTime+[0,.09,.18,.31,.64][i]
     const note=context.createOscillator(), envelope=context.createGain()
     note.frequency.setValueAtTime(hz*.94,t)
     note.frequency.exponentialRampToValueAtTime(hz,t+.055)
     envelope.gain.setValueAtTime(0,t)
     envelope.gain.linearRampToValueAtTime(i===4?.012:.028,t+.025)
     envelope.gain.exponentialRampToValueAtTime(.0001,t+.85)
     note.connect(envelope).connect(output)
     note.start(t)
     note.stop(t+.9)
   })
 })
 get('#starfield').addEventListener('catchstar',e=>{
   if(!active||!bus)return
   const note=context.createOscillator(), gain=context.createGain(),t=context.currentTime
   note.frequency.value=[523,587,659,784,880,1046,1175][e.detail-1]
   gain.gain.setValueAtTime(0,t)
   gain.gain.linearRampToValueAtTime(.034,t+.015)
   gain.gain.exponentialRampToValueAtTime(.0001,t+.72)
   note.connect(gain).connect(bus)
   note.start(t)
   note.stop(t+.75)
 })
 // Share the music controls and the existing audio context.

 function effect(kind){
   if(!active || !bus)return
   const c=context, now=c.currentTime
   if(c.state==='suspended')c.resume()
   function play(source,delay,attack,length,volume){
     const t=now+delay, env=c.createGain()
     env.gain.setValueAtTime(0,t)
     env.gain.linearRampToValueAtTime(volume,t+attack)
     env.gain.exponentialRampToValueAtTime(.00001,t+length)
     source.connect(env).connect(bus)
     return t
   }
   function tone(hz,end,delay,length,volume){
     const osc=c.createOscillator(),t=play(osc,delay,.005,length,volume)
     osc.frequency.setValueAtTime(hz,t)
     osc.frequency.exponentialRampToValueAtTime(end,t+length*.35)
     osc.start(t);osc.stop(t+length)
   }
   if(kind==='spark'){
     const root=[784,988,1175][Math.floor(Math.random()*3)]
     ;[1,1.5,2,3].forEach((ratio,i)=>tone(root*ratio,root*ratio*1.012,i*.045,.52,.039/(i+1)))
   }else if(kind==='pop'){
     tone(310,1280,0,.175,.15)
     tone(660,1320,.048,.29,.052)
     tone(1568,1568,.105,.52,.027)
   }else if(kind==='mountain'){
     // Two soft bubble pops, then a bell as the treasures appear.
     tone(320,523.25,.12,.25,.058)
     tone(410,659.25,.29,.26,.05)
     tone(784,784,.5,.75,.036)
     tone(1046.5,1046.5,.66,1.08,.031)
   }
 }
 document.addEventListener('fura-effect',e=>effect(e.detail))
 document.addEventListener('click',event=>{
   if(!muted && !event.target.closest('#music-key,#windbell,#contact .sound')) setSound(true)
 },{once:true,capture:true})
 document.addEventListener('click',e=>{
   if(!e.isTrusted || !e.detail)return
   if(!e.target.closest('#music-key,#windbell,#contact .sound'))effect('spark')
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
   const layer=document.createElement('span')
   layer.className='magic-burst'
   layer.setAttribute('aria-hidden','true')
   layer.style.cssText='position:fixed;pointer-events:none;z-index:2147483647;left:'+e.clientX+'px;top:'+e.clientY+'px;width:0;height:0'
   const host=document.querySelector('dialog[open]')||document.body
   host.append(layer)
   const phase=Math.random()*6
   for(let i=0;i<16;i++){
     const star=document.createElement('span'),size=i%2?4:11+Math.random()*10
     const color=['#fff1b1','#fff','#91ffff','#ffc3fa'][i%4]
     star.style.cssText='position:absolute;left:-'+size/2+'px;top:-'+size/2+'px;width:'+size+'px;height:'+size+'px;background:'+color+';box-shadow:0 0 9px '+color+';border-radius:50%'
     if(!(i%2))star.style.clipPath='polygon(50% 0,61% 38%,100% 50%,61% 62%,50% 100%,39% 62%,0 50%,39% 38%)'
     layer.append(star)
     const a=phase+i*Math.PI/8,r=23+Math.random()*49,x=Math.cos(a)*r,y=Math.sin(a)*r
     star.animate([{transform:'scale(.25)'},{transform:'translate('+x*.67+'px,'+y*.67+'px) rotate(60deg)',opacity:1,offset:.32},{transform:'translate('+x+'px,'+(y-18)+'px) rotate(150deg) scale(0)',opacity:0}],{duration:480+Math.random()*330,easing:'ease-out',fill:'both'})
   }
   setTimeout(()=>layer.remove(),850)
 },true)

 function setSound(on){
   display(on)
   if(!on){
     music.pause()
     voice.pause()
     bus?.disconnect()
     bus=null
     return
   }
   music.volume=.29
   music.play().catch(error=>{
     if(error.name!=='AbortError' && music.paused) display(false)
   })
   chime()
 }
 display(false)
 for(const button of [bell,key,well]){
   button.addEventListener('click',()=>{
     muted=active
     try { localStorage.furaMuted=muted?'1':'0' } catch {}
     setSound(!muted)
   })
 }
 bell.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse') chime()})
 voice.addEventListener('play',()=>music.volume=.08)
 voice.addEventListener('pause',()=>music.volume=.29)
})()



