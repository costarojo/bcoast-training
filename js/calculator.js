/**
 * BCOAST TRAINING - CALCULADORA DE TIEMPOS Y RITMOS
 * Permite calcular ritmos según tiempos objetivo y predecir tiempos
 * para 5K, 10K, Media Maratón (21.0975 km) y Maratón (42.195 km).
 */

const DISTANCES = {
  '5': { name: '5K', km: 5.0 },
  '10': { name: '10K', km: 10.0 },
  '21.0975': { name: 'Media Maratón', km: 21.0975 },
  '42.195': { name: 'Maratón', km: 42.195 }
};

/**
 * Convierte segundos a formato de texto HH:MM:SS o MM:SS
 * @param {number} totalSeconds 
 * @param {boolean} forceHours 
 * @returns {string}
 */
function formatDuration(totalSeconds, forceHours = false) {
  const rounded = Math.round(totalSeconds);
  const hours = Math.floor(rounded / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const seconds = rounded % 60;

  const paddedMin = String(minutes).padStart(2, '0');
  const paddedSec = String(seconds).padStart(2, '0');

  if (hours > 0 || forceHours) {
    return `${hours}h ${paddedMin}m ${paddedSec}s`;
  }
  return `${paddedMin}:${paddedSec}`;
}

/**
 * Formatea el ritmo en min:seg / km
 * @param {number} paceSecondsPerKm 
 * @returns {string}
 */
function formatPace(paceSecondsPerKm) {
  const rounded = Math.round(paceSecondsPerKm);
  const minutes = Math.floor(rounded / 60);
  const seconds = rounded % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Inicializa la funcionalidad de la calculadora
 */
function initCalculator() {
  // Salir limpiamente si no estamos en una página con calculadora
  if (!document.getElementById('calcTimeForm')) {
    return;
  }

  // Elementos de cambio de modo (Tabs)
  const tabModeTime = document.getElementById('tabModeTime');
  const tabModePace = document.getElementById('tabModePace');
  const panelModeTime = document.getElementById('panelModeTime');
  const panelModePace = document.getElementById('panelModePace');

  // Elementos Modo 1 (Tiempo -> Ritmo)
  const distButtons = document.querySelectorAll('.dist-btn');
  const selectedDistanceInput = document.getElementById('selectedDistance');
  const customDistanceWrapper = document.getElementById('customDistanceWrapper');
  const customDistanceInput = document.getElementById('customDistanceInput');
  const targetHours = document.getElementById('targetHours');
  const targetMinutes = document.getElementById('targetMinutes');
  const targetSeconds = document.getElementById('targetSeconds');
  const calcTimeForm = document.getElementById('calcTimeForm');
  const btnResetCalc1 = document.getElementById('btnResetCalc1');

  // Salidas Modo 1
  const resPacePerKm = document.getElementById('resPacePerKm');
  const resSpeedKmh = document.getElementById('resSpeedKmh');
  const resPacePerMile = document.getElementById('resPacePerMile');
  const splitsTableBody = document.getElementById('splitsTableBody');

  // Elementos Modo 2 (Ritmo -> Tiempos)
  const calcTimeFromPaceForm = document.getElementById('calcTimeFromPaceForm');
  const paceInputMinutes = document.getElementById('paceInputMinutes');
  const paceInputSeconds = document.getElementById('paceInputSeconds');
  const currentPaceLabel = document.getElementById('currentPaceLabel');
  const presetButtons = document.querySelectorAll('.preset-btn');
  const btnResetCalc2 = document.getElementById('btnResetCalc2');

  // Salidas Modo 2
  const res5kTime = document.getElementById('res5kTime');
  const res5kSpeed = document.getElementById('res5kSpeed');
  const res10kTime = document.getElementById('res10kTime');
  const res10kSpeed = document.getElementById('res10kSpeed');
  const resHalfTime = document.getElementById('resHalfTime');
  const resHalfSpeed = document.getElementById('resHalfSpeed');
  const resMarathonTime = document.getElementById('resMarathonTime');
  const resMarathonSpeed = document.getElementById('resMarathonSpeed');

  /* --------------------------------------------------------------------------
     1. CAMBIO DE PESTAÑAS (MODOS)
     -------------------------------------------------------------------------- */
  function switchTab(activeTab, targetPanel, inactiveTab, hiddenPanel) {
    activeTab.classList.add('active');
    activeTab.setAttribute('aria-selected', 'true');
    inactiveTab.classList.remove('active');
    inactiveTab.setAttribute('aria-selected', 'false');

    targetPanel.classList.remove('hidden');
    hiddenPanel.classList.add('hidden');
  }

  if (tabModeTime && tabModePace) {
    tabModeTime.addEventListener('click', () => {
      switchTab(tabModeTime, panelModeTime, tabModePace, panelModePace);
    });

    tabModePace.addEventListener('click', () => {
      switchTab(tabModePace, panelModePace, tabModeTime, panelModeTime);
    });
  }

  /* --------------------------------------------------------------------------
     2. MODO 1: CALCULAR RITMO DESDE EL TIEMPO
     -------------------------------------------------------------------------- */
  // Botones de distancia rápida
  distButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      distButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const distVal = btn.getAttribute('data-distance');
      selectedDistanceInput.value = distVal;

      if (distVal === 'custom') {
        customDistanceWrapper.classList.remove('hidden');
        customDistanceInput.focus();
      } else {
        customDistanceWrapper.classList.add('hidden');
        // Valores por defecto orientativos según distancia para mayor comodidad
        if (distVal === '5') {
          targetHours.value = 0; targetMinutes.value = 24; targetSeconds.value = 30;
        } else if (distVal === '10') {
          targetHours.value = 0; targetMinutes.value = 49; targetSeconds.value = 0;
        } else if (distVal === '21.0975') {
          targetHours.value = 1; targetMinutes.value = 45; targetSeconds.value = 0;
        } else if (distVal === '42.195') {
          targetHours.value = 3; targetMinutes.value = 45; targetSeconds.value = 0;
        }
        calculatePaceFromTime();
      }
    });
  });

  function calculatePaceFromTime() {
    let distanceKm = 0;
    const selectedDist = selectedDistanceInput.value;

    if (selectedDist === 'custom') {
      distanceKm = parseFloat(customDistanceInput.value);
      if (isNaN(distanceKm) || distanceKm <= 0) {
        return;
      }
    } else {
      distanceKm = parseFloat(selectedDist);
    }

    const h = parseInt(targetHours.value) || 0;
    const m = parseInt(targetMinutes.value) || 0;
    const s = parseInt(targetSeconds.value) || 0;

    const totalSeconds = (h * 3600) + (m * 60) + s;

    if (totalSeconds <= 0 || distanceKm <= 0) {
      return;
    }

    // Ritmo en segundos por km
    const paceSecPerKm = totalSeconds / distanceKm;
    const speedKmh = distanceKm / (totalSeconds / 3600);
    const paceSecPerMile = paceSecPerKm * 1.609344;

    // Actualizar interfaz
    resPacePerKm.textContent = formatPace(paceSecPerKm);
    resSpeedKmh.textContent = speedKmh.toFixed(2);
    resPacePerMile.textContent = formatPace(paceSecPerMile);

    // Generar tabla de parciales
    renderSplitsTable(distanceKm, paceSecPerKm);
  }

  function renderSplitsTable(distanceKm, paceSecPerKm) {
    if (!splitsTableBody) return;
    splitsTableBody.innerHTML = '';

    // Determinamos puntos clave según la distancia
    let checkPoints = [];

    if (distanceKm === 5) {
      checkPoints = [
        { label: 'Km 1', dist: 1 },
        { label: 'Km 2', dist: 2 },
        { label: 'Km 3', dist: 3 },
        { label: 'Km 4', dist: 4 },
        { label: 'Meta 5K', dist: 5 }
      ];
    } else if (distanceKm === 10) {
      checkPoints = [
        { label: 'Km 1', dist: 1 },
        { label: 'Km 3', dist: 3 },
        { label: 'Km 5 (Ecuador)', dist: 5 },
        { label: 'Km 8', dist: 8 },
        { label: 'Meta 10K', dist: 10 }
      ];
    } else if (distanceKm === 21.0975) {
      checkPoints = [
        { label: 'Paso 5K', dist: 5 },
        { label: 'Paso 10K', dist: 10 },
        { label: 'Paso 15K', dist: 15 },
        { label: 'Paso 20K', dist: 20 },
        { label: 'Meta Media Maratón', dist: 21.0975 }
      ];
    } else if (distanceKm === 42.195) {
      checkPoints = [
        { label: 'Paso 5K', dist: 5 },
        { label: 'Paso 10K', dist: 10 },
        { label: 'Medio Maratón (21.1K)', dist: 21.0975 },
        { label: 'Paso 30K (El Muro)', dist: 30 },
        { label: 'Paso 35K', dist: 35 },
        { label: 'Paso 40K', dist: 40 },
        { label: 'Meta Maratón', dist: 42.195 }
      ];
    } else {
      // Personalizada: dividir en 4 cuartos y meta
      const step = distanceKm / 4;
      checkPoints = [
        { label: '25% recorrido', dist: Number((step).toFixed(2)) },
        { label: '50% (Medio camino)', dist: Number((step * 2).toFixed(2)) },
        { label: '75% recorrido', dist: Number((step * 3).toFixed(2)) },
        { label: 'Meta Final', dist: distanceKm }
      ];
    }

    const paceString = formatPace(paceSecPerKm);

    checkPoints.forEach(point => {
      const accumSeconds = point.dist * paceSecPerKm;
      const row = document.createElement('tr');
      row.innerHTML = `
        <td><strong>${point.label}</strong></td>
        <td>${point.dist.toFixed(point.dist % 1 === 0 ? 0 : 2)} km</td>
        <td>${formatDuration(accumSeconds, accumSeconds >= 3600)}</td>
        <td>${paceString} min/km</td>
      `;
      splitsTableBody.appendChild(row);
    });
  }

  if (calcTimeForm) {
    calcTimeForm.addEventListener('submit', (e) => {
      e.preventDefault();
      calculatePaceFromTime();
    });

    // Recalcular en tiempo real al escribir
    [targetHours, targetMinutes, targetSeconds, customDistanceInput].forEach(inp => {
      if (inp) {
        inp.addEventListener('input', calculatePaceFromTime);
      }
    });

    btnResetCalc1.addEventListener('click', () => {
      targetHours.value = 0;
      targetMinutes.value = 24;
      targetSeconds.value = 30;
      distButtons[0].click();
      calculatePaceFromTime();
    });
  }

  /* --------------------------------------------------------------------------
     3. MODO 2: CALCULAR TIEMPOS DESDE EL RITMO
     -------------------------------------------------------------------------- */
  function calculateTimesFromPace() {
    const min = parseInt(paceInputMinutes.value) || 0;
    const sec = parseInt(paceInputSeconds.value) || 0;

    const paceSeconds = (min * 60) + sec;
    if (paceSeconds <= 0) return;

    const speed = (3600 / paceSeconds).toFixed(2);
    const formattedPace = `${min}:${String(sec).padStart(2, '0')}`;

    if (currentPaceLabel) {
      currentPaceLabel.textContent = formattedPace;
    }

    // Calcular para 5k, 10k, 21k, 42k
    const time5k = 5.0 * paceSeconds;
    const time10k = 10.0 * paceSeconds;
    const timeHalf = 21.0975 * paceSeconds;
    const timeMarathon = 42.195 * paceSeconds;

    if (res5kTime) res5kTime.textContent = formatDuration(time5k);
    if (res5kSpeed) res5kSpeed.textContent = `${speed} km/h`;

    if (res10kTime) res10kTime.textContent = formatDuration(time10k);
    if (res10kSpeed) res10kSpeed.textContent = `${speed} km/h`;

    if (resHalfTime) resHalfTime.textContent = formatDuration(timeHalf, true);
    if (resHalfSpeed) resHalfSpeed.textContent = `${speed} km/h`;

    if (resMarathonTime) resMarathonTime.textContent = formatDuration(timeMarathon, true);
    if (resMarathonSpeed) resMarathonSpeed.textContent = `${speed} km/h`;
  }

  // Preajustes rápidos
  presetButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const min = btn.getAttribute('data-min');
      const sec = btn.getAttribute('data-sec');
      paceInputMinutes.value = min;
      paceInputSeconds.value = sec;
      calculateTimesFromPace();
    });
  });

  if (calcTimeFromPaceForm) {
    calcTimeFromPaceForm.addEventListener('submit', (e) => {
      e.preventDefault();
      calculateTimesFromPace();
    });

    [paceInputMinutes, paceInputSeconds].forEach(inp => {
      if (inp) {
        inp.addEventListener('input', calculateTimesFromPace);
      }
    });

    btnResetCalc2.addEventListener('click', () => {
      paceInputMinutes.value = 4;
      paceInputSeconds.value = 30;
      calculateTimesFromPace();
    });
  }

  // Ejecución inicial para mostrar valores por defecto
  calculatePaceFromTime();
  calculateTimesFromPace();
}

// Iniciar al cargar el DOM
document.addEventListener('DOMContentLoaded', initCalculator);
