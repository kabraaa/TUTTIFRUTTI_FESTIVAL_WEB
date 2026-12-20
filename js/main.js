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
   8. TUTTIFRUTTI FESTIVAL
   PÁGINA MERCH
   ========================================================= */

if (document.querySelector("[data-merch-page]")) {


    /* -----------------------------------------------------
       8.1 · CATÁLOGO DE CAMISETAS
       ----------------------------------------------------- */

    const productos = {

        1: {

            nombre: "Day 01 Tee",

            lineup:
                "Becky G · ADÉLA · Gorillaz · Calvin Harris · BTS",

            blanca: "TUTTIFRUTTI_camiseta_DIA1_BLANCA",

            negra: "TUTTIFRUTTI_camiseta_DIA1_NEGRA",

            vistas: {

                blanca: "TUTTIFRUTTI_camiseta_3D_V4",

                negra: "TUTTIFRUTTI_camiseta_DIA1_NEGRA"

            }

        },


        2: {

            nombre: "Day 02 Tee",

            lineup:
                "Karol G · Lisa · Tyla · Twenty One Pilots · Bruno Mars",

            blanca: "TUTTIFRUTTI_camiseta_DIA2_BLANCA",

            negra: "TUTTIFRUTTI_camiseta_DIA2_NEGRA",

            vistas: {

                blanca: "TUTTIFRUTTI_camiseta_DIA2_FINAL",

                negra: "TUTTIFRUTTI_camiseta_DIA2_NEGRA"

            }

        },


        3: {

            nombre: "Day 03 Tee",

            lineup:
                "Harry Styles · Sabrina Carpenter · Doja Cat · Dua Lipa · Pit Bull",

            blanca: "TUTTIFRUTTI_camiseta_DIA3_BLANCA",

            negra: "TUTTIFRUTTI_camiseta_DIA3_NEGRA",

            vistas: {

                blanca: "TUTTIFRUTTI_camiseta_DIA3_FINAL",

                negra: "TUTTIFRUTTI_camiseta_DIA3_NEGRA"

            }

        }

    };


    /* -----------------------------------------------------
       8.2 · ELEMENTOS DEL HTML
       ----------------------------------------------------- */

    const visor = document.querySelector("#visor-merch");

    const nombre = document.querySelector("#merch-nombre");

    const lineup = document.querySelector("#merch-lineup");

    const nombreColor =
        document.querySelector("#merch-color-nombre");

    const pantallaCarga =
        document.querySelector("#merch-carga");

    const spinner =
        document.querySelector("#merch-spinner");

    const textoCarga =
        document.querySelector("#merch-carga-texto");

    const progreso =
        document.querySelector("#merch-progreso");

    const porcentaje =
        document.querySelector("#merch-porcentaje");

    const reintentar =
        document.querySelector("#merch-reintentar");

    const botonGirar =
        document.querySelector("#merch-girar");

    const mensaje =
        document.querySelector("#merch-mensaje");

    const botonesDia =
        document.querySelectorAll("[data-dia]");

    const botonesColor =
        document.querySelectorAll("[data-color]");

    const botonesTalla =
        document.querySelectorAll("[data-talla]");

    const botonesCamara =
        document.querySelectorAll("[data-merch-camera]");

    const pantallaGrande =
        window.matchMedia("(min-width: 1024px)");


    /* -----------------------------------------------------
       8.3 · ESTADO ACTUAL DE LA COLECCIÓN
       ----------------------------------------------------- */

    let diaActual = 1;

    let colorActual = "blanca";

    let tallaActual = null;

    let modeloCargado = false;

    let giroAutomatico = false;

    const coloresCatalogo = {

        1: "blanca",
        2: "blanca",
        3: "blanca"

    };


    /* -----------------------------------------------------
       8.4 · CONFIGURACIÓN DE LA CÁMARA
       ----------------------------------------------------- */

    function posicionCamara(angulo = 0, inmediata = false) {

        // En escritorio conservamos la distancia original.
        // En móvil utilizamos distancia automática.

        const distancia = pantallaGrande.matches

            ? "1.649m"

            : "auto";


        visor.setAttribute(
            "camera-orbit",
            `${angulo}deg 75deg ${distancia}`
        );


        if (
            inmediata &&
            typeof visor.jumpCameraToGoal === "function"
        ) {

            visor.jumpCameraToGoal();

        }

    }


    pantallaGrande.addEventListener("change", () => {

        posicionCamara(0, true);

    });


    // Ajusta la cámara antes de que cargue el primer modelo.

    posicionCamara();


    /* -----------------------------------------------------
       8.5 · PANTALLA DE CARGA PERSONALIZADA
       ----------------------------------------------------- */

    function activarControles(estado) {

        botonesCamara.forEach((boton) => {

            boton.disabled = !estado;

        });

    }


    function mostrarCarga() {

        modeloCargado = false;

        activarControles(false);

        pantallaCarga.hidden = false;

        spinner.hidden = false;

        progreso.hidden = false;

        porcentaje.hidden = false;

        reintentar.hidden = true;

        progreso.value = 0;

        porcentaje.textContent = "0%";

        textoCarga.textContent =
            "Loading the experience...";

    }


    /* Progreso real de Model Viewer */

    visor.addEventListener("progress", (evento) => {

        const valor = Math.round(
            evento.detail.totalProgress * 100
        );

        progreso.value = valor;

        porcentaje.textContent = valor + "%";

    });


    /* Cuando ha terminado de cargar el GLB */

    visor.addEventListener("load", () => {

        modeloCargado = true;

        progreso.value = 100;

        porcentaje.textContent = "100%";

        pantallaCarga.hidden = true;

        activarControles(true);

        posicionCamara(0, true);

    });


    /* Gestión de errores */

    function mostrarError() {

        modeloCargado = false;

        activarControles(false);

        pantallaCarga.hidden = false;

        spinner.hidden = true;

        progreso.hidden = true;

        porcentaje.hidden = true;

        textoCarga.textContent =
            "The 3D model could not be loaded.";

        reintentar.hidden = false;

    }


    visor.addEventListener("error", mostrarError);


    // Detecta si la librería no ha conseguido cargarse.

    setTimeout(() => {

        if (!customElements.get("model-viewer")) {

            mostrarError();

        }

    }, 15000);


    /* Botón para volver a intentar cargar el modelo */

    reintentar.addEventListener("click", () => {

        if (!customElements.get("model-viewer")) {

            window.location.reload();

            return;

        }

        mostrarCarga();

        const archivo = productos[diaActual][colorActual];

        visor.setAttribute(
            "src",
            `media/models/${archivo}.glb?retry=${Date.now()}`
        );

    });


    /* -----------------------------------------------------
       8.6 · CAMBIO DE CAMISETA
       ----------------------------------------------------- */

    function actualizarProducto() {

        const producto = productos[diaActual];

        const archivo = producto[colorActual];

        const ruta = `media/models/${archivo}.glb`;


        /* Actualizamos la ficha */

        nombre.textContent = producto.nombre;

        lineup.textContent = producto.lineup;

        nombreColor.textContent = colorActual === "blanca"

            ? "White"

            : "Black";


        visor.setAttribute(
            "alt",
            `${producto.nombre}, camiseta ${colorActual} de Tuttifrutti`
        );


        /* Cambiamos de archivo GLB */

        if (visor.getAttribute("src") !== ruta) {

            detenerGiro();

            mostrarCarga();

            visor.setAttribute("src", ruta);

        }


        /* Día activo */

        botonesDia.forEach((boton) => {

            boton.setAttribute(
                "aria-pressed",
                String(
                    Number(boton.dataset.dia) === diaActual
                )
            );

        });


        /* Color activo */

        botonesColor.forEach((boton) => {

            boton.setAttribute(
                "aria-pressed",
                String(
                    boton.dataset.color === colorActual
                )
            );

        });


        mensaje.textContent = "";

    }


    /* -----------------------------------------------------
       8.7 · SELECTOR DE DÍAS
       ----------------------------------------------------- */

    botonesDia.forEach((boton) => {

        boton.addEventListener("click", () => {

            diaActual = Number(boton.dataset.dia);

            actualizarProducto();

        });

    });


    /* -----------------------------------------------------
       8.8 · SELECTOR DE COLOR
       ----------------------------------------------------- */

    botonesColor.forEach((boton) => {

        boton.addEventListener("click", () => {

            colorActual = boton.dataset.color;

            actualizarProducto();

        });

    });


    /* -----------------------------------------------------
       8.9 · CONTROL DE VISTAS Y ROTACIÓN 360
       ----------------------------------------------------- */

    function detenerGiro() {

        giroAutomatico = false;

        visor.removeAttribute("auto-rotate");

        botonGirar.setAttribute(
            "aria-pressed",
            "false"
        );

        botonGirar.textContent =
            "360° Auto rotate";

    }


    /* Vistas frontal y posterior */

    document.querySelectorAll("[data-vista]")
        .forEach((boton) => {

            boton.addEventListener("click", () => {

                if (!modeloCargado) return;

                detenerGiro();

                const vista = boton.dataset.vista;

                if (vista === "front") {

                    posicionCamara(
                        0,
                        reducirMovimiento
                    );

                } else {

                    posicionCamara(
                        180,
                        reducirMovimiento
                    );

                }

            });

        });


    /* Rotación automática */

    botonGirar.addEventListener("click", () => {

        if (!modeloCargado || reducirMovimiento) return;

        if (giroAutomatico) {

            detenerGiro();

            return;

        }

        giroAutomatico = true;

        visor.setAttribute("auto-rotate", "");

        visor.setAttribute(
            "rotation-per-second",
            "20deg"
        );

        botonGirar.setAttribute(
            "aria-pressed",
            "true"
        );

        botonGirar.textContent =
            "Pause rotation";

    });


    /* Detiene la rotación al arrastrar manualmente */

    visor.addEventListener("pointerdown", detenerGiro);


    /* Movimiento reducido */

    const preferenciaMovimiento = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    function ajustarMovimiento() {

        botonGirar.hidden =
            preferenciaMovimiento.matches;

        if (preferenciaMovimiento.matches) {

            detenerGiro();

        }

    }

    ajustarMovimiento();

    preferenciaMovimiento.addEventListener(
        "change",
        ajustarMovimiento
    );


    /* -----------------------------------------------------
       8.10 · SELECCIÓN DE TALLAS
       ----------------------------------------------------- */

    botonesTalla.forEach((boton) => {

        boton.addEventListener("click", () => {

            tallaActual = boton.dataset.talla;

            botonesTalla.forEach((elemento) => {

                elemento.setAttribute(
                    "aria-pressed",
                    String(
                        elemento.dataset.talla === tallaActual
                    )
                );

            });

            mensaje.textContent = "";

        });

    });


    /* -----------------------------------------------------
       8.11 · TARJETAS DEL CATÁLOGO
       ----------------------------------------------------- */

    const botonesVariantes =
        document.querySelectorAll("[data-producto-color]");


    botonesVariantes.forEach((boton) => {

        boton.addEventListener("click", () => {

            const dia = Number(
                boton.dataset.productoColor
            );

            const variante =
                boton.dataset.variante;


            coloresCatalogo[dia] = variante;


            /* Nombre del PNG, no del GLB */

            const archivo =
                productos[dia].vistas[variante];


            const miniatura = document.querySelector(
                `[data-miniatura="${dia}"]`
            );


            const rutaImagen = new URL(
                `media/merch/${archivo}_vistas.png`,
                document.baseURI
            ).href;


            miniatura.style.backgroundImage =
                `url("${rutaImagen}")`;


            botonesVariantes.forEach((elemento) => {

                if (
                    Number(elemento.dataset.productoColor) === dia
                ) {

                    elemento.setAttribute(
                        "aria-pressed",
                        String(
                            elemento.dataset.variante === variante
                        )
                    );

                }

            });

        });

    });


    /* Abrir el producto seleccionado en el visor 3D */

    document.querySelectorAll("[data-producto]")
        .forEach((boton) => {

            boton.addEventListener("click", () => {

                diaActual = Number(
                    boton.dataset.producto
                );

                colorActual =
                    coloresCatalogo[diaActual];

                actualizarProducto();


                lenis.scrollTo("#coleccion", {

                    immediate: reducirMovimiento

                });

            });

        });


    /* -----------------------------------------------------
       8.12 · BOLSA DE COMPRA DEMOSTRATIVA
       ----------------------------------------------------- */

    let bolsa = [];


    /* Recuperar la bolsa del navegador */

    try {

        const contenido = JSON.parse(
            localStorage.getItem("tuttifrutti-bolsa")
        );

        if (Array.isArray(contenido)) {

            bolsa = contenido.filter((item) => (

                item &&

                productos[item.dia] &&

                ["blanca", "negra"].includes(item.color) &&

                ["XS", "S", "M", "L", "XL"].includes(item.talla)

            ));

        }

    } catch (error) {

        bolsa = [];

    }


    function actualizarBolsa() {

        const lista =
            document.querySelector("#merch-bolsa");

        const cantidad =
            document.querySelector("#merch-cantidad");


        cantidad.textContent = bolsa.length;

        lista.replaceChildren();


        /* Bolsa vacía */

        if (bolsa.length === 0) {

            const vacio = document.createElement("li");

            vacio.textContent = "Your bag is empty.";

            lista.appendChild(vacio);

        }


        /* Productos añadidos */

        bolsa.forEach((item, indice) => {

            const fila = document.createElement("li");

            fila.className =
                "flex items-center justify-between gap-4";


            const texto = document.createElement("span");

            const color = item.color === "blanca"

                ? "White"

                : "Black";


            texto.textContent =
                `Day 0${item.dia} Tee · ${color} · ${item.talla}`;


            const eliminar =
                document.createElement("button");

            eliminar.type = "button";

            eliminar.textContent = "Remove";

            eliminar.className = "underline text-xs";

            eliminar.setAttribute(
                "aria-label",
                `Remove ${texto.textContent}`
            );


            eliminar.addEventListener("click", () => {

                bolsa.splice(indice, 1);

                actualizarBolsa();

            });


            fila.append(texto, eliminar);

            lista.appendChild(fila);

        });


        /* Guardar la bolsa */

        try {

            localStorage.setItem(

                "tuttifrutti-bolsa",

                JSON.stringify(bolsa)

            );

        } catch (error) {

            // La bolsa sigue funcionando durante la sesión
            // aunque no se pueda guardar en el navegador.

        }

    }


    /* Añadir camiseta a la bolsa */

    document.querySelector("#merch-anadir")
        .addEventListener("click", () => {

            if (!tallaActual) {

                mensaje.textContent =
                    "Please select your size.";

                return;

            }


            bolsa.push({

                dia: diaActual,

                color: colorActual,

                talla: tallaActual

            });


            actualizarBolsa();


            mensaje.textContent =
                "Your festival tee has been added to the bag.";

        });


    actualizarBolsa();


    /* =====================================================
       8.13 · GSAP + SCROLLTRIGGER
       ===================================================== */

    const mmMerch = gsap.matchMedia();


    /* -----------------------------------------------------
       TIMELINE, PIN Y SCRUB

       Solo en pantallas grandes:
       la portada permanece fija mientras el usuario baja.
       ----------------------------------------------------- */

    mmMerch.add(

        "(min-width: 1024px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)",

        () => {

            const portada = document.querySelector(
                ".merch-portada"
            );


            const timelineMerch = gsap.timeline({

                scrollTrigger: {

                    trigger: portada,

                    start: "top top",

                    end: "+=70%",

                    pin: true,

                    scrub: 1,

                    invalidateOnRefresh: true

                }

            });


            timelineMerch

                .to(".merch-portada", {

                    backgroundColor: "#3DCC3D",

                    ease: "none"

                }, 0)


                .to(".merch-portada-imagen", {

                    scale: 1.05,

                    rotation: -3,

                    ease: "none"

                }, 0)


                .to(".merch-linea", {

                    x: -12,

                    stagger: .08,

                    ease: "none"

                }, 0);

        }

    );


    /* -----------------------------------------------------
       8.14 · ENTRADAS AL HACER SCROLL
       TOGGLE ACTIONS
       ----------------------------------------------------- */

    mmMerch.add(

        "(prefers-reduced-motion: no-preference)",

        () => {

            gsap.utils.toArray(".merch-revelar")
                .forEach((elemento) => {

                    gsap.from(elemento, {

                        y: 45,

                        autoAlpha: 0,

                        duration: .85,

                        ease: "power3.out",

                        scrollTrigger: {

                            trigger: elemento,

                            start: "top 88%",

                            toggleActions:
                                "play none none reverse"

                        }

                    });

                });

        }

    );


}
