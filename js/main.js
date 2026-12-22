/* =========================================================
   TUTTIFRUTTI FESTIVAL · main.js
   GSAP + ScrollTrigger + Lenis
   ========================================================= */

gsap.registerPlugin(ScrollTrigger);

const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Empezar siempre arriba (para que el telón se vea bien)
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
window.scrollTo(0, 0);


/* ---------------------------------------------------------
   1. LENIS sincronizado con ScrollTrigger (un solo reloj)
   --------------------------------------------------------- */
const lenis = new Lenis({
  gestureOrientation: "both"  // el scroll horizontal del trackpad también avanza
});
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((tiempo) => lenis.raf(tiempo * 1000));
gsap.ticker.lagSmoothing(0);


// Enlaces internos (#about, #lineup...) suaves con Lenis.
// Si la sección está fijada (pin), se apunta a su "pin-spacer" para caer justo al principio.
document.querySelectorAll('a[href^="#"]').forEach((enlace) => {
  enlace.addEventListener("click", (e) => {
    const id = enlace.getAttribute("href");
    if (id === "#") return; // enlaces aún sin ruta
    const destino = document.querySelector(id);
    if (!destino) return;
    e.preventDefault();
    const padre = destino.parentElement;
    const objetivo = padre.classList.contains("pin-spacer") ? padre : destino;
    lenis.scrollTo(objetivo.getBoundingClientRect().top + window.scrollY);
  });
});


/* ---------------------------------------------------------
   2. TELÓN ROJO DE INICIO
   --------------------------------------------------------- */
const telon = document.querySelector("#telon");

if (telon) {
  if (reducirMovimiento) {
    telon.remove();
  } else {
    lenis.stop(); // no se puede bajar hasta que se abra

    const intro = gsap.timeline({
      defaults: { ease: "power3.inOut" },
      onComplete: () => {
        telon.remove();
        lenis.start();
        ScrollTrigger.refresh();
      }
    });

    intro
      .from(".telon-texto", { autoAlpha: 0, scale: 0.85, duration: 0.9, ease: "power3.out" })
      .to(".telon-texto", { scale: 1.04, duration: 1, ease: "none" })         // pausa con latido
      .addLabel("abrir")
      .to(".telon-izq", { yPercent: -100, duration: 1.4 }, "abrir")
      .to(".telon-der", { yPercent: 100, duration: 1.4 }, "abrir")
      .from(".titulo-hero-wrap", { scale: 1.1, autoAlpha: 0, duration: 1.2, ease: "power3.out" }, "abrir+=0.4");

    // Clic en el telón = acelerar la intro
    telon.addEventListener("click", () => intro.timeScale(4));
  }
}


/* ---------------------------------------------------------
   3. MENÚ MÓVIL
   --------------------------------------------------------- */
const botonMenu = document.querySelector("#boton-menu");
const menuMovil = document.querySelector("#menu-movil");

if (botonMenu && menuMovil) {

function cerrarMenu() {
  menuMovil.classList.remove("abierto");
  botonMenu.classList.remove("activo");
  botonMenu.setAttribute("aria-expanded", "false");
  botonMenu.setAttribute("aria-label", "Abrir menú");
}

botonMenu.addEventListener("click", () => {
  const abierto = menuMovil.classList.toggle("abierto");
  botonMenu.classList.toggle("activo", abierto);
  botonMenu.setAttribute("aria-expanded", String(abierto));
  botonMenu.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
});

menuMovil.querySelectorAll("a").forEach((enlace) => {
  enlace.addEventListener("click", cerrarMenu);
});

}


/* ---------------------------------------------------------
   4. TÍTULO QUE CAMBIA DE TIPOGRAFÍA CADA SEGUNDO
   Cada fuente se ajusta al ancho de la pantalla.
   --------------------------------------------------------- */
const tituloWrap = document.querySelector(".titulo-hero-wrap");
const titulo = document.querySelector(".titulo-hero");

const fuentesTitulo = [
  { clase: "fuente-1", familia: "Imperial Script", peso: 400 },
  { clase: "fuente-2", familia: "Anton", peso: 400 },
  { clase: "fuente-3", familia: "Felipa", peso: 400 },
  { clase: "fuente-4", familia: "Bebas Neue", peso: 400 },
  { clase: "fuente-5", familia: "New Rocker", peso: 400 },
  { clase: "fuente-6", familia: "League Gothic", peso: 400 },
  { clase: "fuente-7", familia: "Zen Dots", peso: 400 },
  { clase: "fuente-8", familia: "Poppins", peso: 500 },
  { clase: "fuente-9", familia: "Asimovian", peso: 400 }
];

// Todo este bloque solo se activa si existe el título de la portada
if (tituloWrap && titulo) {

// Elemento invisible para medir cuánto ocupa el texto con cada fuente
const medidor = document.createElement("span");
medidor.className = "titulo-medidor";
medidor.setAttribute("aria-hidden", "true");
medidor.textContent = titulo.textContent;
document.body.appendChild(medidor);

function ajustarTitulo() {
  const ancho = tituloWrap.clientWidth;
  let altoMaximo = 0;

  fuentesTitulo.forEach((fuente, i) => {
    medidor.style.fontFamily = `"${fuente.familia}"`;
    medidor.style.fontWeight = fuente.peso;
    const tamano = (100 * ancho) / medidor.getBoundingClientRect().width;
    tituloWrap.style.setProperty(`--tam-${i + 1}`, tamano + "px");
    altoMaximo = Math.max(altoMaximo, tamano * 0.9);
  });

  // Altura fija = la mayor, para que la página no salte al cambiar de fuente
  tituloWrap.style.setProperty("--alto-titulo", altoMaximo + "px");
}

let fuenteActual = 0;
function siguienteFuente() {
  titulo.classList.remove(fuentesTitulo[fuenteActual].clase);
  fuenteActual = (fuenteActual + 1) % fuentesTitulo.length;
  titulo.classList.add(fuentesTitulo[fuenteActual].clase);
}

Promise.all(
  fuentesTitulo.map((f) => document.fonts.load(`${f.peso} 100px "${f.familia}"`))
).then(() => {
  ajustarTitulo();
  ScrollTrigger.refresh();
  if (!reducirMovimiento) setInterval(siguienteFuente, 400);
});

window.addEventListener("resize", ajustarTitulo);

}


/* ---------------------------------------------------------
   5. CUENTA ATRÁS
   Cambia aquí la fecha y hora del festival.
   --------------------------------------------------------- */
const FECHA_FESTIVAL = new Date("2027-03-26T22:00:00+01:00");

const cuenta = {
  dias: document.querySelector('[data-cuenta="dias"]'),
  horas: document.querySelector('[data-cuenta="horas"]'),
  minutos: document.querySelector('[data-cuenta="minutos"]'),
  segundos: document.querySelector('[data-cuenta="segundos"]')
};

const dosCifras = (n) => String(n).padStart(2, "0");

function actualizarCuenta() {
  const total = Math.max(0, Math.floor((FECHA_FESTIVAL - Date.now()) / 1000));

  cuenta.dias.textContent = dosCifras(Math.floor(total / 86400));
  cuenta.horas.textContent = dosCifras(Math.floor((total % 86400) / 3600));
  cuenta.minutos.textContent = dosCifras(Math.floor((total % 3600) / 60));
  cuenta.segundos.textContent = dosCifras(total % 60);
}

// Solo si la cuenta atrás está en la página
if (cuenta.dias && cuenta.horas && cuenta.minutos && cuenta.segundos) {
  actualizarCuenta();
  setInterval(actualizarCuenta, 250);
}


/* ---------------------------------------------------------
   6. ANIMACIONES CON SCROLL (solo si no se reduce el movimiento)
   --------------------------------------------------------- */
const mm = gsap.matchMedia();

mm.add("(prefers-reduced-motion: no-preference)", () => {

  /* Cada bloque 6.x solo se activa si sus elementos existen en la página
     (así el mismo main.js sirve para la home y para tickets sin romperse). */

  /* 6.1 · THREE DAYS: la cortina blanca se abre con el scroll (pin + scrub) */
  if (document.querySelector(".tres-dias")) {
  const tresDias = gsap.timeline({
    scrollTrigger: {
      trigger: ".tres-dias",
      start: "top top",
      end: "+=150%",
      pin: true,
      scrub: 1
    }
  });

  tresDias
    .to(".cortina-izq", { xPercent: -100, ease: "power2.inOut", duration: 1 }, 0)
    .to(".cortina-der", { xPercent: 100, ease: "power2.inOut", duration: 1 }, 0)
    .from(".circulo-izq", { xPercent: -70, rotation: -120, ease: "power2.out", duration: 1 }, 0.25)
    .from(".circulo-der", { xPercent: 70, rotation: 120, ease: "power2.out", duration: 1 }, 0.25)
    .from(".linea-texto", { yPercent: 110, stagger: 0.12, ease: "power3.out", duration: 0.6 }, 0.45);
  }


  /* 6.2 · LINEUP: scroll horizontal fijado (no se sigue hasta ver los 3) */
  const pistaArtistas = document.querySelector(".artistas-pista");
  if (pistaArtistas) {
  const recorridoArtistas = () => pistaArtistas.scrollWidth - window.innerWidth;

  const horizontalArtistas = gsap.to(pistaArtistas, {
    x: () => -recorridoArtistas(),
    ease: "none",
    scrollTrigger: {
      trigger: ".artistas",
      start: "top top",
      end: () => "+=" + recorridoArtistas(),
      pin: true,
      scrub: 1,
      invalidateOnRefresh: true
    }
  });

  // El nombre de cada artista entra cuando su panel aparece
  gsap.utils.toArray(".panel-artista").slice(1).forEach((panel) => {
    gsap.from(panel.querySelector(".artista-texto"), {
      x: 120,
      autoAlpha: 0,
      ease: "none",
      scrollTrigger: {
        trigger: panel,
        containerAnimation: horizontalArtistas,
        start: "left 85%",
        end: "left 30%",
        scrub: true
      }
    });
  });
  }


  /* 6.3 · MERCH: el fondo se desplaza en horizontal y la camiseta se queda */
  const botonMerch = document.querySelector(".merch-boton");

  if (botonMerch) {
  gsap.timeline({
    scrollTrigger: {
      trigger: ".merch",
      start: "top top",
      end: () => "+=" + window.innerWidth,
      pin: true,
      scrub: 1,
      invalidateOnRefresh: true,
      // Botón lima sobre blanco → blanco sobre lima
      onUpdate: (self) => botonMerch.classList.toggle("boton-blanco", self.progress > 0.5)
    }
  })
    .to(".merch-pista", { xPercent: -50, ease: "none" }, 0)
    .fromTo(".merch-camiseta", { rotation: -4 }, { rotation: 4, ease: "none" }, 0);
  }


  /* FAQ: la cabecera se revela al entrar en pantalla */
  if (document.querySelector(".faq-cabecera")) {
    gsap.timeline({
      defaults: { ease: "power3.out" },
      scrollTrigger: {
        trigger: ".faq-cabecera",
        start: "top 85%",
        toggleActions: "play none none reverse"
      }
    })
      .from(".faq-cab-eyebrow", { y: 20, autoAlpha: 0, duration: 0.5 })
      .from(".faq-cab-titulo", { yPercent: 110, duration: 0.8 }, "-=0.2")
      .from(".faq-cab-sub", { y: 20, autoAlpha: 0, duration: 0.5 }, "-=0.4");
  }

    /* TICKETS: la cabecera se revela al entrar en pantalla */
  if (document.querySelector(".tickets-cab")) {
    gsap.timeline({
      defaults: { ease: "power3.out" },
      scrollTrigger: {
        trigger: ".tickets-cab",
        start: "top 85%",
        toggleActions: "play none none reverse"
      }
    })
      .from(".tickets-cab-titulo", { yPercent: 110, duration: 0.9 })
      .from(".tickets-cab-sub", { y: 20, autoAlpha: 0, duration: 0.5 }, "-=0.4");
  }


  /* 6.4 · Entradas al aparecer en pantalla (toggleActions) */
  gsap.utils.toArray(".revelar").forEach((elemento) => {
    gsap.from(elemento, {
      y: 60,
      autoAlpha: 0,
      duration: 0.9,
      ease: "power3.out",
      scrollTrigger: {
        trigger: elemento,
        start: "top 85%",
        toggleActions: "play none none reverse"
      }
    });
  });


  /* 6.5 · Cifras que cuentan desde 0 (solo la primera vez) */
  gsap.utils.toArray("[data-contador]").forEach((numero) => {
    const contador = { valor: 0 };
    gsap.to(contador, {
      valor: Number(numero.dataset.contador),
      duration: 1.8,
      ease: "power2.out",
      onUpdate: () => { numero.textContent = "+" + Math.round(contador.valor); },
      scrollTrigger: { trigger: numero, start: "top 85%", once: true }
    });
  });
});

// Recalcular cuando hayan cargado las imágenes
window.addEventListener("load", () => ScrollTrigger.refresh());


/* ---------------------------------------------------------
   7. ESTELA DEL RATÓN (verde lima, se desvanece)
   --------------------------------------------------------- */
const canvas = document.querySelector("#estela");

if (canvas && !reducirMovimiento && window.matchMedia("(pointer: fine)").matches) {
  const ctx = canvas.getContext("2d");
  const colorEstela = getComputedStyle(document.documentElement)
    .getPropertyValue("--color-lima").trim() || "#AAEE39";
  const VIDA = 650;       // ms que tarda en desaparecer cada punto
  const GROSOR = 10;      // grosor máximo en px
  const puntos = [];

  function redimensionarCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  redimensionarCanvas();
  window.addEventListener("resize", redimensionarCanvas);

  window.addEventListener("pointermove", (e) => {
    puntos.push({ x: e.clientX, y: e.clientY, t: performance.now() });
  });

  function dibujarEstela() {
    const ahora = performance.now();
    while (puntos.length && ahora - puntos[0].t > VIDA) puntos.shift();

    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.strokeStyle = colorEstela;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Curva suave por los puntos medios; cada tramo más fino y transparente cuanto más viejo
    for (let i = 1; i < puntos.length - 1; i++) {
      const a = puntos[i - 1], b = puntos[i], c = puntos[i + 1];
      const vida = 1 - (ahora - b.t) / VIDA;
      ctx.globalAlpha = vida;
      ctx.lineWidth = Math.max(0.5, GROSOR * vida);
      ctx.beginPath();
      ctx.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2);
      ctx.quadraticCurveTo(b.x, b.y, (b.x + c.x) / 2, (b.y + c.y) / 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(dibujarEstela);
  }
  requestAnimationFrame(dibujarEstela);
}

/* ---------- ENTRADAS ---------- */

/* ---------- 1. DATOS Y ELEMENTOS ---------- */

var GASTOS_POR_ENTRADA = 1.5;   // gastos de gestión por cada entrada
var MAXIMO_POR_TIPO = 10;       // máximo de entradas de cada tipo

var formulario = document.querySelector('#formulario-compra');
var entradas = document.querySelectorAll('.entrada');

var resumenLista = document.querySelector('#resumen-lista');
var totalEntradasTexto = document.querySelector('#total-entradas');
var subtotalTexto = document.querySelector('#subtotal');
var gastosTexto = document.querySelector('#gastos');
var totalTexto = document.querySelector('#total');

var botonComprar = document.querySelector('#boton-comprar');
var mensaje = document.querySelector('#mensaje');
var campoNombre = document.querySelector('#nombre');
var campoEmail = document.querySelector('#email');

// Clases de Tailwind que el JS pone en el HTML que genera
var CLASES_LINEA_RESUMEN = 'flex justify-between gap-4 text-[0.95rem]';
var CLASES_LINEA_VACIA = 'flex justify-between gap-4 text-[0.95rem] text-muted italic';
var CLASES_MENSAJE = {
    error: ['bg-red', 'text-white'],
    ok: ['bg-green', 'text-ink']
};


/* ---------- 2. FUNCIONES DE AYUDA ---------- */

// Convierte un número en precio con formato español: 12.5 → "12,50 €"
function formatearPrecio(numero) {
    return numero.toFixed(2).replace('.', ',') + ' €';
}

// Lee la cantidad que muestra el contador de una entrada
function leerCantidad(entrada) {
    var cantidad = entrada.querySelector('.contador__cantidad');
    return parseInt(cantidad.textContent, 10);
}

// Escribe una cantidad nueva en el contador de una entrada
function escribirCantidad(entrada, numero) {
    var cantidad = entrada.querySelector('.contador__cantidad');
    cantidad.textContent = numero;
}

// Quita los colores del mensaje (la base de Tailwind se queda en el HTML)
function quitarColoresMensaje() {
    mensaje.classList.remove('bg-red', 'text-white', 'bg-green', 'text-ink');
}

function mostrarMensaje(texto, tipo) {   // tipo: "error" o "ok"
    quitarColoresMensaje();
    for (var k = 0; k < CLASES_MENSAJE[tipo].length; k++) {
        mensaje.classList.add(CLASES_MENSAJE[tipo][k]);
    }
    mensaje.textContent = texto;
}

function borrarMensaje() {
    quitarColoresMensaje();
    mensaje.textContent = '';   // vacío → "empty:hidden" lo oculta
}


/* ---------- 3. CÁLCULO DEL TOTAL ---------- */
// Recorre todas las entradas, calcula subtotales y actualiza el resumen.

function actualizarTotal() {
    var totalEntradas = 0;
    var subtotal = 0;
    var lineasResumen = '';

    for (var i = 0; i < entradas.length; i++) {
        var entrada = entradas[i];

        var precio = parseFloat(entrada.getAttribute('data-precio'));
        var nombre = entrada.getAttribute('data-nombre');
        var cantidad = leerCantidad(entrada);
        var subtotalEntrada = precio * cantidad;

        // Subtotal dentro de la propia tarjeta
        entrada.querySelector('.entrada__subtotal strong').textContent = formatearPrecio(subtotalEntrada);

        // Botones: no bajar de 0 ni pasar del máximo
        entrada.querySelector('.contador__boton--menos').disabled = (cantidad === 0);
        entrada.querySelector('.contador__boton--mas').disabled = (cantidad === MAXIMO_POR_TIPO);

        if (cantidad > 0) {
            entrada.classList.add('is-seleccionada');
            lineasResumen = lineasResumen +
                '<li class="' + CLASES_LINEA_RESUMEN + '"><span>' + cantidad + ' × ' + nombre + '</span>' +
                '<strong>' + formatearPrecio(subtotalEntrada) + '</strong></li>';
        } else {
            entrada.classList.remove('is-seleccionada');
        }

        totalEntradas = totalEntradas + cantidad;
        subtotal = subtotal + subtotalEntrada;
    }

    var gastos = totalEntradas * GASTOS_POR_ENTRADA;
    var total = subtotal + gastos;

    // Lista del resumen (o el mensaje de "vacío")
    if (lineasResumen === '') {
        resumenLista.innerHTML = '<li class="' + CLASES_LINEA_VACIA + '">No tickets selected yet!</li>';
    } else {
        resumenLista.innerHTML = lineasResumen;
    }

    totalEntradasTexto.textContent = totalEntradas;
    subtotalTexto.textContent = formatearPrecio(subtotal);
    gastosTexto.textContent = formatearPrecio(gastos);
    totalTexto.textContent = formatearPrecio(total);

    // Solo se puede comprar si hay al menos una entrada
    botonComprar.disabled = (totalEntradas === 0);
}


/* ---------- 4. BOTONES + Y − DE CADA ENTRADA ---------- */
// La función recibe UNA entrada y conecta sus dos botones.
// (Así cada botón sabe a qué entrada pertenece.)

function conectarContador(entrada) {
    var botonMenos = entrada.querySelector('.contador__boton--menos');
    var botonMas = entrada.querySelector('.contador__boton--mas');

    botonMas.addEventListener('click', function () {
        var cantidad = leerCantidad(entrada);
        if (cantidad < MAXIMO_POR_TIPO) {
            escribirCantidad(entrada, cantidad + 1);
            borrarMensaje();
            actualizarTotal();
        }
    });

    botonMenos.addEventListener('click', function () {
        var cantidad = leerCantidad(entrada);
        if (cantidad > 0) {
            escribirCantidad(entrada, cantidad - 1);
            borrarMensaje();
            actualizarTotal();
        }
    });
}

for (var i = 0; i < entradas.length; i++) {
    conectarContador(entradas[i]);
}


/* ---------- 5. ENVÍO DEL FORMULARIO ---------- */

// Al escribir en un campo se quita el borde rojo de error
campoNombre.addEventListener('input', function () {
    campoNombre.classList.remove('is-error');
});

campoEmail.addEventListener('input', function () {
    campoEmail.classList.remove('is-error');
});

formulario.addEventListener('submit', function (evento) {
    evento.preventDefault();   // no recargar la página

    var nombre = campoNombre.value.trim();
    var email = campoEmail.value.trim();
    var hayErrores = false;

    if (nombre === '') {
        campoNombre.classList.add('is-error');
        hayErrores = true;
    }

    // Comprobación sencilla del email: que tenga @ y un punto
    if (email.indexOf('@') === -1 || email.indexOf('.') === -1) {
        campoEmail.classList.add('is-error');
        hayErrores = true;
    }

    if (hayErrores) {
        mostrarMensaje('Please double-check your name and email before purchasing.', 'error');
        return;
    }

    // Todo correcto: mensaje de confirmación y formulario a cero
    mostrarMensaje('Yay! Purchase complete, ' + nombre + '. Total paid: ' + totalTexto.textContent + '.', 'ok');

    for (var j = 0; j < entradas.length; j++) {
        escribirCantidad(entradas[j], 0);
    }
    campoNombre.value = '';
    campoEmail.value = '';
    actualizarTotal();
});


/* ---------- 6. ESTADO INICIAL ---------- */
actualizarTotal();