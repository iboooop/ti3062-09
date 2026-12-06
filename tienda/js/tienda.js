/*
 * Pink Tape · tienda.js
 * 1) Cambia el disco destacado (cd, cassette o tocadiscos) según el formato elegido.
 * 2) Reproductor de muestras: toca 20 segundos del clip del disco.
 * Sin este archivo la tienda sigue funcionando: solo se pierden las animaciones.
 */
document.addEventListener('DOMContentLoaded', () => {
  const destacado = document.querySelector('.destacado');

  // ---- formato elegido en la ficha ----
  document.querySelectorAll('.formatos input[name="formato"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      if (!radio.checked || !destacado) return;
      destacado.dataset.formato = radio.value;
      const f = document.querySelector('.formato-actual');
      const p = document.querySelector('.precio-actual');
      if (f) f.textContent = radio.value;
      if (p) p.textContent = radio.dataset.precio || '';
    });
  });

  // ---- reproductor ----
  const wmp = document.querySelector('.wmp');
  if (!wmp) return;
  const MUESTRA = 20;                                   // segundos
  const play = wmp.querySelector('.jalea');
  const stop = wmp.querySelector('.detener');
  const avance = wmp.querySelector('.avance');
  const estado = wmp.querySelector('.estado-lcd');
  const audio = wmp.querySelector('audio');
  const zona = document.querySelector('.hero');
  let sonando = false, inicio = 0, transcurrido = 0, cuadro = 0;

  const pintar = () => {
    const t = sonando ? transcurrido + (performance.now() - inicio) / 1000 : transcurrido;
    avance.style.width = Math.min(100, (t / MUESTRA) * 100) + '%';
    if (t >= MUESTRA) { detener(); return; }
    if (sonando) cuadro = requestAnimationFrame(pintar);
  };
  const marcar = (on) => {
    sonando = on;
    zona && zona.classList.toggle('sonando', on);
    play.textContent = on ? '❚❚' : '▶';
    play.setAttribute('aria-label', on ? 'Pausar muestra' : 'Reproducir muestra');
    estado.textContent = on ? '▶ SONANDO' : '❚❚ PAUSA';
  };
  const reproducir = () => {
    inicio = performance.now();
    marcar(true);
    if (audio) audio.play().catch(() => {});
    cuadro = requestAnimationFrame(pintar);
  };
  const pausar = () => {
    transcurrido += (performance.now() - inicio) / 1000;
    marcar(false);
    if (audio) audio.pause();
    cancelAnimationFrame(cuadro);
  };
  function detener() {
    marcar(false);
    cancelAnimationFrame(cuadro);
    transcurrido = 0;
    avance.style.width = '0%';
    if (audio) { audio.pause(); audio.currentTime = 0; }
  }

  play.addEventListener('click', () => (sonando ? pausar() : reproducir()));
  stop.addEventListener('click', detener);
});
