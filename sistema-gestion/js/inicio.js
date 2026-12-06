/* selector de paletas y paso automático al sistema */
document.querySelectorAll('#paletas button').forEach(function(b){b.addEventListener('click',function(){document.documentElement.dataset.tema=b.dataset.p;try{localStorage.setItem('nv-tema',b.dataset.p)}catch(e){}});});
document.querySelectorAll('.gel').forEach(function(e){ if(!e.dataset.texto) e.dataset.texto=e.textContent; });
addEventListener("load",()=>{const b=document.getElementById("encender");if(b)b.click();});
