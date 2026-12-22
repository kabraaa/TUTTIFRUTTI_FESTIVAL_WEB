/* =========================================================
   TUTTIFRUTTI FESTIVAL · main.js
   GSAP + ScrollTrigger + Lenis
   ========================================================= */

gsap.registerPlugin(ScrollTrigger);

const preferenciaGlobalMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)");
let reducirMovimiento = preferenciaGlobalMovimiento.matches;

// Empezar siempre arriba (para que el telón se vea bien)
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
const hashInicial = window.location.hash;
const destinoInicial = hashInicial ? document.getElementById(hashInicial.slice(1)) : null;
if (!destinoInicial) window.scrollTo(0, 0);


/* ---------------------------------------------------------
   1. LENIS sincronizado con ScrollTrigger (un solo reloj)
   --------------------------------------------------------- */
const lenis = new Lenis({
  gestureOrientation: "both", // el scroll horizontal del trackpad también avanza
  smoothWheel: !reducirMovimiento
});
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((tiempo) => lenis.raf(tiempo * 1000));
gsap.ticker.lagSmoothing(0);

preferenciaGlobalMovimiento.addEventListener?.("change", (evento) => {
  reducirMovimiento = evento.matches;
  lenis.options.smoothWheel = !reducirMovimiento;
});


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
    lenis.scrollTo(objetivo.getBoundingClientRect().top + window.scrollY, {
      immediate: reducirMovimiento
    });
  });
});


/* ---------------------------------------------------------
   2. TELÓN ROJO DE INICIO
   --------------------------------------------------------- */
const telon = document.querySelector("#telon");

if (telon) {
  if (reducirMovimiento || destinoInicial) {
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

    preferenciaGlobalMovimiento.addEventListener?.("change", (evento) => {
      if (evento.matches && telon.isConnected) {
        intro.kill();
        telon.remove();
        lenis.start();
        ScrollTrigger.refresh();
      }
    });
  }
}


/* ---------------------------------------------------------
   3. MENÚ MÓVIL
   --------------------------------------------------------- */
const botonMenu = document.querySelector("#boton-menu");
const menuMovil = document.querySelector("#menu-movil");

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

if (document.querySelector(".titulo-hero")) {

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

let intervaloFuentes = null;
let fuentesCargadas = false;

function actualizarAnimacionFuentes() {
  clearInterval(intervaloFuentes);
  intervaloFuentes = null;
  if (fuentesCargadas && !reducirMovimiento) {
    intervaloFuentes = setInterval(siguienteFuente, 400);
  }
}

preferenciaGlobalMovimiento.addEventListener?.("change", actualizarAnimacionFuentes);

Promise.all(
  fuentesTitulo.map((f) => document.fonts.load(`${f.peso} 100px "${f.familia}"`))
).then(() => {
  ajustarTitulo();
  ScrollTrigger.refresh();
  fuentesCargadas = true;
  actualizarAnimacionFuentes();
});

window.addEventListener("resize", ajustarTitulo);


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

actualizarCuenta();
setInterval(actualizarCuenta, 250);


/* ---------------------------------------------------------
   6. ANIMACIONES CON SCROLL (solo si no se reduce el movimiento)
   --------------------------------------------------------- */
const mm = gsap.matchMedia();

mm.add("(prefers-reduced-motion: no-preference)", () => {

  /* 6.1 · THREE DAYS: la cortina blanca se abre con el scroll (pin + scrub) */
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


 /* =========================================================
   6.2 · LINEUP · SCROLL HORIZONTAL
   BTS · BRUNO MARS · PITBULL
   ========================================================= */

{

    const lineup = document.querySelector("#lineup");

    const pistaArtistas = lineup?.querySelector(".artistas-pista");


    if (lineup && pistaArtistas) {

        lineup.classList.add("lineup-is-animated");


        /* ---------- CALCULAR RECORRIDO ---------- */

        const recorridoArtistas = () => {

            return Math.max(
                0,
                pistaArtistas.scrollWidth - lineup.clientWidth
            );

        };


        /* ---------- SCROLL HORIZONTAL ---------- */

        const horizontalArtistas = gsap.to(pistaArtistas, {

            x: () => -recorridoArtistas(),

            ease: "none",

            scrollTrigger: {

                trigger: lineup,

                start: "top top",

                end: () => "+=" + Math.max(1, recorridoArtistas()),

                pin: true,

                scrub: 1,

                invalidateOnRefresh: true

            }

        });


        /* ---------- ANIMACIÓN DEL TEXTO ---------- */

        const paneles = gsap.utils.toArray(
            "#lineup .panel-artista"
        );


        paneles.slice(1).forEach((panel) => {

            const texto = panel.querySelector(".artista-texto");

            if (!texto) return;


            gsap.from(texto, {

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

}


/* 6.3 · MERCH
   Animación trasladada al apartado 10:
   MERCH SCROLL EXPERIENCE 3D.
*/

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

}

// Recalcular cuando hayan cargado las imágenes
window.addEventListener("load", () => {
  ScrollTrigger.refresh();
  if (destinoInicial && window.location.hash === hashInicial) {
    const padre = destinoInicial.parentElement;
    const objetivo = padre?.classList.contains("pin-spacer") ? padre : destinoInicial;
    lenis.scrollTo(objetivo.getBoundingClientRect().top + window.scrollY, {
      immediate: true
    });
  }
});


/* ---------------------------------------------------------
   7. ESTELA DEL RATÓN (verde lima, se desvanece)
   --------------------------------------------------------- */
const canvas = document.querySelector("#estela");
const ctxEstela = canvas && window.matchMedia("(pointer: fine)").matches
  ? canvas.getContext("2d")
  : null;

if (ctxEstela) {
  const ctx = ctxEstela;
  const colorEstela = getComputedStyle(document.documentElement)
    .getPropertyValue("--color-lima").trim() || "#AAEE39";
  const VIDA = 650;       // ms que tarda en desaparecer cada punto
  const GROSOR = 10;      // grosor máximo en px
  const puntos = [];
  let rafEstela = 0;

  function redimensionarCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  redimensionarCanvas();
  window.addEventListener("resize", redimensionarCanvas);

  function detenerEstela() {
    if (rafEstela) cancelAnimationFrame(rafEstela);
    rafEstela = 0;
    puntos.length = 0;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }

  window.addEventListener("pointermove", (e) => {
    if (reducirMovimiento || document.hidden) return;
    puntos.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    if (!rafEstela) rafEstela = requestAnimationFrame(dibujarEstela);
  });

  preferenciaGlobalMovimiento.addEventListener?.("change", detenerEstela);
  document.addEventListener("visibilitychange", detenerEstela);

  function dibujarEstela() {
    rafEstela = 0;
    if (reducirMovimiento || document.hidden) {
      detenerEstela();
      return;
    }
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
    if (puntos.length) rafEstela = requestAnimationFrame(dibujarEstela);
  }
}

/* =========================================================
   8. TUTTIFRUTTI · MERCH
   ========================================================= */

if (document.querySelector("[data-merch-page]")) {


  /* ---------------------------------------------------------
     8.1. ANIMACIONES DE PORTADA
     GSAP + SCROLLTRIGGER
     --------------------------------------------------------- */

  const animacionesMerch = gsap.matchMedia();


  /* ANIMACIÓN DE ESCRITORIO */

  animacionesMerch.add(

    "(min-width: 1024px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)",

    () => {

      const portadaMerch = gsap.timeline({

        scrollTrigger: {

          trigger: ".merch-portada",

          start: "top top",

          // Menos recorrido para completar la animación

          end: "+=50%",

          pin: true,

          scrub: true,

          invalidateOnRefresh: true

        }

      });


      portadaMerch

        // Cambio de color del fondo

        .to(".merch-portada", {

          backgroundColor: "#AAEE39",

          ease: "none"

        }, 0)


        // CAMISETA BLANCA: de 0 a -30 grados

        .fromTo(".merch-portada-blanca",

          {

            rotation: 0,

            scale: 1,

            xPercent: 0

          },

          {

            rotation: -30,

            scale: 1.12,

            xPercent: -5,

            ease: "none"

          },

          0

        )


        // CAMISETA NEGRA: de 0 a 30 grados

        .fromTo(".merch-portada-negra",

          {

            rotation: 0,

            scale: 1,

            xPercent: 0

          },

          {

            rotation: 30,

            scale: 1.12,

            xPercent: 5,

            ease: "none"

          },

          0

        )


        // Movimiento suave del título

        .to(".merch-linea", {

          y: -12,

          ease: "none"

        }, 0);

    }

  );


  /* ANIMACIÓN MÓVIL */

  animacionesMerch.add(

    "(max-width: 1023px) and (prefers-reduced-motion: no-preference), (max-height: 719px) and (prefers-reduced-motion: no-preference)",

    () => {

      const portadaMovil = gsap.timeline({

        scrollTrigger: {

          trigger: ".merch-portada",

          // La animación empieza al comenzar a bajar

          start: "clamp(top 100px)",

          // Solo necesita 200 píxeles de scroll

          end: "+=200",

          // Sin retraso adicional en la animación

          scrub: true,

          invalidateOnRefresh: true

        }

      });


      portadaMovil

        .to(".merch-portada", {

          backgroundColor: "#AAEE39",

          ease: "none"

        }, 0)


        .fromTo(".merch-portada-blanca",

          {

            rotation: 0,

            scale: 1

          },

          {

            rotation: -30,

            scale: 1.04,

            ease: "none"

          },

          0

        )


        .fromTo(".merch-portada-negra",

          {

            rotation: 0,

            scale: 1

          },

          {

            rotation: 30,

            scale: 1.04,

            ease: "none"

          },

          0

        );

    }

  );


  /* APARICIÓN DE LOS ELEMENTOS DEL CATÁLOGO */

  animacionesMerch.add(

    "(prefers-reduced-motion: no-preference)",

    () => {

      gsap.utils.toArray(".merch-revelar").forEach((elemento) => {

        gsap.from(elemento, {

          y: 50,

          autoAlpha: 0,

          duration: 0.8,

          ease: "power3.out",

          scrollTrigger: {

            trigger: elemento,

            start: "top 88%",

            toggleActions: "play none none none"

          }

        });

      });

    }

  );


  /* ---------------------------------------------------------
     8.2. INFORMACIÓN DE LAS CAMISETAS
     --------------------------------------------------------- */

  const productos = {

    1: {

      nombre: "DAY 01 TEE",

      artistas:
        "Becky G · ADÉLA · Gorillaz · Calvin Harris · BTS",

      BLANCA: "TUTTIFRUTTI_camiseta_DIA1_BLANCA",

      NEGRA: "TUTTIFRUTTI_camiseta_DIA1_NEGRA"

    },


    2: {

      nombre: "DAY 02 TEE",

      artistas:
        "Karol G · Lisa · Tyla · Twenty One Pilots · Bruno Mars",

      BLANCA: "TUTTIFRUTTI_camiseta_DIA2_BLANCA",

      NEGRA: "TUTTIFRUTTI_camiseta_DIA2_NEGRA"

    },


    3: {

      nombre: "DAY 03 TEE",

      artistas:
        "Harry Styles · Sabrina Carpenter · Doja Cat · Dua Lipa · Pit Bull",

      BLANCA: "TUTTIFRUTTI_camiseta_DIA3_BLANCA",

      NEGRA: "TUTTIFRUTTI_camiseta_DIA3_NEGRA"

    }

  };


  /* ---------------------------------------------------------
     8.3. ELEMENTOS DEL HTML
     --------------------------------------------------------- */

  const visor = document.querySelector("#visor-merch");

  const cargando = document.querySelector("#merch-cargando");

  const nombreProducto = document.querySelector("#merch-nombre");

  const artistasProducto = document.querySelector("#merch-artistas");

  const nombreColor = document.querySelector("#merch-color-nombre");

  const botonGirar = document.querySelector("#merch-girar");

  const botonAnadir = document.querySelector("#merch-anadir");

  const mensaje = document.querySelector("#merch-mensaje");

  const totalBolsa = document.querySelector("#merch-bolsa-total");

  const botonesDia = document.querySelectorAll(".merch-dia");

  const botonesColor = document.querySelectorAll(
    ".merch-color[data-color]"
  );

  const botonesVista = document.querySelectorAll(".merch-vista");

  const botonesTalla = document.querySelectorAll(".merch-talla");

  const pantallaGrande = window.matchMedia(
    "(min-width: 1024px)"
  );

  const preferenciaMovimiento = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );


  /* ---------------------------------------------------------
     8.4. ESTADO INICIAL
     --------------------------------------------------------- */

  let diaActual = 1;

  let colorActual = "BLANCA";

  let tallaActual = null;

  let anguloActual = 0;

  let girando = false;

  let modeloCargado = false;


  /* ---------------------------------------------------------
     8.5. FUNCIONES AUXILIARES
     --------------------------------------------------------- */

  function marcarActivo(botones, botonActivo) {

    botones.forEach((boton) => {

      const activo = boton === botonActivo;

      boton.classList.toggle("activo", activo);

      boton.setAttribute(
        "aria-pressed",
        String(activo)
      );

    });

  }


  function mostrarMensaje(texto = "", error = false) {

    mensaje.textContent = texto;

    mensaje.classList.toggle("error", error);

  }


  function activarControlesVisor(activados) {

    botonesVista.forEach((boton) => {

      boton.disabled = !activados;

    });

    botonGirar.disabled =
      !activados || preferenciaMovimiento.matches;

  }


  /* ---------------------------------------------------------
     8.6. POSICIÓN Y ENCUADRE DEL MODELO 3D
     --------------------------------------------------------- */

  async function posicionCamara(angulo = 0, inmediata = false) {

    anguloActual = angulo;

    // Mantenemos el encuadre anterior.
    // El tamaño al 90% está definido en el CSS.

    const distancia = pantallaGrande.matches

      ? "100%"

      : "92%";


    visor.setAttribute(

      "camera-orbit",

      `${angulo}deg 75deg ${distancia}`

    );


    if (

      inmediata &&

      typeof visor.jumpCameraToGoal === "function"

    ) {

      await visor.updateComplete;

      visor.jumpCameraToGoal();

    }

  }


  pantallaGrande.addEventListener("change", () => {

    posicionCamara(anguloActual, true);

  });


  /* ---------------------------------------------------------
     8.7. ROTACIÓN DE 360 GRADOS
     --------------------------------------------------------- */

  function actualizarBotonGiro() {

    botonGirar.classList.toggle("activo", girando);

    botonGirar.setAttribute(
      "aria-pressed",
      String(girando)
    );

    botonGirar.textContent = girando

      ? "Pause rotation"

      : "Rotate 360°";

  }


  function detenerRotacion() {

    girando = false;

    visor.removeAttribute("auto-rotate");

    actualizarBotonGiro();

  }


  function reiniciarOrientacion() {

    if (

      typeof visor.resetTurntableRotation === "function"

    ) {

      visor.resetTurntableRotation(0);

    }

  }


  function iniciarRotacion() {

    if (!modeloCargado || preferenciaMovimiento.matches) {

      return;

    }

    girando = true;


    // Sin retraso antes de comenzar el giro

    visor.setAttribute("auto-rotate-delay", "0");


    // Velocidad de giro

    visor.setAttribute("rotation-per-second", "20deg");


    // Activar rotación

    visor.setAttribute("auto-rotate", "");


    botonesVista.forEach((boton) => {

      boton.classList.remove("activo");

      boton.setAttribute("aria-pressed", "false");

    });


    actualizarBotonGiro();

  }


  botonGirar.addEventListener("click", () => {

    if (girando) {

      detenerRotacion();

    } else {

      iniciarRotacion();

    }

  });


  // Si el usuario manipula la camiseta manualmente,
  // se detiene la rotación automática.

  visor.addEventListener("pointerdown", () => {

    detenerRotacion();

    botonesVista.forEach((boton) => {

      boton.classList.remove("activo");

      boton.setAttribute("aria-pressed", "false");

    });

  });


  // Preferencias de accesibilidad

  preferenciaMovimiento.addEventListener("change", () => {

    if (preferenciaMovimiento.matches) {

      detenerRotacion();

    }

    activarControlesVisor(modeloCargado);

  });


  /* ---------------------------------------------------------
     8.8. VISTAS FRONTAL Y TRASERA EN 3D
     --------------------------------------------------------- */

  botonesVista.forEach((boton) => {

    boton.addEventListener("click", () => {

      if (!modeloCargado) return;

      detenerRotacion();

      reiniciarOrientacion();

      marcarActivo(botonesVista, boton);


      const angulo = boton.dataset.vista === "frontal"

        ? 0

        : 180;


      posicionCamara(

        angulo,

        preferenciaMovimiento.matches

      );

    });

  });


  /* ---------------------------------------------------------
     8.9. CARGA DE LOS MODELOS GLB
     --------------------------------------------------------- */

  function mostrarCarga() {

    modeloCargado = false;

    cargando.classList.remove("oculto", "error");

    cargando.querySelector("span:last-child").textContent =
      "Loading 3D model...";

    activarControlesVisor(false);

  }


  async function modeloListo() {

    modeloCargado = true;

    detenerRotacion();

    reiniciarOrientacion();

    await posicionCamara(0, true);


    marcarActivo(

      botonesVista,

      document.querySelector('[data-vista="frontal"]')

    );


    cargando.classList.add("oculto");

    activarControlesVisor(true);

  }


  visor.addEventListener("load", modeloListo);


  visor.addEventListener("error", () => {

    modeloCargado = false;

    detenerRotacion();

    cargando.classList.remove("oculto");

    cargando.classList.add("error");

    cargando.querySelector("span:last-child").textContent =
      "Unable to load 3D model";

    activarControlesVisor(false);

    console.error(

      "No se ha podido cargar el modelo:",

      visor.getAttribute("src")

    );

  });


  customElements.whenDefined("model-viewer").then(() => {

    posicionCamara(0, true);

    if (visor.loaded) {

      modeloListo();

    }

  });


  /* ---------------------------------------------------------
     8.10. ACTUALIZAR EL PRODUCTO DEL ESCAPARATE
     --------------------------------------------------------- */

  function actualizarProducto() {

    const producto = productos[diaActual];

    const rutaModelo =
      `media/models/${producto[colorActual]}.glb`;

    const colorTexto = colorActual === "BLANCA"

      ? "White"

      : "Black";


    // Actualizar los textos

    nombreProducto.textContent = producto.nombre;

    artistasProducto.textContent = producto.artistas;

    nombreColor.textContent = colorTexto;

    visor.setAttribute(

      "alt",

      `${producto.nombre}, ${colorTexto}, modelo 3D`

    );


    // Actualizar selección del día

    const botonDiaActivo = document.querySelector(

      `.merch-dia[data-dia="${diaActual}"]`

    );


    marcarActivo(botonesDia, botonDiaActivo);


    // Actualizar selección del color

    const botonColorActivo = document.querySelector(

      `.merch-color[data-color="${colorActual}"]`

    );


    marcarActivo(botonesColor, botonColorActivo);


    // Cambiar el modelo GLB solo cuando sea diferente

    if (visor.getAttribute("src") !== rutaModelo) {

      detenerRotacion();

      reiniciarOrientacion();

      mostrarCarga();

      posicionCamara(0);

      visor.setAttribute("src", rutaModelo);

    }

    mostrarMensaje();

  }


  /* ---------------------------------------------------------
     8.11. SELECCIÓN DEL DÍA
     --------------------------------------------------------- */

  botonesDia.forEach((boton) => {

    boton.addEventListener("click", () => {

      diaActual = Number(boton.dataset.dia);

      actualizarProducto();

    });

  });


  /* ---------------------------------------------------------
     8.12. SELECCIÓN DEL COLOR
     --------------------------------------------------------- */

  botonesColor.forEach((boton) => {

    boton.addEventListener("click", () => {

      colorActual = boton.dataset.color;

      actualizarProducto();

    });

  });


  /* ---------------------------------------------------------
     8.13. SELECCIÓN DE TALLA
     --------------------------------------------------------- */

  botonesTalla.forEach((boton) => {

    boton.addEventListener("click", () => {

      tallaActual = boton.dataset.talla;

      marcarActivo(botonesTalla, boton);

      mostrarMensaje();

    });

  });


  /* ---------------------------------------------------------
     8.14. CATÁLOGO Y CARRUSELES MÓVILES
     --------------------------------------------------------- */

  const tarjetasProducto = document.querySelectorAll(
    "[data-producto]"
  );


  tarjetasProducto.forEach((tarjeta) => {


    const dia = Number(tarjeta.dataset.producto);


    const opcionesColor = tarjeta.querySelectorAll(

      "[data-producto-color]"

    );


    const imagenFrontal = tarjeta.querySelector(

      ".merch-frontal"

    );


    const imagenTrasera = tarjeta.querySelector(

      ".merch-trasera"

    );


    // Elementos del carrusel

    const pista = tarjeta.querySelector(

      ".merch-pista-imagenes"

    );


    const diapositivas = pista.querySelectorAll(

      ".merch-slide"

    );


    const puntos = tarjeta.querySelectorAll(

      ".merch-punto"

    );


    let ultimoDesplazamiento = -Infinity;


    /* -------------------------------------------------------
       ACTUALIZAR LOS PUNTOS DEL CARRUSEL
       ------------------------------------------------------- */

    function actualizarPuntos() {

      if (pantallaGrande.matches || !pista.clientWidth) {

        return;

      }


      // Calcular qué imagen está visible

      const indice = Math.max(

        0,

        Math.min(

          diapositivas.length - 1,

          Math.round(pista.scrollLeft / pista.clientWidth)

        )

      );


      marcarActivo(puntos, puntos[indice]);

    }


    /* -------------------------------------------------------
       DESLIZAMIENTO HORIZONTAL
       ------------------------------------------------------- */

    pista.addEventListener("scroll", () => {

      if (!pantallaGrande.matches) {

        ultimoDesplazamiento = performance.now();

        actualizarPuntos();

      }

    }, { passive: true });


    /* -------------------------------------------------------
       NAVEGACIÓN PULSANDO LOS PUNTOS
       ------------------------------------------------------- */

    puntos.forEach((punto) => {

      punto.addEventListener("click", () => {

        if (pantallaGrande.matches) return;


        const indice = Number(punto.dataset.slide);


        pista.scrollTo({

          left: indice * pista.clientWidth,

          behavior: preferenciaMovimiento.matches

            ? "instant"

            : "smooth"

        });

      });

    });


    /* -------------------------------------------------------
       ADAPTACIÓN DEL CARRUSEL AL TAMAÑO DE PANTALLA
       ------------------------------------------------------- */

    function adaptarCarrusel() {

      const vistaTrasera = diapositivas[1];


      if (pantallaGrande.matches) {

        // En escritorio volvemos a la vista frontal
        // y la trasera se muestra mediante el hover.

        pista.scrollLeft = 0;

        marcarActivo(puntos, puntos[0]);

        vistaTrasera.tabIndex = -1;

        vistaTrasera.setAttribute("aria-hidden", "true");

      } else {

        // En móvil ambas vistas son accesibles.

        vistaTrasera.tabIndex = 0;

        vistaTrasera.removeAttribute("aria-hidden");

        actualizarPuntos();

      }

    }


    pantallaGrande.addEventListener(

      "change",

      adaptarCarrusel

    );


    // Ajustar los puntos si el usuario gira el móvil.

    const observadorCarrusel = new ResizeObserver(() => {

      actualizarPuntos();

    });


    observadorCarrusel.observe(pista);


    adaptarCarrusel();


    /* -------------------------------------------------------
       CAMBIAR COLOR DE LAS IMÁGENES
       ------------------------------------------------------- */

    opcionesColor.forEach((boton) => {

      boton.addEventListener("click", () => {

        const variante = boton.dataset.productoColor;

        tarjeta.dataset.variante = variante;

        const archivo = productos[dia][variante];


        imagenFrontal.src =

          `media/merch/${archivo}_FRONTAL.webp`;


        imagenTrasera.src =

          `media/merch/${archivo}_TRASERA.webp`;


        const color = variante === "BLANCA"

          ? "White"

          : "Black";


        imagenFrontal.alt =

          `${productos[dia].nombre}, ${color}, vista frontal`;


        imagenTrasera.alt =

          `${productos[dia].nombre}, ${color}, vista trasera`;


        marcarActivo(opcionesColor, boton);

      });

    });


    /* -------------------------------------------------------
       ABRIR LA CAMISETA EN MODEL VIEWER
       ------------------------------------------------------- */

    const botonesElegir = tarjeta.querySelectorAll(

      "[data-elegir]"

    );


    botonesElegir.forEach((boton) => {

      boton.addEventListener("click", () => {


        // Evitar abrir el modelo accidentalmente
        // cuando se está deslizando el carrusel.

        if (

          !pantallaGrande.matches &&

          boton.classList.contains("merch-slide") &&

          performance.now() - ultimoDesplazamiento < 180

        ) {

          return;

        }


        diaActual = dia;

        colorActual = tarjeta.dataset.variante;

        actualizarProducto();


        // Usamos el Lenis general de la web

        lenis.scrollTo("#coleccion", {

          duration: 1.2,

          immediate: preferenciaMovimiento.matches

        });

      });

    });

  });


  /* ---------------------------------------------------------
     8.15. BOLSA DE COMPRA
     --------------------------------------------------------- */

  let bolsa = [];


  try {

    const bolsaGuardada = JSON.parse(

      localStorage.getItem("tuttifrutti-bolsa") || "[]"

    );


    if (Array.isArray(bolsaGuardada)) {

      bolsa = bolsaGuardada;

    }

  } catch (error) {

    bolsa = [];

  }


  function actualizarBolsa() {

    totalBolsa.textContent = bolsa.reduce(

      (total, producto) =>

        total + (Number(producto.cantidad) || 1),

      0

    );

  }


  botonAnadir.addEventListener("click", () => {


    // La talla es obligatoria

    if (!tallaActual) {

      mostrarMensaje(

        "Please select your size.",

        true

      );

      return;

    }


    const nuevoProducto = {

      nombre: productos[diaActual].nombre,

      dia: diaActual,

      color: colorActual,

      talla: tallaActual,

      cantidad: 1

    };


    const productoExistente = bolsa.find((producto) =>

      producto.dia === nuevoProducto.dia &&

      producto.color === nuevoProducto.color &&

      producto.talla === nuevoProducto.talla

    );


    if (productoExistente) {

      productoExistente.cantidad =

        (Number(productoExistente.cantidad) || 1) + 1;

    } else {

      bolsa.push(nuevoProducto);

    }


    try {

      localStorage.setItem(

        "tuttifrutti-bolsa",

        JSON.stringify(bolsa)

      );

    } catch (error) {

      console.warn("No se ha podido guardar la bolsa.");

    }


    actualizarBolsa();


    mostrarMensaje(

      `${nuevoProducto.nombre} · ${tallaActual} — Added to your bag!`

    );


    // Animación del botón

    if (!preferenciaMovimiento.matches) {

      gsap.fromTo(

        botonAnadir,

        {

          scale: 0.97

        },

        {

          scale: 1,

          duration: 0.35,

          ease: "back.out(1.7)"

        }

      );

    }

  });


  /* ---------------------------------------------------------
     8.16. INICIALIZACIÓN FINAL
     --------------------------------------------------------- */

  actualizarBolsa();

  actualizarProducto();

  posicionCamara(0);


  window.addEventListener("load", () => {

    ScrollTrigger.refresh();

  });


  document.fonts.ready.then(() => {

    ScrollTrigger.refresh();

  });

}


/* =========================================================
   9. HOME · FIND YOUR PLAYLIST
   Spotify iFrame API + Playlist + Shader WebGL
   ========================================================= */

(() => {

    const stage = document.querySelector('[data-playlist-stage]');

    if (!stage) return;


   
/* =====================================================
   9.1. CANCIONES DEL FESTIVAL
   ===================================================== */

const playlists = [

    {
        day: '1',
        date: 'FRIDAY · 26 MARCH',
        title: 'Day 01',
        color: [170, 238, 57],

        artists: [
            'Becky G',
            'ADÉLA',
            'Gorillaz',
            'Calvin Harris',
            'BTS'
        ],

        songs: [
            ['Shower', 'Becky G', '3DmW6y7wTEYHJZlLo1r6XJ'],
            ["Can't Stop Dancin'", 'Becky G', '5NetSTs4dgiR6GLrZOQcwJ'],

            ["Ain't In LA", 'ADÉLA', '02HyFYmpzt02VJ8k0CqxKj'],
            ['Nicole Kidman', 'ADÉLA', '70cHKK8bHAfJrOGVnfRG9J'],

            ['Feel Good Inc.', 'Gorillaz', '79N7kFK6aDK3IhPQwBWcDO'],
            ['Clint Eastwood', 'Gorillaz', '2WaRNBcDda9Km3mOJDnk3P'],

            ['Summer', 'Calvin Harris', '0lqhMKjlzihcdA9LRt17xR'],
            ['Feel So Close (Radio Edit)', 'Calvin Harris', '1j2D7VDmQGZrwUwr3HjvIW'],

            ['IDOL', 'BTS', '2YNr0DZEdeEiuIAYEQSJUp'],
            ['Dynamite', 'BTS', '5QDLhrAOJJdNAmCTJ8xMyW']
        ]
    },

    {
        day: '2',
        date: 'SATURDAY · 27 MARCH',
        title: 'Day 02',
        color: [230, 23, 15],

        artists: [
            'KAROL G',
            'LISA',
            'Tyla',
            'Twenty One Pilots',
            'Bruno Mars'
        ],

        songs: [
            ['PROVENZA', 'KAROL G', '59oIcituBMC5qNjiF8db4Q'],
            ['TQG', 'KAROL G · Shakira', '4CWPU0xd2eLB5LHYzwEkFk'],

            ['MONEY', 'LISA', '7hU3IHwjX150XLoTVmjD0q'],
            ['SaWaDiKa', 'LISA', '1VWiDyYTrqQhhmnWANWkFa'],

            ['Water', 'Tyla', '7GCWRttwjX6vlMLlQesNd9'],
            ['PUSH 2 START', 'Tyla', '6XODwIPXQmVJS1tRabXDiS'],

            ['Stressed Out', 'Twenty One Pilots', '18fBaleXDx2WiKnpPWuOqv'],
            ['Ride', 'Twenty One Pilots', '6o2o4eg5Ap61hVnZIu2SWS'],

            ['24K Magic', 'Bruno Mars', '6b8Be6ljOzmkOmFslEb23P'],
            ['Locked Out of Heaven', 'Bruno Mars', '0rJSeK3nJfvPLybSI7VFaQ']
        ]
    },

    {
        day: '3',
        date: 'SUNDAY · 28 MARCH',
        title: 'Day 03',
        color: [61, 204, 61],

        artists: [
            'Harry Styles',
            'Sabrina Carpenter',
            'Doja Cat',
            'Dua Lipa',
            'Pitbull'
        ],

        songs: [
            ['As It Was', 'Harry Styles', '4Dvkj6JhhA12EX05fT7y2e'],
            ['Watermelon Sugar', 'Harry Styles', '1e9oZCCiX42nJl0AcqriVo'],

            ['Espresso', 'Sabrina Carpenter', '4Rb95OxMhBXRnCiFC843OR'],
            ['Please Please Please', 'Sabrina Carpenter', '0lBwoEOqZNwm07Pd8Hwj3L'],

            ['Say So', 'Doja Cat', '3Dv1eDb0MEgF93GpLXlucZ'],
            ['Paint The Town Red', 'Doja Cat', '7DlZH8EiVDgQXNoj3dnyZC'],

            ['Physical', 'Dua Lipa', '5UncbfPKpWlxsWWyhmM87l'],
            ['Levitating', 'Dua Lipa', '39LLxExYz6ewLAcYrzQQyP'],

            ['Fireball', 'Pitbull · John Ryan', '49eplIHvgCLY8HAgcaWrUb'],
            ['Timber', 'Pitbull · Kesha', '6PPHlaDp3notMiyPcYN90n']
        ]
    }

];

    /* =====================================================
       9.2. ELEMENTOS DEL TELÉFONO
       ===================================================== */

    const all = {
        day: 'all',
        date: '26 — 28 MARCH',
        title: 'Festival selection',
        color: [170, 238, 57],

        songs: playlists.flatMap(playlist => playlist.songs),
        artists: playlists.flatMap(playlist => playlist.artists)
    };

    const groups = new Map(
        [all, ...playlists].map(playlist => [
            playlist.day,
            playlist
        ])
    );

    const trackList = stage.querySelector('[data-playlist-tracks]');

    const scrollList = stage.querySelector('[data-playlist-scroll]');

    const filters = [
        ...stage.querySelectorAll('[data-playlist-day]')
    ];

    const player = stage.querySelector('[data-spotify-player]');

    const placeholder = stage.querySelector('[data-player-placeholder]');

    const spotifyLink = stage.querySelector('[data-spotify-link]');

    const playerStatus = stage.querySelector('[data-player-status]');

    if (!trackList || !scrollList || !player || !spotifyLink) {
        return;
    }

    let playerNotice = stage.querySelector(
        '[data-player-notice], .phone-player-notice'
    );

    if (!playerNotice) {

        playerNotice = document.createElement('p');

        playerNotice.className = 'phone-player-notice';

        spotifyLink.insertAdjacentElement(
            'afterend',
            playerNotice
        );

    }

    playerNotice.classList.add('phone-player-notice');

    playerNotice.hidden = false;

    /* =====================================================
       9.3. ESTADO DEL REPRODUCTOR
       ===================================================== */

    let selectedTrack = all.songs[0];

    let spotifyController = null;

    let playerMode = 'loading';

    let fallbackTimer = 0;

    let shadeTarget = all.color.map(value => value / 255);

    let drawStaticShader = null;


    function updateText(selector, value) {

        const element = stage.querySelector(selector);

        if (element) {
            element.textContent = value;
        }

    }


    function updateSelection() {

        trackList
            .querySelectorAll('[data-track-id]')
            .forEach(button => {

                button.setAttribute(
                    'aria-pressed',
                    String(
                        button.dataset.trackId === selectedTrack[2]
                    )
                );

            });

        spotifyLink.href =
            `https://open.spotify.com/track/${selectedTrack[2]}`;

        spotifyLink.hidden = false;

        if (playerStatus) {

            playerStatus.textContent =
                `Selected: ${selectedTrack[0]} — ${selectedTrack[1]}`;

        }

    }


    function showPlayer() {

        if (placeholder) {
            placeholder.hidden = true;
        }

        player.hidden = false;

        updateSelection();

        playerNotice.textContent =
            'Tap play in Spotify if playback does not start.';

    }


 /* =====================================================
   9.4. REPRODUCTOR SPOTIFY ADAPTATIVO
   ===================================================== */

const mobileSpotify = window.matchMedia(
    '(max-width: 1023px)'
);

// Evitar interferencias de Lenis dentro del reproductor.

player.closest('[data-player-area]')
    ?.setAttribute('data-lenis-prevent', '');

player.setAttribute('data-lenis-prevent', '');

scrollList.setAttribute('data-lenis-prevent', '');


function directEmbed(song) {

    clearTimeout(fallbackTimer);

    playerMode = 'direct';

    const previousController = spotifyController;
    spotifyController = null;

    if (previousController) {

        try {

            previousController.destroy();

        } catch (error) {

            console.warn('Spotify controller:', error);

        }
    }

    showPlayer();

    playerNotice.textContent =
        'Press play in the Spotify player to listen.';

    const currentIframe = player.querySelector('iframe');

    // No recargar una canción que ya está seleccionada.

    if (
        currentIframe &&
        currentIframe.dataset.track === song[2]
    ) {
        return;
    }

    const iframe = document.createElement('iframe');

    iframe.src =
        `https://open.spotify.com/embed/track/${song[2]}?theme=0`;

    iframe.title =
        `${song[0]} — ${song[1]} | Spotify`;

    iframe.dataset.track = song[2];

    iframe.setAttribute('width', '100%');

    iframe.setAttribute('height', '80');

    iframe.setAttribute('frameborder', '0');
    iframe.setAttribute('allowfullscreen', '');

    iframe.setAttribute(
        'allow',
        'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture'
    );

    iframe.setAttribute(
        'referrerpolicy',
        'strict-origin-when-cross-origin'
    );

    iframe.setAttribute('loading', 'eager');

    player.replaceChildren(iframe);
}


/* =====================================================
   9.5. INICIALIZACIÓN DE SPOTIFY
   ===================================================== */

function initSpotify() {

    // MÓVIL: utilizar directamente el reproductor oficial.
    // La reproducción se inicia desde sus controles nativos.

    if (mobileSpotify.matches) {

        directEmbed(selectedTrack);

        return;
    }

    // ESCRITORIO: conservar la API original.

    window.onSpotifyIframeApiReady = function (IFrameAPI) {

        if (playerMode !== 'loading') {
            return;
        }

        try {

            showPlayer();

            const mount = document.createElement('div');

            player.replaceChildren(mount);

            const options = {

                width: '100%',
                height: 80,

                uri: `spotify:track:${selectedTrack[2]}`

            };

            IFrameAPI.createController(

                mount,

                options,

                controller => {

                    if (playerMode !== 'loading') {

                        try {

                            controller.destroy();

                        } catch (error) {}

                        return;
                    }

                    spotifyController = controller;

                    controller.addListener('ready', () => {

                        if (playerMode !== 'loading') {
                            return;
                        }

                        clearTimeout(fallbackTimer);

                        playerMode = 'api';

                        showPlayer();
                    });

                    controller.addListener(

                        'playback_update',

                        event => {

                            if (playerMode !== 'api') {
                                return;
                            }

                            const data = event.data;

                            if (
                                data &&
                                data.isPaused === false &&
                                data.isBuffering !== true
                            ) {

                                playerNotice.textContent =
                                    'Playing on Spotify';

                            } else {

                                playerNotice.textContent =
                                    'Tap play in the Spotify player.';

                            }
                        }
                    );
                }
            );

        } catch (error) {

            console.warn('Spotify API:', error);

            directEmbed(selectedTrack);
        }
    };

    // Si la API no responde, cargar el iframe oficial.

    fallbackTimer = setTimeout(() => {

        if (playerMode === 'loading') {

            directEmbed(selectedTrack);
        }

    }, 8000);

    const script = document.createElement('script');

    script.src =
        'https://open.spotify.com/embed/iframe-api/v1';

    script.async = true;

    script.addEventListener('error', () => {

        directEmbed(selectedTrack);
    });

    document.body.appendChild(script);
}


/* =====================================================
   9.6. SELECCIONAR Y REPRODUCIR UNA CANCIÓN
   ===================================================== */

function selectTrack(song) {

    const sameTrack = selectedTrack[2] === song[2];

    selectedTrack = song;

    // MÓVIL: seleccionar la canción sin forzar autoplay.

    if (mobileSpotify.matches) {

        directEmbed(song);

        return;
    }

    // ESCRITORIO: mantener el funcionamiento anterior.

    if (
        playerMode === 'api' &&
        spotifyController
    ) {

        showPlayer();

        try {

            if (!sameTrack) {

                const uri = `spotify:track:${song[2]}`;

                if (
                    typeof spotifyController.loadEntity === 'function'
                ) {

                    spotifyController.loadEntity(uri);

                } else {

                    spotifyController.loadUri(uri);

                }
            }

            spotifyController.play();

            return;

        } catch (error) {

            console.warn('Spotify playback:', error);
        }
    }

    directEmbed(song);
}

    /* =====================================================
       9.7. GENERAR LISTA DE CANCIONES
       ===================================================== */

    function renderTracks(group) {

        const fragment = document.createDocumentFragment();

        group.songs.forEach((song, index) => {

            const li = document.createElement('li');

            const button = document.createElement('button');

            button.type = 'button';

            button.className = 'phone-track-button';

            button.dataset.trackId = song[2];

            button.setAttribute(
                'aria-pressed',
                String(song[2] === selectedTrack[2])
            );

            button.setAttribute(
                'aria-label',
                `Play ${song[0]} by ${song[1]}`
            );

            const number = document.createElement('span');

            number.className = 'phone-track-number';

            number.textContent =
                String(index + 1).padStart(2, '0');

            const info = document.createElement('span');

            info.className = 'phone-track-text';

            const title = document.createElement('span');

            title.className = 'phone-track-title';

            title.textContent = song[0];

            const artist = document.createElement('span');

            artist.className = 'phone-track-artist';

            artist.textContent = song[1];

            info.append(title, artist);

            const icon = document.createElementNS(
                'http://www.w3.org/2000/svg',
                'svg'
            );

            icon.setAttribute('class', 'phone-track-play');

            icon.setAttribute('viewBox', '0 0 16 16');

            icon.setAttribute('aria-hidden', 'true');

            const path = document.createElementNS(
                'http://www.w3.org/2000/svg',
                'path'
            );

            path.setAttribute('d', 'M5 3.2v9.6L13 8z');

            path.setAttribute('fill', 'currentColor');

            icon.appendChild(path);

            button.append(number, info, icon);

            button.addEventListener('click', () => {

                selectTrack(song);

            });

            li.appendChild(button);

            fragment.appendChild(li);

        });

        trackList.replaceChildren(fragment);

        scrollList.scrollTop = 0;

    }


    /* =====================================================
       9.8. CAMBIAR ENTRE LOS DÍAS DEL FESTIVAL
       ===================================================== */

    function setDay(day) {

        const group = groups.get(day);

        if (!group) return;

        stage.dataset.day = day;

        shadeTarget = group.color.map(value => value / 255);

        filters.forEach(button => {

            button.setAttribute(
                'aria-pressed',
                String(button.dataset.playlistDay === day)
            );

        });

        updateText(
            '[data-playlist-name]',
            group.title
        );

        updateText(
            '[data-playlist-count]',
            `${group.songs.length} tracks`
        );

        updateText(
            '[data-playlist-date]',
            group.date
        );

        updateText(
            '[data-playlist-editorial-title]',
            group.title
        );

        updateText(
            '[data-playlist-summary]',
            `${group.artists.length} artists / ${group.songs.length} tracks`
        );

        updateText(
            '[data-playlist-artists]',
            group.artists.join(' · ')
        );

        updateText(
            '[data-phone-cover-caption]',
            day === 'all'
                ? 'FESTIVAL\nPLAYLIST'
                : `DAY 0${day}\nPLAYLIST`
        );

        renderTracks(group);

        // Al cambiar de día no se reinicia Spotify.
        // Tampoco se modifica el tamaño del teléfono.

        if (drawStaticShader) {
            drawStaticShader();
        }

        if (window.ScrollTrigger) {
            requestAnimationFrame(() => {
                window.ScrollTrigger.refresh();
            });
        }

    }


    /* =====================================================
       9.9. ANIMACIÓN DE ENTRADA GSAP
       Solo en escritorio.
       ===================================================== */

    if (window.gsap && window.ScrollTrigger) {

        const entranceMedia = window.gsap.matchMedia();

        entranceMedia.add(
            '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
            () => {

                const entrance = stage.querySelector(
                    '[data-phone-entrada]'
                );

                if (!entrance) return;

                window.gsap.from(entrance, {

                    y: 58,
                    rotation: -5,
                    scale: .94,
                    autoAlpha: 0,
                    duration: 1.15,

                    ease: 'power3.out',

                    scrollTrigger: {

                        trigger: stage,

                        start: 'top 80%',

                        toggleActions: 'play none none none'

                    }

                });

            }
        );

    }


    /* =====================================================
       9.10. SHADER WEBGL
       Fondo de frecuencias y halftone.
       ===================================================== */

    const canvas = stage.querySelector('.playlist-shader');

    const desktopShader = window.matchMedia(
        '(min-width: 1024px) and (prefers-reduced-motion: no-preference)'
    );

    let shaderInitialized = false;


    function initShader() {

        if (
            !canvas ||
            !desktopShader.matches ||
            shaderInitialized
        ) {
            return;
        }

        shaderInitialized = true;

        let gl;

        try {

            gl = canvas.getContext('webgl', {
                alpha: true,
                antialias: false,
                powerPreference: 'low-power'
            });

        } catch (error) {

            return;

        }

        if (!gl) return;


        /* ---------- Vertex Shader ---------- */

        const vertexSrc = `
            attribute vec2 a_position;

            void main() {
                gl_Position = vec4(a_position, 0.0, 1.0);
            }
        `;


        /* ---------- Fragment Shader ---------- */

        const fragmentSrc = `
            precision mediump float;

            uniform vec2 u_resolution;
            uniform float u_time;
            uniform vec3 u_color;

            void main() {

                vec2 uv = gl_FragCoord.xy / u_resolution;

                vec2 p = uv - 0.5;

                p.x *= u_resolution.x / u_resolution.y;

                float t = u_time * 0.16;

                float glow =
                    exp(-dot(p, p) * 3.2) * 0.27;

                float wave =
                    p.y
                    + 0.12 * sin(p.x * 3.0 + t)
                    + 0.06 * sin(p.x * 6.0 - t * 1.25);

                float ribbon = exp(-abs(wave) * 9.0);

                float lines = pow(
                    0.5 + 0.5 * sin(wave * 79.0 + t * 2.0),
                    18.0
                ) * ribbon;

                vec2 dots =
                    fract(gl_FragCoord.xy / 10.0) - 0.5;

                float dotMask = 1.0 - smoothstep(
                    0.08,
                    0.22 + 0.1 * ribbon,
                    length(dots)
                );

                float edge = smoothstep(
                    0.15,
                    0.85,
                    abs(p.x)
                );

                float vignette = 1.0 - smoothstep(
                    0.42,
                    1.35,
                    length(p)
                );

                vec3 col = vec3(0.035) + u_color * (
                    glow
                    + ribbon * 0.08
                    + lines * 0.12
                    + dotMask * edge * ribbon * 0.23
                ) * vignette;

                gl_FragColor = vec4(col, 1.0);

            }
        `;


        function compile(type, source) {

            const shader = gl.createShader(type);

            gl.shaderSource(shader, source);

            gl.compileShader(shader);

            if (
                !gl.getShaderParameter(
                    shader,
                    gl.COMPILE_STATUS
                )
            ) {

                gl.deleteShader(shader);

                return null;

            }

            return shader;

        }

        const vs = compile(gl.VERTEX_SHADER, vertexSrc);

        const fs = compile(gl.FRAGMENT_SHADER, fragmentSrc);

        if (!vs || !fs) return;

        const program = gl.createProgram();

        gl.attachShader(program, vs);

        gl.attachShader(program, fs);

        gl.linkProgram(program);

        gl.deleteShader(vs);

        gl.deleteShader(fs);

        if (
            !gl.getProgramParameter(
                program,
                gl.LINK_STATUS
            )
        ) {
            return;
        }

        gl.useProgram(program);

        const buffer = gl.createBuffer();

        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);

        gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([
                -1, -1,
                 1, -1,
                -1,  1,
                -1,  1,
                 1, -1,
                 1,  1
            ]),
            gl.STATIC_DRAW
        );

        const position = gl.getAttribLocation(
            program,
            'a_position'
        );

        gl.enableVertexAttribArray(position);

        gl.vertexAttribPointer(
            position,
            2,
            gl.FLOAT,
            false,
            0,
            0
        );

        const locResolution = gl.getUniformLocation(
            program,
            'u_resolution'
        );

        const locTime = gl.getUniformLocation(
            program,
            'u_time'
        );

        const locColor = gl.getUniformLocation(
            program,
            'u_color'
        );

        let color = shadeTarget.slice();

        let visible = false;

        let failed = false;

        let raf = 0;

        let time = 0;

        let last = 0;


        function render() {

            if (failed || gl.isContextLost()) return;

            gl.uniform2f(
                locResolution,
                canvas.width,
                canvas.height
            );

            gl.uniform1f(locTime, time);

            gl.uniform3fv(locColor, color);

            gl.drawArrays(gl.TRIANGLES, 0, 6);

        }


        function resize() {

            const rect = stage.getBoundingClientRect();

            const ratio = Math.min(
                1,
                900 / Math.max(rect.width, rect.height, 1)
            ) * .8;

            canvas.width = Math.max(
                1,
                Math.round(rect.width * ratio)
            );

            canvas.height = Math.max(
                1,
                Math.round(rect.height * ratio)
            );

            gl.viewport(
                0,
                0,
                canvas.width,
                canvas.height
            );

            render();

        }


        function canAnimate() {

            return (
                visible &&
                desktopShader.matches &&
                !document.hidden &&
                !failed
            );

        }


        function tick(now) {

            raf = 0;

            if (!canAnimate()) return;

            const dt = last
                ? Math.min((now - last) / 1000, .06)
                : 0;

            time += dt;

            last = now;

            color = color.map((value, index) => {

                return value +
                    (shadeTarget[index] - value) *
                    Math.min(1, dt * 4);

            });

            render();

            raf = requestAnimationFrame(tick);

        }


        function syncLoop() {

            if (raf) {
                cancelAnimationFrame(raf);
            }

            raf = 0;
            last = 0;

            if (canAnimate()) {

                raf = requestAnimationFrame(tick);

            } else if (!failed) {

                color = shadeTarget.slice();

                render();

            }

        }


        drawStaticShader = () => {

            if (!raf && !failed) {

                color = shadeTarget.slice();

                render();

            }

        };


        if ('ResizeObserver' in window) {

            new ResizeObserver(resize).observe(stage);

        } else {

            window.addEventListener('resize', resize);

        }


        if ('IntersectionObserver' in window) {

            new IntersectionObserver(entries => {

                visible = entries[0].isIntersecting;

                syncLoop();

            }, {
                rootMargin: '40px'
            }).observe(stage);

        } else {

            visible = true;

            syncLoop();

        }


        document.addEventListener(
            'visibilitychange',
            syncLoop
        );

        desktopShader.addEventListener?.(
            'change',
            syncLoop
        );


        canvas.addEventListener('webglcontextlost', event => {

            event.preventDefault();

            failed = true;

            if (raf) {
                cancelAnimationFrame(raf);
            }

            raf = 0;

            canvas.style.visibility = 'hidden';

        });

        resize();

    }


    
/* =====================================================
   9.11. RELOJ DEL TELÉFONO
   Hora local del dispositivo del visitante.
   ===================================================== */

const phoneClock = stage.querySelector(
    '.phone-status > span:first-child'
);

function updatePhoneClock() {

    if (!phoneClock) return;

    const now = new Date();

    const hours = String(
        now.getHours()
    ).padStart(2, '0');

    const minutes = String(
        now.getMinutes()
    ).padStart(2, '0');

    phoneClock.textContent = `${hours}:${minutes}`;

}

if (phoneClock) {

    // Mostrar la hora inmediatamente.
    updatePhoneClock();

    // Actualizar el reloj cada segundo.
    setInterval(updatePhoneClock, 1000);

    // Actualizar al volver a la pestaña.
    document.addEventListener(
        'visibilitychange',
        updatePhoneClock
    );

    window.addEventListener(
        'pageshow',
        updatePhoneClock
    );

}


/* =====================================================
   9.12. INICIALIZACIÓN
   ===================================================== */

filters.forEach(button => {

    button.addEventListener('click', () => {

        setDay(button.dataset.playlistDay);

    });

});

setDay('all');

updateSelection();

initSpotify();

initShader();

desktopShader.addEventListener?.(
    'change',
    initShader
);

})();

/* =========================================================
   10. HOME · MERCH SCROLL EXPERIENCE 3D
   Giro progresivo, fundidos reversibles y Lenis
   ========================================================= */

(() => {
    const section = document.querySelector('[data-merch-scroll]');
    if (!section) return;

    const visual = section.querySelector('[data-merch-scroll-visual]');
    const dayName = section.querySelector('[data-merch-scroll-name]');
    const dayDate = section.querySelector('[data-merch-scroll-date]');
    const loading = section.querySelector('[data-merch-scroll-loading]');
    const progressBar = section.querySelector('[data-merch-scroll-progress]');
    const buttons = [...section.querySelectorAll('[data-merch-scroll-button]')];
    const layers = [...section.querySelectorAll('[data-merch-item]')].map((element, index) => ({
        element,
        viewer: element.querySelector('[data-merch-scroll-model]'),
        poster: element.querySelector('[data-merch-scroll-poster]'),
        day: String(index + 1),
        name: `DAY 0${index + 1}`,
        date: `${26 + index} MARCH 2027`,
        prepared: false,
        failed: false,
        lastOrbit: '',
        visible: false
    }));
    if (!visual || layers.length !== 3 || layers.some(layer => !layer.viewer || !layer.poster)) return;

    const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

    // Curva quintica: velocidad cero al principio y al final; reversible.
    const smooth = value => {
        const t = clamp(value);
        return t * t * t * (t * (t * 6 - 15) + 10);
    };

    // El fundido ocupa el 24% de un tramo (12% a cada lado del cambio).
    const transition = 0.12;
    const wide = window.matchMedia('(min-width: 1024px)');
    let currentIndex = -1;
    let scrollAnimation = null;
    let nearSection = false;
    let libraryMissing = false;
    let lastProgress = 0;

    function updateStatus() {
        if (!loading || currentIndex < 0) return;
        const active = layers[currentIndex];
        loading.hidden = active.element.dataset.ready === 'true';
        loading.textContent = libraryMissing || active.failed
            ? '3D preview unavailable'
            : 'Loading 3D model...';
    }

    function setDay(index) {
        if (index === currentIndex) return;
        currentIndex = index;
        const active = layers[index];
        section.dataset.day = active.day;
        if (dayName) dayName.textContent = active.name;
        if (dayDate) dayDate.textContent = active.date;
        buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
        layers.forEach((layer, i) => layer.element.setAttribute('aria-hidden', String(i !== index)));
        updateStatus();
    }

    // Los GLB conservan su propio visor: no se sustituye el src en cada cambio.
    // La carga es anticipada únicamente al acercarse a la sección.
    function prepare(index) {
        const layer = layers[index];
        if (!layer || layer.prepared) return;
        layer.prepared = true;
        layer.poster.loading = 'eager';
        layer.viewer.setAttribute('loading', 'eager');
        if (!layer.viewer.getAttribute('src')) {
            layer.viewer.setAttribute('src', layer.viewer.dataset.modelSrc);
        }
        if (layer.viewer.loaded) ready(layer);
    }

    function ready(layer) {
        layer.failed = false;
        layer.element.dataset.ready = 'true';
        layer.poster.setAttribute('aria-hidden', 'true');
        layer.viewer.removeAttribute('aria-hidden');
        // Aplicar la posición actual al cargar, sin reiniciar el giro.
        if (layer.viewer.loaded && typeof layer.viewer.jumpCameraToGoal === 'function') {
            layer.viewer.jumpCameraToGoal();
        }
        updateStatus();
    }

    layers.forEach((layer, index) => {
        layer.viewer.addEventListener('load', () => {
            ready(layer);
            // En escritorio anticipamos el siguiente GLB tras completar la carga.
            if (nearSection && wide.matches) prepare(index + 1);
        });
        layer.viewer.addEventListener('error', () => {
            layer.failed = true;
            layer.element.dataset.ready = 'false';
            layer.poster.removeAttribute('aria-hidden');
            layer.viewer.setAttribute('aria-hidden', 'true');
            updateStatus();
        });
    });

    function render(progress) {
        lastProgress = clamp(progress);
        const position = lastProgress * layers.length;
        const index = Math.min(Math.floor(position), layers.length - 1);
        setDay(index);

        if (nearSection) {
            // En movil se prepara el dia siguiente con tiempo, sin cargar los
            // tres GLB al iniciar la home. En desktop se anticipan al acercarse.
            prepare(index);
            prepare(index + 1);
            if (wide.matches || position >= 0.65) prepare(2);
        }

        layers.forEach((layer, i) => {
            const enter = i === 0 ? 1 : smooth((position - i + transition) / (transition * 2));
            const exit = i === layers.length - 1 ? 1 : 1 - smooth((position - i - 1 + transition) / (transition * 2));
            const alpha = clamp(enter * exit);
            const visible = alpha > 0.0001;
            // Un giro completo por dia, con aceleracion y frenado progresivos.
            const angle = 360 * smooth(position - i);
            const orbit = `${angle.toFixed(2)}deg 75deg 100%`;

            layer.element.style.opacity = String(alpha);
            layer.element.style.visibility = visible ? 'visible' : 'hidden';
            layer.element.style.transform = `translateY(${((1 - enter) * 2.8 - (1 - exit) * 2.8).toFixed(2)}%) scale(${(0.965 + alpha * 0.035).toFixed(4)})`;

            if (visible) {
                // No se fuerza la camara en cada fotograma: se conserva su
                // interpolacion, ademas del suavizado de Lenis/ScrollTrigger.
                if (orbit !== layer.lastOrbit) {
                    layer.viewer.setAttribute('camera-orbit', orbit);
                    layer.lastOrbit = orbit;
                }
                if (!layer.visible && layer.viewer.loaded && typeof layer.viewer.jumpCameraToGoal === 'function') {
                    layer.viewer.jumpCameraToGoal();
                }
            }
            layer.visible = visible;
        });
        if (progressBar) progressBar.style.transform = `scaleX(${lastProgress})`;
    }

    function startPreloading() {
        nearSection = true;
        prepare(Math.max(0, currentIndex));
        if (scrollAnimation) {
            prepare(Math.min(layers.length - 1, Math.max(0, currentIndex) + 1));
            if (wide.matches) prepare(2);
        }
    }

    // Evita descargar los modelos de merch mientras el usuario ve la portada.
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            if (entries.some(entry => entry.isIntersecting)) {
                startPreloading();
                observer.disconnect();
            }
        }, { rootMargin: '1000px 0px', threshold: 0 });
        observer.observe(section);
    } else {
        startPreloading();
    }

    function showStatic(index) {
        lastProgress = index / (layers.length - 1);
        setDay(index);
        prepare(index);
        layers.forEach((layer, i) => {
            const selected = i === index;
            layer.element.style.opacity = selected ? '1' : '0';
            layer.element.style.visibility = selected ? 'visible' : 'hidden';
            layer.element.style.transform = 'none';
            layer.visible = selected;
            if (selected) {
                layer.lastOrbit = '0deg 75deg 100%';
                layer.viewer.setAttribute('camera-orbit', layer.lastOrbit);
                if (layer.viewer.loaded && typeof layer.viewer.jumpCameraToGoal === 'function') layer.viewer.jumpCameraToGoal();
            }
        });
        if (progressBar) progressBar.style.transform = `scaleX(${lastProgress})`;
    }

    // ScrollTrigger usa el mismo scroll y reloj de Lenis de toda la pagina.
    // No se crea otro Lenis, no se hace snap y no se bloquea el gesto del usuario.
    const media = gsap.matchMedia();
    media.add('(min-height: 561px) and (prefers-reduced-motion: no-preference)', () => {
        section.classList.add('is-scroll-enabled');
        const playhead = { progress: 0 };

        const animation = gsap.fromTo(playhead, { progress: 0 }, {
            progress: 1,
            duration: 1,
            ease: 'none',
            onUpdate: () => render(playhead.progress),
            scrollTrigger: {
                trigger: section,
                start: 'top top',
                end: 'bottom bottom',
                scrub: 0.4
            }
        });

        scrollAnimation = animation.scrollTrigger;
        requestAnimationFrame(() => ScrollTrigger.refresh());

        return () => {
            scrollAnimation = null;
            section.classList.remove('is-scroll-enabled');
            if (nearSection) showStatic(Math.max(0, currentIndex));
        };
    });

    buttons.forEach((button, index) => {
        button.addEventListener('click', () => {
            startPreloading();
            prepare(index);
            if (!scrollAnimation) {
                showStatic(index);
                return;
            }

            // Saltar a un punto donde el nuevo modelo ya ha entrado por completo.
            const fraction = index === 0 ? 0.015 : (index + transition + 0.025) / layers.length;
            const target = scrollAnimation.start + (scrollAnimation.end - scrollAnimation.start) * fraction;
            if (typeof lenis !== 'undefined' && lenis) {
                lenis.scrollTo(target, {
                    duration: 1.15,
                    easing: t => 1 - Math.pow(1 - t, 4),
                    lock: false
                });
            } else {
                window.scrollTo({ top: target, behavior: 'smooth' });
            }
        });
    });

    if (currentIndex === -1) render(0);
    customElements.whenDefined('model-viewer').then(() => {
        libraryMissing = false;
        layers.forEach(layer => { if (layer.viewer.loaded) ready(layer); });
        updateStatus();
    });
    setTimeout(() => {
        if (!customElements.get('model-viewer')) {
            libraryMissing = true;
            updateStatus();
        }
    }, 10000);
})();

/* =========================================================
   11. TICKETS — PORTADA, ANIMACIONES Y COMPRA SIMULADA
   Añadir al final del main.js compartido.
   ========================================================= */

(() => {

    const pagina = document.querySelector('.tickets-page');

    // Todo el apartado es exclusivo de tickets.html.
    if (!pagina) return;

    const movimientoReducido = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    );

    /* 11.1. GSAP: únicamente las animaciones de Tickets.
       Reutiliza el registro de GSAP/ScrollTrigger del main.js. */

    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {

        const mediaTickets = gsap.matchMedia();

        mediaTickets.add('(prefers-reduced-motion: no-preference)', () => {

            const portada = pagina.querySelector('#tickets-hero');

            if (portada) {

                gsap.timeline({
                    scrollTrigger: {
                        trigger: portada,
                        start: 'top top',

                        end: () =>
                            window.matchMedia('(max-width: 767px)').matches
                                ? '+=75%'
                                : '+=100%',

                        pin: true,
                        scrub: 0.45,
                        invalidateOnRefresh: true
                    }
                })
                .to(portada.querySelector('.cortina-izq'), {
                    xPercent: -100,
                    ease: 'power2.inOut',
                    duration: 1
                }, 0)
                .to(portada.querySelector('.cortina-der'), {
                    xPercent: 100,
                    ease: 'power2.inOut',
                    duration: 1
                }, 0)
                .from(portada.querySelectorAll('.linea-texto'), {
                    yPercent: 110,
                    stagger: 0.12,
                    ease: 'power3.out',
                    duration: 0.6
                }, 0.45);
            }

            // Cabecera de entradas y FAQ: misma animación original.
            [
                ['.tickets-cab', '.tickets-cab-titulo', '.tickets-cab-sub', 0.9],
                ['.faq-cabecera', '.faq-cab-titulo', '.faq-cab-sub', 0.8]
            ].forEach(([selector, titulo, subtitulo, duracion]) => {

                const cabecera = pagina.querySelector(selector);
                if (!cabecera) return;

                const t = cabecera.querySelector(titulo);
                const sub = cabecera.querySelector(subtitulo);
                if (!t || !sub) return;

                gsap.timeline({
                    defaults: { ease: 'power3.out' },
                    scrollTrigger: {
                        trigger: cabecera,
                        start: 'top 85%',
                        toggleActions: 'play none none reverse'
                    }
                })
                .from(t, {
                    yPercent: 110,
                    duration: duracion
                })
                .from(sub, {
                    y: 20,
                    autoAlpha: 0,
                    duration: 0.5
                }, '-=0.4');
            });
        });

        // Alpine conserva su propio acordeón. Recalcular GSAP al
        // abrir/cerrar FAQ, sin modificar ni duplicar el acordeón.
        const faq = pagina.querySelector('#faq');

        if (faq && typeof ResizeObserver !== 'undefined') {

            let espera = 0;

            const observador = new ResizeObserver(() => {

                clearTimeout(espera);

                // Esperar al final de la apertura del acordeón.
                espera = setTimeout(() => {

                    if (!movimientoReducido.matches) {
                        ScrollTrigger.refresh();
                    }
                }, 120);
            });

            observador.observe(faq);
        }
    }

    /* 11.2. Datos y elementos de compra. */

    const GASTOS_POR_ENTRADA = 1.5;
    const MAXIMO_POR_TIPO = 10;

    const formulario = pagina.querySelector('#formulario-compra');
    if (!formulario || formulario.dataset.ticketsIniciado === 'true') return;

    const entradas = [...formulario.querySelectorAll('.entrada')];
    const resumenLista = formulario.querySelector('#resumen-lista');
    const totalEntradasTexto = formulario.querySelector('#total-entradas');
    const subtotalTexto = formulario.querySelector('#subtotal');
    const gastosTexto = formulario.querySelector('#gastos');
    const totalTexto = formulario.querySelector('#total');
    const botonComprar = formulario.querySelector('#boton-comprar');
    const mensaje = formulario.querySelector('#mensaje');
    const campoNombre = formulario.querySelector('#nombre');
    const campoEmail = formulario.querySelector('#email');

    if (!entradas.length || !resumenLista || !totalEntradasTexto ||
        !subtotalTexto || !gastosTexto || !totalTexto ||
        !botonComprar || !mensaje || !campoNombre || !campoEmail) return;

    // Comprobar que todas las tarjetas conservan sus ganchos.
    if (!entradas.every(entrada =>
        entrada.querySelector('.contador__cantidad') &&
        entrada.querySelector('.contador__boton--menos') &&
        entrada.querySelector('.contador__boton--mas') &&
        entrada.querySelector('.entrada__subtotal strong') &&
        Number.isFinite(Number(entrada.dataset.precio))
    )) return;

    formulario.dataset.ticketsIniciado = 'true';

    /* 11.4. Funciones auxiliares. */

    function formatearPrecio(numero) {

        return numero.toFixed(2).replace('.', ',') + ' €';
    }

    function leerCantidad(entrada) {

        const cantidad = Number.parseInt(
            entrada.querySelector('.contador__cantidad').textContent, 10
        );

        return Math.max(0, Math.min(MAXIMO_POR_TIPO,
            Number.isFinite(cantidad) ? cantidad : 0));
    }

    function escribirCantidad(entrada, numero) {

        entrada.querySelector('.contador__cantidad').textContent = numero;
    }

    function borrarMensaje() {

        mensaje.classList.remove(
            'bg-rojo', 'text-blanco', 'bg-verde', 'text-negro'
        );

        mensaje.textContent = '';
    }

    function mostrarMensaje(texto, tipo) {

        borrarMensaje();

        mensaje.classList.add(...(
            tipo === 'error'
                ? ['bg-rojo', 'text-blanco']
                : ['bg-verde', 'text-negro']
        ));

        mensaje.textContent = texto;
    }

    /* 11.5. Cálculo de subtotales y resumen. */

    function actualizarTotal() {

        let totalEntradas = 0;
        let subtotal = 0;

        const fragmento = document.createDocumentFragment();

        entradas.forEach(entrada => {

            const precio = Number(entrada.dataset.precio);
            const nombre = entrada.dataset.nombre;
            const cantidad = leerCantidad(entrada);
            const subtotalEntrada = precio * cantidad;

            escribirCantidad(entrada, cantidad);

            entrada.querySelector('.entrada__subtotal strong').textContent =
                formatearPrecio(subtotalEntrada);

            entrada.querySelector('.contador__boton--menos').disabled =
                cantidad === 0;

            entrada.querySelector('.contador__boton--mas').disabled =
                cantidad === MAXIMO_POR_TIPO;

            entrada.classList.toggle('is-seleccionada', cantidad > 0);

            if (cantidad > 0) {

                const linea = document.createElement('li');
                const texto = document.createElement('span');
                const importe = document.createElement('strong');

                linea.className = 'flex justify-between gap-4 text-[0.95rem]';
                texto.textContent = cantidad + ' × ' + nombre;
                importe.textContent = formatearPrecio(subtotalEntrada);

                linea.append(texto, importe);
                fragmento.appendChild(linea);
            }

            totalEntradas += cantidad;
            subtotal += subtotalEntrada;
        });

        const gastos = totalEntradas * GASTOS_POR_ENTRADA;
        const total = subtotal + gastos;

        if (totalEntradas === 0) {

            const linea = document.createElement('li');
            linea.className =
                'flex justify-between gap-4 text-[0.95rem] text-[#555555] italic';
            linea.textContent = 'No tickets selected yet!';

            fragmento.appendChild(linea);
        }

        resumenLista.replaceChildren(fragmento);

        totalEntradasTexto.textContent = totalEntradas;
        subtotalTexto.textContent = formatearPrecio(subtotal);
        gastosTexto.textContent = formatearPrecio(gastos);
        totalTexto.textContent = formatearPrecio(total);

        botonComprar.disabled = totalEntradas === 0;

        return totalEntradas;
    }

    /* 11.6. Contadores + y −. */

    entradas.forEach(entrada => {

        const menos = entrada.querySelector('.contador__boton--menos');
        const mas = entrada.querySelector('.contador__boton--mas');

        mas.addEventListener('click', () => {

            const cantidad = leerCantidad(entrada);

            if (cantidad < MAXIMO_POR_TIPO) {

                escribirCantidad(entrada, cantidad + 1);
                borrarMensaje();
                actualizarTotal();
            }
        });

        menos.addEventListener('click', () => {

            const cantidad = leerCantidad(entrada);

            if (cantidad > 0) {

                escribirCantidad(entrada, cantidad - 1);
                borrarMensaje();
                actualizarTotal();
            }
        });
    });

    /* 11.7. Validación y confirmación de la compra de demostración. */

    function marcarError(campo, error) {

        campo.classList.toggle('is-error', error);

        if (error) {
            campo.setAttribute('aria-invalid', 'true');
            campo.setAttribute('aria-describedby', 'mensaje');
        } else {
            campo.removeAttribute('aria-invalid');
            campo.removeAttribute('aria-describedby');
        }
    }

    [campoNombre, campoEmail].forEach(campo => {

        campo.addEventListener('input', () => marcarError(campo, false));
    });

    formulario.addEventListener('submit', evento => {

        evento.preventDefault();

        if (actualizarTotal() === 0) {

            mostrarMensaje('Please select at least one ticket.', 'error');
            return;
        }

        const nombre = campoNombre.value.trim();
        const email = campoEmail.value.trim();

        const errorNombre = nombre === '';
        const errorEmail = !campoEmail.validity.valid ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

        marcarError(campoNombre, errorNombre);
        marcarError(campoEmail, errorEmail);

        if (errorNombre || errorEmail) {

            mostrarMensaje(
                'Please double-check your name and email before purchasing.',
                'error'
            );

            (errorNombre ? campoNombre : campoEmail).focus();
            return;
        }

        // Prototipo académico: no se efectúa ningún cobro real.
        mostrarMensaje(
            'Yay! Demo order complete, ' + nombre +
            '. Total: ' + totalTexto.textContent +
            '. No payment was made.',
            'ok'
        );

        entradas.forEach(entrada => escribirCantidad(entrada, 0));

        campoNombre.value = '';
        campoEmail.value = '';

        actualizarTotal();
    });

    actualizarTotal();

})();

/* =========================================================
   12. MODO CLARO / OSCURO (SOL / LUNA)
   ========================================================= */
(() => {
  const STORAGE_KEY = "tuttifrutti-tema";
  const root = document.documentElement;
  const botonesTema = [...document.querySelectorAll("[data-theme-toggle]")];
  if (!botonesTema.length) return;

  function aplicarTema(tema, guardar = true) {
    const esOscuro = tema === "dark";
    if (esOscuro) {
      root.dataset.theme = "dark";
    } else {
      delete root.dataset.theme;
    }

    botonesTema.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(esOscuro));
      btn.setAttribute(
        "aria-label",
        esOscuro ? "Activar modo claro" : "Activar modo oscuro"
      );
    });

    if (guardar) {
      try {
        localStorage.setItem(STORAGE_KEY, esOscuro ? "dark" : "light");
      } catch (e) {}
    }

    // Refresca el shader estático de playlist si está montado
    window.dispatchEvent(new CustomEvent("tuttifrutti:themechange", { detail: { dark: esOscuro } }));
  }

  let inicial = "light";
  try {
    const guardado = localStorage.getItem(STORAGE_KEY);
    if (guardado === "dark" || guardado === "light") {
      inicial = guardado;
    } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
      inicial = "dark";
    }
  } catch (e) {}

  aplicarTema(inicial, false);

  botonesTema.forEach((btn) => {
    btn.addEventListener("click", () => {
      const siguiente = root.dataset.theme === "dark" ? "light" : "dark";
      aplicarTema(siguiente, true);
    });
  });
})();