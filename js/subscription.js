/**
 * BCOAST TRAINING - MÓDULO DE SUSCRIPCIONES Y PRE-CHECKOUT
 * Gestiona la selección de planes, cálculo de tarifas (mensual/trimestral),
 * validación de datos del atleta y preparación del payload para una
 * futura pasarela de pago segura (Stripe / Redsys / PayPal).
 */

/* ==========================================================================
   CONFIGURACIÓN DE PLANES Y PASARELA DE PAGO
   ========================================================================== */
const SUBSCRIPTION_PLANS = {
  base: {
    id: 'base',
    name: 'Plan Base',
    badge: 'Iniciación & 5K/10K',
    tagline: 'Ideal para empezar con estructura y constancia.',
    monthlyPrice: 39,
    quarterlyDiscountRate: 0.15, // 15% de descuento al pagar el trimestre
    features: [
      'Planificación mensual personalizada (5K / 10K)',
      'Ajustes quincenales según tu evolución',
      'Acceso a plataforma de seguimiento',
      'Soporte directo por correo electrónico'
    ]
  },
  rendimiento: {
    id: 'rendimiento',
    name: 'Plan Rendimiento',
    badge: 'Más Popular',
    tagline: 'Seguimiento semanal completo para mejorar tus marcas.',
    monthlyPrice: 59,
    quarterlyDiscountRate: 0.15,
    features: [
      'Planificación semanal en TrainingPeaks o PDF',
      'Ajustes ilimitados según sensaciones y carga',
      'Análisis biomecánico en vídeo de tu técnica',
      'Pautas de fuerza funcional y nutrición en carrera',
      'Contacto directo por WhatsApp con el entrenador'
    ]
  },
  elite: {
    id: 'elite',
    name: 'Plan Élite & Oposiciones',
    badge: 'Alto Rendimiento',
    tagline: 'Control diario y máximo detalle para objetivos exigentes.',
    monthlyPrice: 89,
    quarterlyDiscountRate: 0.15,
    features: [
      'Revisión diaria de métricas (ritmo, pulso, potencia)',
      'Videollamada semanal o sesión presencial en pista',
      'Test cronometrados periódicos y baremos oficiales',
      'Estrategia integral para Maratón u Oposiciones',
      'Soporte prioritario 7 días a la semana'
    ]
  }
};

/**
 * CONFIGURACIÓN PARA CONECTAR LA PASARELA DE PAGO REAL EN EL FUTURO.
 * Cuando estés listo para cobrar online:
 * 1. Cambia `enabled` a `true`.
 * 2. Configura tu `provider` ('stripe', 'redsys' o 'custom-api').
 * 3. Indica tu `checkoutEndpoint` (backend que crea la sesión de pago)
 *    o tus `paymentLinks` directos si usas Stripe Payment Links.
 */
const PAYMENT_GATEWAY_CONFIG = {
  enabled: false,
  provider: 'stripe', // 'stripe' | 'redsys' | 'paypal' | 'custom-api'
  checkoutEndpoint: '/api/payments/create-checkout-session',
  currency: 'EUR',
  // Ejemplo opcional de Stripe Payment Links por plan y ciclo:
  paymentLinks: {
    base_mensual: '',
    base_trimestral: '',
    rendimiento_mensual: '',
    rendimiento_trimestral: '',
    elite_mensual: '',
    elite_trimestral: ''
  }
};

/* ==========================================================================
   UTILIDADES DE CÁLCULO DE PRECIOS Y FORMATO
   ========================================================================== */
function calculatePlanPricing(planId, cycle) {
  const plan = SUBSCRIPTION_PLANS[planId] || SUBSCRIPTION_PLANS.rendimiento;
  const months = cycle === 'trimestral' ? 3 : 1;
  const baseSubtotal = plan.monthlyPrice * months;
  const discountAmount = cycle === 'trimestral'
    ? Math.round(baseSubtotal * plan.quarterlyDiscountRate * 100) / 100
    : 0;
  const total = Math.round((baseSubtotal - discountAmount) * 100) / 100;
  const effectiveMonthly = Math.round((total / months) * 100) / 100;

  return {
    plan,
    cycle,
    months,
    baseSubtotal,
    discountAmount,
    total,
    effectiveMonthly
  };
}

function formatEuro(amount) {
  return `${amount.toFixed(2).replace('.', ',').replace(',00', '')} €`;
}

function getNextBillingDate(months) {
  const date = new Date();
  date.setMonth(date.getMonth() + months);
  return date.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
}

/* ==========================================================================
   1. SELECTOR DE TARIFAS EN SERVICIOS.HTML
   ========================================================================== */
function initServicesPricingToggle() {
  const billingButtons = document.querySelectorAll('.billing-btn[data-cycle]');
  if (!billingButtons.length) return;

  const planCards = document.querySelectorAll('.plan-card[data-plan]');

  function updatePlanCards(cycle) {
    planCards.forEach(card => {
      const planId = card.getAttribute('data-plan');
      const pricing = calculatePlanPricing(planId, cycle);

      const amountEl = card.querySelector('.plan-amount');
      const periodEl = card.querySelector('.plan-period');
      const noteEl = card.querySelector('.plan-billing-note');
      const ctaLink = card.querySelector('.plan-cta-btn');

      if (amountEl) {
        amountEl.textContent = `${pricing.effectiveMonthly.toFixed(0)} €`;
      }
      if (periodEl) {
        periodEl.textContent = '/ mes';
      }
      if (noteEl) {
        if (cycle === 'trimestral') {
          noteEl.textContent = `Facturado ${formatEuro(pricing.total)} cada 3 meses (ahorras ${formatEuro(pricing.discountAmount)})`;
        } else {
          noteEl.textContent = 'Facturación mensual · Sin permanencia';
        }
      }
      if (ctaLink) {
        ctaLink.href = `suscripcion.html?plan=${encodeURIComponent(planId)}&ciclo=${encodeURIComponent(cycle)}`;
      }
    });
  }

  billingButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      billingButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cycle = btn.getAttribute('data-cycle');
      updatePlanCards(cycle);
    });
  });

  updatePlanCards('mensual');
}

/* ==========================================================================
   2. CHECKOUT Y FORMULARIO DE SUSCRIPCIÓN EN SUSCRIPCION.HTML
   ========================================================================== */
function initSubscriptionCheckout() {
  const subForm = document.getElementById('subscriptionForm');
  if (!subForm) return;

  const planRadios = document.querySelectorAll('input[name="planId"]');
  const cycleRadios = document.querySelectorAll('input[name="billingCycle"]');
  const paymentRadios = document.querySelectorAll('input[name="paymentMethod"]');

  const subGoal = document.getElementById('subGoal');
  const subName = document.getElementById('subName');
  const subEmail = document.getElementById('subEmail');
  const subPhone = document.getElementById('subPhone');
  const subLevel = document.getElementById('subLevel');
  const subNotes = document.getElementById('subNotes');
  const subTerms = document.getElementById('subTerms');

  const errorSubName = document.getElementById('errorSubName');
  const errorSubEmail = document.getElementById('errorSubEmail');
  const errorSubPhone = document.getElementById('errorSubPhone');
  const errorSubGoal = document.getElementById('errorSubGoal');
  const errorSubTerms = document.getElementById('errorSubTerms');

  const btnSubmitSub = document.getElementById('btnSubmitSubscription');
  const subSpinner = document.getElementById('subSpinner');
  const subReceiptBox = document.getElementById('subscriptionReceipt');
  const btnNewSub = document.getElementById('btnNewSubscription');

  // Elementos del resumen lateral
  const summaryPlanName = document.getElementById('summaryPlanName');
  const summaryPlanBadge = document.getElementById('summaryPlanBadge');
  const summaryFeatures = document.getElementById('summaryFeatures');
  const summaryCycleText = document.getElementById('summaryCycleText');
  const summaryGoalText = document.getElementById('summaryGoalText');
  const summarySubtotal = document.getElementById('summarySubtotal');
  const summaryDiscountRow = document.getElementById('summaryDiscountRow');
  const summaryDiscount = document.getElementById('summaryDiscount');
  const summaryTotal = document.getElementById('summaryTotal');
  const summaryRenewalNote = document.getElementById('summaryRenewalNote');

  // Leer parámetros de la URL (?plan=rendimiento&ciclo=trimestral&objetivo=21k)
  function applyUrlPreselection() {
    const params = new URLSearchParams(window.location.search);
    const planParam = params.get('plan');
    const cycleParam = params.get('ciclo');
    const goalParam = params.get('objetivo');

    if (planParam && SUBSCRIPTION_PLANS[planParam]) {
      const targetPlanRadio = document.querySelector(`input[name="planId"][value="${planParam}"]`);
      if (targetPlanRadio) targetPlanRadio.checked = true;
    }

    if (cycleParam === 'mensual' || cycleParam === 'trimestral') {
      const targetCycleRadio = document.querySelector(`input[name="billingCycle"][value="${cycleParam}"]`);
      if (targetCycleRadio) targetCycleRadio.checked = true;
    }

    if (goalParam && subGoal) {
      const optionExists = Array.from(subGoal.options).some(opt => opt.value === goalParam);
      if (optionExists) subGoal.value = goalParam;
    }
  }

  function getSelectedValue(radioNodeList, fallback) {
    const checked = Array.from(radioNodeList).find(r => r.checked);
    return checked ? checked.value : fallback;
  }

  // Actualizar resumen en vivo
  function updateOrderSummary() {
    const planId = getSelectedValue(planRadios, 'rendimiento');
    const cycle = getSelectedValue(cycleRadios, 'mensual');
    const pricing = calculatePlanPricing(planId, cycle);

    if (summaryPlanName) summaryPlanName.textContent = pricing.plan.name;
    if (summaryPlanBadge) summaryPlanBadge.textContent = pricing.plan.badge;

    if (summaryFeatures) {
      summaryFeatures.innerHTML = pricing.plan.features
        .map(feat => `<li>${feat}</li>`)
        .join('');
    }

    if (summaryCycleText) {
      summaryCycleText.textContent = cycle === 'trimestral'
        ? 'Trimestral (3 meses)'
        : 'Mensual (1 mes)';
    }

    if (summaryGoalText && subGoal) {
      const selectedOption = subGoal.options[subGoal.selectedIndex];
      summaryGoalText.textContent = selectedOption && selectedOption.value
        ? selectedOption.text
        : 'Por definir';
    }

    if (summarySubtotal) {
      summarySubtotal.textContent = formatEuro(pricing.baseSubtotal);
    }

    if (summaryDiscountRow && summaryDiscount) {
      if (pricing.discountAmount > 0) {
        summaryDiscountRow.classList.remove('hidden');
        summaryDiscount.textContent = `-${formatEuro(pricing.discountAmount)}`;
      } else {
        summaryDiscountRow.classList.add('hidden');
      }
    }

    if (summaryTotal) {
      summaryTotal.textContent = formatEuro(pricing.total);
    }

    if (summaryRenewalNote) {
      summaryRenewalNote.textContent = `Próxima renovación estimada: ${getNextBillingDate(pricing.months)}`;
    }
  }

  // Validaciones
  function setFieldError(inputEl, errorEl, isValid, message) {
    const parent = inputEl.closest('.form-field');
    if (!isValid) {
      if (parent) parent.classList.add('has-error');
      if (errorEl) {
        if (message) errorEl.textContent = message;
        errorEl.style.display = 'block';
      }
      return false;
    }
    if (parent) parent.classList.remove('has-error');
    if (errorEl) errorEl.style.display = 'none';
    return true;
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).toLowerCase());
  }

  function isValidPhone(phone) {
    const cleaned = phone.replace(/[\s\-\+\(\)]/g, '');
    return cleaned.length >= 9 && !isNaN(cleaned);
  }

  // Eventos de actualización del resumen
  planRadios.forEach(r => r.addEventListener('change', updateOrderSummary));
  cycleRadios.forEach(r => r.addEventListener('change', updateOrderSummary));
  if (subGoal) {
    subGoal.addEventListener('change', () => {
      updateOrderSummary();
      setFieldError(subGoal, errorSubGoal, subGoal.value !== '');
    });
  }

  if (subName) {
    subName.addEventListener('blur', () => {
      setFieldError(subName, errorSubName, subName.value.trim().length >= 3);
    });
  }
  if (subEmail) {
    subEmail.addEventListener('blur', () => {
      setFieldError(subEmail, errorSubEmail, isValidEmail(subEmail.value.trim()));
    });
  }
  if (subPhone) {
    subPhone.addEventListener('blur', () => {
      setFieldError(subPhone, errorSubPhone, isValidPhone(subPhone.value.trim()));
    });
  }
  if (subTerms) {
    subTerms.addEventListener('change', () => {
      setFieldError(subTerms, errorSubTerms, subTerms.checked);
    });
  }

  /**
   * Punto de integración con pasarela de pago segura.
   * Devuelve una Promesa que resuelve con el resultado de la pre-suscripción
   * o redirige al checkout externo cuando `PAYMENT_GATEWAY_CONFIG.enabled` sea true.
   */
  async function initiatePayment(subscriptionPayload) {
    if (PAYMENT_GATEWAY_CONFIG.enabled) {
      const linkKey = `${subscriptionPayload.plan.id}_${subscriptionPayload.billingCycle}`;
      const directLink = PAYMENT_GATEWAY_CONFIG.paymentLinks[linkKey];

      if (directLink) {
        window.location.href = directLink;
        return { redirected: true };
      }

      const response = await fetch(PAYMENT_GATEWAY_CONFIG.checkoutEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(subscriptionPayload)
      });

      if (!response.ok) {
        throw new Error('No se pudo iniciar la sesión de pago seguro.');
      }

      const data = await response.json();
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return { redirected: true };
      }
      return data;
    }

    // Modo pre-pasarela (simulación segura en cliente hasta conectar backend/Stripe)
    return new Promise(resolve => {
      setTimeout(() => {
        const randomCode = Math.floor(1000 + Math.random() * 9000);
        const referenceId = `BCT-${new Date().getFullYear()}-${randomCode}`;
        const result = {
          status: 'pending_gateway_connection',
          referenceId,
          createdAt: new Date().toISOString(),
          payload: subscriptionPayload
        };

        try {
          localStorage.setItem('bcoast_last_subscription', JSON.stringify(result));
        } catch (err) {
          // Ignorar si localStorage no está disponible
        }

        resolve(result);
      }, 850);
    });
  }

  // Exponer API global limpia para facilitar la futura integración
  window.BcoastCheckout = {
    config: PAYMENT_GATEWAY_CONFIG,
    plans: SUBSCRIPTION_PLANS,
    initiatePayment
  };

  // Envío del formulario de suscripción
  subForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const vGoal = setFieldError(subGoal, errorSubGoal, subGoal.value !== '');
    const vName = setFieldError(subName, errorSubName, subName.value.trim().length >= 3);
    const vEmail = setFieldError(subEmail, errorSubEmail, isValidEmail(subEmail.value.trim()));
    const vPhone = setFieldError(subPhone, errorSubPhone, isValidPhone(subPhone.value.trim()));
    const vTerms = setFieldError(subTerms, errorSubTerms, subTerms.checked);

    if (!vGoal || !vName || !vEmail || !vPhone || !vTerms) {
      const firstErr = subForm.querySelector('.has-error input, .has-error select');
      if (firstErr) firstErr.focus();
      return;
    }

    const planId = getSelectedValue(planRadios, 'rendimiento');
    const billingCycle = getSelectedValue(cycleRadios, 'mensual');
    const paymentMethod = getSelectedValue(paymentRadios, 'tarjeta');
    const pricing = calculatePlanPricing(planId, billingCycle);

    const payload = {
      plan: {
        id: pricing.plan.id,
        name: pricing.plan.name
      },
      billingCycle,
      amount: pricing.total,
      currency: PAYMENT_GATEWAY_CONFIG.currency,
      athlete: {
        fullName: subName.value.trim(),
        email: subEmail.value.trim(),
        phone: subPhone.value.trim(),
        goal: subGoal.options[subGoal.selectedIndex].text,
        goalCode: subGoal.value,
        level: subLevel ? subLevel.options[subLevel.selectedIndex].text : '',
        notes: subNotes ? subNotes.value.trim() : ''
      },
      preferredPaymentMethod: paymentMethod
    };

    btnSubmitSub.disabled = true;
    if (subSpinner) subSpinner.classList.remove('hidden');

    try {
      const result = await initiatePayment(payload);
      if (result && result.redirected) return;

      const paymentNames = {
        tarjeta: 'Tarjeta de crédito / débito',
        bizum: 'Bizum',
        sepa: 'Domiciliación bancaria SEPA'
      };

      const receiptRef = document.getElementById('receiptRefCode');
      const receiptName = document.getElementById('receiptUserName');
      const receiptDetails = document.getElementById('receiptDetailsBox');

      if (receiptRef) receiptRef.textContent = `Referencia: ${result.referenceId}`;
      if (receiptName) receiptName.textContent = payload.athlete.fullName;

      if (receiptDetails) {
        receiptDetails.innerHTML = `
          <p><strong>Plan contratado:</strong> ${payload.plan.name} (${billingCycle === 'trimestral' ? 'Trimestral' : 'Mensual'})</p>
          <p><strong>Importe total:</strong> ${formatEuro(payload.amount)}</p>
          <p><strong>Objetivo deportivo:</strong> ${payload.athlete.goal}</p>
          <p><strong>Atleta:</strong> ${payload.athlete.fullName} (${payload.athlete.email})</p>
          <p><strong>Método de pago seleccionado:</strong> ${paymentNames[paymentMethod] || paymentMethod}</p>
          <p><strong>Estado:</strong> Pendiente de activación en pasarela de pago segura</p>
        `;
      }

      subForm.classList.add('hidden');
      if (subReceiptBox) {
        subReceiptBox.classList.remove('hidden');
        subReceiptBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    } catch (error) {
      alert(error.message || 'Ha ocurrido un error al procesar la suscripción.');
    } finally {
      btnSubmitSub.disabled = false;
      if (subSpinner) subSpinner.classList.add('hidden');
    }
  });

  if (btnNewSub) {
    btnNewSub.addEventListener('click', () => {
      subForm.reset();
      subForm.querySelectorAll('.form-field').forEach(f => f.classList.remove('has-error'));
      if (subReceiptBox) subReceiptBox.classList.add('hidden');
      subForm.classList.remove('hidden');
      applyUrlPreselection();
      updateOrderSummary();
    });
  }

  applyUrlPreselection();
  updateOrderSummary();
}

document.addEventListener('DOMContentLoaded', () => {
  initServicesPricingToggle();
  initSubscriptionCheckout();
});
