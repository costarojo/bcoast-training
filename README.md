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

---

## 📁 Estructura del Proyecto

```text
proyecto/
├── css/
│   └── style.css          # Estilos generales, layout, responsive y componentes
├── js/
│   ├── calculator.js      # Lógica matemática de tiempos, ritmos y tabla de pasos
│   └── main.js            # Navegación móvil, validaciones y control del formulario
├── index.html             # Estructura principal de la web
└── README.md              # Documentación técnica del proyecto
💻 Cómo Visualizarlo
Abrir directamente el archivo index.html en cualquier navegador web moderno (Google Chrome, Mozilla Firefox, Microsoft Edge, Safari).

O bien desplegarlo mediante cualquier servidor local (como Live Server en VSCode, http-server en Node, o servidores Apache/Nginx).

## 🤝 Colaboradores
Borja Costa: https://github.com/Bcoast84
