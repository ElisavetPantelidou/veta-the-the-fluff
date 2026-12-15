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
 document.addEventListener('click',event=>{
   if(!muted && !event.target.closest('#music-key,#windbell,#contact .sound')) setSound(true)
 },{once:true,capture:true})
 bell.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse') chime()})
 voice.addEventListener('play',()=>music.volume=.08)
 voice.addEventListener('pause',()=>music.volume=.29)
})()
