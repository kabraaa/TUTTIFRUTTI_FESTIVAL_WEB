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

Promise.all(
  fuentesTitulo.map((f) => document.fonts.load(`${f.peso} 100px "${f.familia}"`))
).then(() => {
  ajustarTitulo();
  ScrollTrigger.refresh();
  if (!reducirMovimiento) setInterval(siguienteFuente, 400);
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


  /* 6.2 · LINEUP: scroll horizontal fijado (no se sigue hasta ver los 3) */
  const pistaArtistas = document.querySelector(".artistas-pista");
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


  /* 6.3 · MERCH: el fondo se desplaza en horizontal y la camiseta se queda */
  const botonMerch = document.querySelector(".merch-boton");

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