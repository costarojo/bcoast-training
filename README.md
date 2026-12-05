# Bcoast Training - Web para Entrenador Personal de Atletismo

Sitio web moderno, limpio y totalmente responsivo desarrollado para el proyecto del módulo **DAW (Despregamento de Aplicacións Web)**.

---

## 🏃 Sobre el Proyecto

**Bcoast Training** es una plataforma web creada para un entrenador personal de atletismo y running (Borja Costa). Su objetivo es presentar los servicios de entrenamiento individualizado, ofrecer una herramienta interactiva para corredores (calculadora de ritmos y tiempos) y facilitar la captación y registro de nuevos atletas mediante un formulario dinámico.

---

## 🚀 Tecnologías Utilizadas

- **HTML5 Semántico**:
  - Estructuración con etiquetas estándar: `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`, `<form>`, `<table>`.
  - Formularios con validación nativa (`required`, `type="email"`, `type="tel"`, `min`, `max`, etc.).
  - Iconos vectoriales SVG optimizados y accesibles.

- **CSS3 Moderno**:
  - Diseño responsivo adaptado a dispositivos móviles, tablets y ordenadores de escritorio (Mobile First / Responsive Design).
  - Variables CSS (`:root`) para una paleta cromática deportiva consistente y fácil mantenimiento.
  - Maquetación avanzada combinando **CSS Grid** y **Flexbox**.
  - Tipografías modernas cargadas mediante Google Fonts (*Outfit* y *Plus Jakarta Sans*).
  - Microinteracciones, sombras suaves y transiciones limpias.

- **JavaScript Puro (Vanilla JS ES6+)**:
  - **Módulo de Calculadora de Atletismo (`js/calculator.js`)**:
    - **Modo 1 (Tiempo a Ritmo)**: Calcula el ritmo necesario en min/km, velocidad media en km/h, ritmo por milla y genera dinámicamente una tabla de tiempos de paso parciales para 5K, 10K, Media Maratón (21.0975 km), Maratón (42.195 km) o distancia personalizada.
    - **Modo 2 (Ritmo a Tiempos)**: Calcula simultáneamente las marcas estimadas en las 4 distancias oficiales a partir de un ritmo por kilómetro, con botones de ritmos predefinidos rápidos.
    - Cálculos en tiempo real al modificar los valores de entrada.
  - **Módulo Principal y Formulario (`js/main.js`)**:
    - Menú de navegación responsive con animación hamburguesa.
    - Scroll spy para iluminar la sección activa en el menú al desplazarse.
    - Validación client-side de formularios (nombre, email con RegExp, teléfono, selección de objetivo y aceptación de términos).
    - Feedback interactivo con estado de carga (spinner) y confirmación dinámica con resumen de la inscripción sin recargar la página.
  - **Módulo de Suscripciones (`js/subscription.js`)**:
    - Conmutador mensual / trimestral (con descuento del 15%) en `servicios.html`.
    - Flujo de alta y pre-checkout en `suscripcion.html` con resumen en tiempo real, preselección por URL (`?plan=...&ciclo=...&objetivo=...`), validación de formulario y punto de enlace `PAYMENT_GATEWAY_CONFIG` / `window.BcoastCheckout.initiatePayment()` preparado para conectar Stripe, Redsys o PayPal.

---

## 📁 Estructura del Proyecto

```text
proyecto/
├── css/
│   └── style.css          # Estilos generales, layout, responsive y componentes
├── imagenes/              # Recursos gráficos de atletismo y perfil
├── js/
│   ├── calculator.js      # Lógica matemática de tiempos, ritmos y tabla de pasos
│   ├── main.js            # Navegación móvil, validaciones y control del formulario
│   └── subscription.js    # Gestión de planes, tarifas y pre-checkout para pasarela
├── index.html             # Página de inicio
├── quien-soy.html         # Información del entrenador
├── servicios.html         # Programas deportivos y tarifas de suscripción
├── calculadora.html       # Calculadora de tiempos y ritmos
├── testimonios.html       # Experiencias y resultados reales de atletas
├── suscripcion.html       # Suscripción online y pre-checkout
├── registro.html          # Formulario de consulta / inscripción
└── README.md              # Documentación técnica del proyecto
```
💻 Cómo Visualizarlo
Abrir directamente el archivo index.html en cualquier navegador web moderno (Google Chrome, Mozilla Firefox, Microsoft Edge, Safari).

O bien desplegarlo mediante cualquier servidor local (como Live Server en VSCode, http-server en Node, o servidores Apache/Nginx).

## 🤝 Colaboradores
Borja Costa: https://github.com/Bcoast84
