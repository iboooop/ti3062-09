<?php
/* Pink Tape · privacidad.php — cómo se usan los datos de clientes. */
require __DIR__ . '/includes/app.php';
require __DIR__ . '/includes/plantilla.php';
cabecera('Política de privacidad');
?>
<section class="marco carta texto-largo">
  <div class="carta-num">POLÍTICA DE PRIVACIDAD</div>
  <h1 class="carta-titulo">tus datos en Pink Tape</h1>
  <p>Pink Tape guarda tu nombre, tu correo y, si lo entregas, tu teléfono. Los usamos solo para gestionar tus reservas y avisarte cuando tu disco esté listo. No los vendemos ni los compartimos con terceros.</p>
  <p>Tu contraseña se guarda cifrada con un algoritmo de un solo sentido: nadie del equipo puede verla. En el panel interno tu correo aparece oculto en parte.</p>
  <p>Registramos los inicios de sesión y los cambios en los pedidos (fecha, hora y dirección IP) para proteger tu cuenta y detectar usos indebidos.</p>
  <p>Puedes pedir acceso, corrección o eliminación de tus datos escribiendo a la tienda, según la Ley 19.628 sobre protección de la vida privada.</p>
</section>
<?php pie();
