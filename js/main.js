/**
 * BCOAST TRAINING - LÓGICA PRINCIPAL Y FORMULARIO DE REGISTRO
 * Controla la navegación responsiva, validaciones del formulario,
 * interacción con el usuario y experiencia general.
 */

document.addEventListener('DOMContentLoaded', () => {

  /* --------------------------------------------------------------------------
     1. AÑO ACTUAL EN EL FOOTER
     -------------------------------------------------------------------------- */
  const currentYearSpan = document.getElementById('currentYear');
  if (currentYearSpan) {
    currentYearSpan.textContent = new Date().getFullYear();
  }

  /* --------------------------------------------------------------------------
     2. MENÚ RESPONSIVO (MÓVIL)
     -------------------------------------------------------------------------- */
  const mobileNavToggle = document.getElementById('mobileNavToggle');
  const mainNav = document.getElementById('mainNav');
  const navList = mainNav ? mainNav.querySelector('.nav-list') : null;
  const navLinks = document.querySelectorAll('.nav-link');

  if (mobileNavToggle && navList) {
    mobileNavToggle.addEventListener('click', () => {
      const isExpanded = mobileNavToggle.getAttribute('aria-expanded') === 'true';
      mobileNavToggle.setAttribute('aria-expanded', !isExpanded);
      mobileNavToggle.classList.toggle('open');
      navList.classList.toggle('open');
    });

    // Cerrar menú móvil al hacer click en cualquier enlace
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileNavToggle.setAttribute('aria-expanded', 'false');
        mobileNavToggle.classList.remove('open');
        navList.classList.remove('open');
      });
    });
  }

  /* --------------------------------------------------------------------------
     3. DESTACAR ENLACE ACTIVO SEGÚN DESPLAZAMIENTO (SCROLL SPY)
     -------------------------------------------------------------------------- */
  const sections = document.querySelectorAll('section[id]');

  function updateActiveNavLink() {
    const scrollY = window.pageYOffset;

    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 120;
      const sectionId = current.getAttribute('id');
      const navLink = document.querySelector(`.nav-link[href*="${sectionId}"]`);

      if (navLink) {
        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          navLink.classList.add('active');
        } else {
          navLink.classList.remove('active');
        }
      }
    });
  }

  if (sections.length > 2) {
    window.addEventListener('scroll', updateActiveNavLink);
  }

  /* --------------------------------------------------------------------------
     4. FORMULARIO DE REGISTRO Y VALIDACIÓN JS
     -------------------------------------------------------------------------- */
  const regForm = document.getElementById('registrationForm');
  const formSuccessMessage = document.getElementById('formSuccessMessage');
  const btnNewRegistration = document.getElementById('btnNewRegistration');
  const btnSubmitRegister = document.getElementById('btnSubmitRegister');
  const submitSpinner = document.getElementById('submitSpinner');

  // Campos
  const regName = document.getElementById('regName');
  const regEmail = document.getElementById('regEmail');
  const regPhone = document.getElementById('regPhone');
  const regDistance = document.getElementById('regDistance');
  const regLevel = document.getElementById('regLevel');
  const regDays = document.getElementById('regDays');
  const regCurrentTime = document.getElementById('regCurrentTime');
  const regNotes = document.getElementById('regNotes');
  const regTerms = document.getElementById('regTerms');

  // Contenedores de error
  const errorName = document.getElementById('errorName');
  const errorEmail = document.getElementById('errorEmail');
  const errorPhone = document.getElementById('errorPhone');
  const errorDistance = document.getElementById('errorDistance');
  const errorTerms = document.getElementById('errorTerms');

  // Funciones de validación
  function validateField(inputElement, errorElement, isValid, message) {
    const parentField = inputElement.closest('.form-field');
    if (!isValid) {
      if (parentField) parentField.classList.add('has-error');
      if (errorElement) {
        if (message) errorElement.textContent = message;
        errorElement.style.display = 'block';
      }
      return false;
    } else {
      if (parentField) parentField.classList.remove('has-error');
      if (errorElement) errorElement.style.display = 'none';
      return true;
    }
  }

  function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
  }

  function isValidPhone(phone) {
    // Al menos 9 dígitos y caracteres típicos de teléfono (+, espacios, guiones)
    const cleaned = phone.replace(/[\s\-\+\(\)]/g, '');
    return cleaned.length >= 9 && !isNaN(cleaned);
  }

  // Validación individual en tiempo real (blur e input)
  if (regName) {
    regName.addEventListener('blur', () => {
      validateField(regName, errorName, regName.value.trim().length >= 3, 'Por favor, introduce tu nombre completo (mínimo 3 letras).');
    });
    regName.addEventListener('input', () => {
      if (regName.closest('.form-field').classList.contains('has-error')) {
        validateField(regName, errorName, regName.value.trim().length >= 3);
      }
    });
  }

  if (regEmail) {
    regEmail.addEventListener('blur', () => {
      validateField(regEmail, errorEmail, isValidEmail(regEmail.value.trim()), 'Introduce una dirección de correo válida.');
    });
    regEmail.addEventListener('input', () => {
      if (regEmail.closest('.form-field').classList.contains('has-error')) {
        validateField(regEmail, errorEmail, isValidEmail(regEmail.value.trim()));
      }
    });
  }

  if (regPhone) {
    regPhone.addEventListener('blur', () => {
      validateField(regPhone, errorPhone, isValidPhone(regPhone.value.trim()), 'Introduce un número de teléfono válido (mínimo 9 dígitos).');
    });
    regPhone.addEventListener('input', () => {
      if (regPhone.closest('.form-field').classList.contains('has-error')) {
        validateField(regPhone, errorPhone, isValidPhone(regPhone.value.trim()));
      }
    });
  }

  if (regDistance) {
    regDistance.addEventListener('change', () => {
      validateField(regDistance, errorDistance, regDistance.value !== '', 'Por favor, selecciona una distancia u objetivo principal.');
    });
  }

  if (regTerms) {
    regTerms.addEventListener('change', () => {
      validateField(regTerms, errorTerms, regTerms.checked, 'Debes aceptar la política de privacidad para continuar.');
    });
  }

  // Envío del Formulario
  if (regForm) {
    regForm.addEventListener('submit', (e) => {
      e.preventDefault();

      // Validar todos los campos obligatorios
      const isNameValid = validateField(regName, errorName, regName.value.trim().length >= 3, 'Por favor, introduce tu nombre completo.');
      const isEmailValid = validateField(regEmail, errorEmail, isValidEmail(regEmail.value.trim()), 'Introduce una dirección de correo válida.');
      const isPhoneValid = validateField(regPhone, errorPhone, isValidPhone(regPhone.value.trim()), 'Introduce un número de teléfono válido.');
      const isDistValid = validateField(regDistance, errorDistance, regDistance.value !== '', 'Por favor, selecciona un objetivo principal.');
      const isTermsValid = validateField(regTerms, errorTerms, regTerms.checked, 'Debes aceptar la política de privacidad para continuar.');

      if (!isNameValid || !isEmailValid || !isPhoneValid || !isDistValid || !isTermsValid) {
        // Enfocar el primer campo con error
        const firstError = regForm.querySelector('.has-error input, .has-error select');
        if (firstError) {
          firstError.focus();
        }
        return;
      }

      // Simulación de envío asíncrono
      btnSubmitRegister.disabled = true;
      if (submitSpinner) submitSpinner.classList.remove('hidden');

      setTimeout(() => {
        // Mapear nombre legible del objetivo
        const distanceText = regDistance.options[regDistance.selectedIndex].text;
        const levelText = regLevel.options[regLevel.selectedIndex].text;
        const daysText = regDays.options[regDays.selectedIndex].text;

        // Mostrar datos en el cuadro de éxito
        const successUserName = document.getElementById('successUserName');
        const successUserGoal = document.getElementById('successUserGoal');
        const successDetailsBox = document.getElementById('successDetailsBox');

        if (successUserName) successUserName.textContent = regName.value.trim();
        if (successUserGoal) successUserGoal.textContent = distanceText;

        if (successDetailsBox) {
          successDetailsBox.innerHTML = `
            <p><strong>Atleta:</strong> ${regName.value.trim()}</p>
            <p><strong>Email de contacto:</strong> ${regEmail.value.trim()}</p>
            <p><strong>Teléfono / WhatsApp:</strong> ${regPhone.value.trim()}</p>
            <p><strong>Objetivo:</strong> ${distanceText}</p>
            <p><strong>Nivel actual:</strong> ${levelText}</p>
            <p><strong>Disponibilidad semanal:</strong> ${daysText}</p>
            ${regCurrentTime.value.trim() ? `<p><strong>Marca actual:</strong> ${regCurrentTime.value.trim()}</p>` : ''}
            ${regNotes.value.trim() ? `<p><strong>Comentarios:</strong> <em>«${regNotes.value.trim()}»</em></p>` : ''}
          `;
        }

        // Ocultar formulario y mostrar mensaje de confirmación
        regForm.classList.add('hidden');
        formSuccessMessage.classList.remove('hidden');

        // Scroll suave al mensaje de éxito
        formSuccessMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });

        // Restaurar estado del botón
        btnSubmitRegister.disabled = false;
        if (submitSpinner) submitSpinner.classList.add('hidden');
      }, 750);
    });
  }

  // Botón para realizar otra consulta
  if (btnNewRegistration) {
    btnNewRegistration.addEventListener('click', () => {
      regForm.reset();
      // Limpiar clases de error
      regForm.querySelectorAll('.form-field').forEach(field => {
        field.classList.remove('has-error');
      });
      formSuccessMessage.classList.add('hidden');
      regForm.classList.remove('hidden');
      regName.focus();
    });
  }

});
