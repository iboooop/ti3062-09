/* aplica el tema guardado antes de pintar la pantalla */
(function(){var t;try{t=localStorage.getItem("nv-tema")}catch(e){}document.documentElement.dataset.tema=["aurora","nube","playa","salvia","musgo"].indexOf(t)>=0?t:"aurora";})();
