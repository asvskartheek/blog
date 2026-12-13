(()=>{
const root=document.documentElement, system=matchMedia('(prefers-color-scheme: dark)')
let saved
try{saved=localStorage.getItem('field-notes-theme')}catch{}
function apply(){
 const dark=(saved || (system.matches?'dark':'light'))==='dark'
 root.dataset.theme=dark?'dark':'light'
 const btn=document.querySelector('.theme')
 if(btn){
 btn.textContent=dark?'☀':'☾'
 btn.setAttribute('aria-label','Switch to '+(dark?'light':'dark')+' mode')
 btn.title=btn.getAttribute('aria-label')
 }
 document.querySelector('meta[name="theme-color"]')?.setAttribute('content',dark?'#101c22':'#faf7ef')
}
apply()
system.addEventListener('change',apply)
document.addEventListener('DOMContentLoaded',()=>{
 const btn=document.createElement('button')
 btn.className='theme';
 (document.querySelector('header nav') || document.querySelector('header')).append(btn)
 btn.onclick=()=>{
 saved=root.dataset.theme==='dark'?'light':'dark'
 try{localStorage.setItem('field-notes-theme',saved)}catch{}
 apply()
 }
 apply()
})
})()
