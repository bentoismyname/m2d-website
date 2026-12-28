(()=>{
const root=document.querySelector('.flexi-feature #plans')
if (!root || !root.querySelector('.panels')) return
const all=s=>Array.from(root.querySelectorAll(s)),get=s=>root.querySelector(s)
const panels=get('.panels'),mask=get('.overmarks'),labels=get('#marks'),range=get('.range'),slider=get('#reveal'),modes=all('[data-mode]'),picks=all('[data-pick]')
const media=matchMedia('(max-width:700px)')
function mode(key){
 panels.dataset.show=key
 range.hidden=key!=='slide'
 labels.hidden=key!=='after'&&key!=='both'
 modes.forEach(x=>x.setAttribute('aria-pressed',String(key===x.dataset.mode)))
}
function toggleMarks(shown){
 mask.hidden=!shown
 labels.setAttribute('aria-pressed',String(shown))
 labels.textContent=shown?'Hide numbers':'Show numbers'
}
function pick(value){
 picks.forEach((x,i)=>x.setAttribute('aria-pressed',String(i===value)))
 all('.detail').forEach((d,i)=>d.hidden=i!==value)
 all('.zone').forEach((d,i)=>d.classList.toggle('active',i===value))
}
modes.forEach(x=>x.addEventListener('click',()=>mode(x.dataset.mode)))
picks.forEach((x,i)=>x.addEventListener('click',()=>{pick(i);if(['before','slide'].includes(panels.dataset.show))mode('after');toggleMarks(true)}))
labels.addEventListener('click',()=>toggleMarks(mask.hidden))
slider.addEventListener('input',()=>{panels.style.setProperty('--reveal',slider.value+'%');slider.setAttribute('aria-valuetext',slider.value+'% proposed layout')})
get('.tools').hidden=get('.storynav').hidden=false
const surface=get(".proposed .sheet")
function move(e){const r=surface.getBoundingClientRect();slider.value=Math.round(100*(e.clientX-r.left)/r.width);slider.dispatchEvent(new Event("input"))}
surface.addEventListener("pointerdown",e=>{if(panels.dataset.show==="slide"&&e.isPrimary){surface.setPointerCapture(e.pointerId);move(e)}})
surface.addEventListener("pointermove",e=>{if(panels.dataset.show==="slide"&&surface.hasPointerCapture(e.pointerId))move(e)})
all(".zone i").forEach((tag,i)=>tag.addEventListener("click",()=>{pick(i);picks[i].focus({preventScroll:true});get(".storynav").scrollIntoView({block:"start"})}))
mode(media.matches?'after':'both');pick(0)
})()
