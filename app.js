/* =========================================================
   Taller Interactivo de Modelado 3D en Blender (Enfoque DUA)
   Docente: Ing. Paul Zavala
   ========================================================= */

const STORAGE_KEY = 'blender_dua_workshop_v1';

const state = {
  studentName: '',
  currentSection: 'sec-inicio',
  fase1Done: false,
  lvl1Done: false,
  lvl2Done: false,
  lvl3Done: false,
  fase3Done: false,
  quizPassed: false,
  quizScore: 0,
  fontScale: 1,
  highContrast: false,
  showShortcuts: true
};

// Banco de 10 preguntas técnicas (Niveles Básico, Intermedio y Avanzado)
const QUIZ_QUESTIONS = [
  {
    q: '1. ¿Qué color identifica al eje vertical Z en el espacio 3D de Blender?',
    options: ['Rojo', 'Verde', 'Azul'],
    answer: 2
  },
  {
    q: '2. ¿Qué tecla permite alternar rápidamente entre Object Mode y Edit Mode?',
    options: ['Tecla Tab', 'Tecla Espacio', 'Tecla Alt'],
    answer: 0
  },
  {
    q: '3. ¿Cuál es el atajo estándar en Blender para mover (Grab) una selección?',
    options: ['M', 'G', 'T'],
    answer: 1
  },
  {
    q: '4. Dentro de Edit Mode, ¿qué teclas numéricas superiores seleccionan Vértices, Aristas y Caras respectivamente?',
    options: ['1, 2 y 3', 'F1, F2 y F3', '7, 8 y 9'],
    answer: 0
  },
  {
    q: '5. ¿Qué herramienta crea nueva geometría extruyendo caras, aristas o vértices hacia afuera o adentro?',
    options: ['Subdivide (W)', 'Extrude (E)', 'Smooth (S)'],
    answer: 1
  },
  {
    q: '6. ¿Para qué se utiliza la herramienta Inset Faces (tecla I)?',
    options: ['Para borrar una cara', 'Para insertar una cara interior paralela dentro de la cara seleccionada', 'Para unir dos objetos'],
    answer: 1
  },
  {
    q: '7. ¿Qué atajo permite añadir cortes en bucle (Loop Cut) alrededor de una malla?',
    options: ['Ctrl + R', 'Ctrl + Z', 'Shift + D'],
    answer: 0
  },
  {
    q: '8. ¿Qué tipo de polígono de 4 lados se recomienda mantener para una topología limpia y subdivisible?',
    options: ['Triángulo (Tris)', 'Quad', 'N-gon (más de 4 lados)'],
    answer: 1
  },
  {
    q: '9. ¿Qué modificador permite modelar la mitad de un objeto mientras Blender replica automáticamente el lado opuesto?',
    options: ['Solidify', 'Array', 'Mirror'],
    answer: 2
  },
  {
    q: '10. Si aplicaste una escala irregular en Object Mode, ¿qué comando restablece la escala a (1, 1, 1) antes de biselar?',
    options: ['Ctrl + A → Scale', 'Ctrl + S → Save', 'Alt + G → Clear Location'],
    answer: 0
  }
];

// =========================================================
// Inicialización y Persistencia
// =========================================================
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  bindDUAControls();
  bindNavigation();
  bindFase1();
  initLevel1Simulator();
  bindLevel2Cup();
  bindLevel3Modifiers();
  bindFase3();
  renderQuiz();
  bindQuizActions();
  syncUI();
});

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    // Ignorar errores en modo privado estricto
  }
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved) Object.assign(state, saved);
  } catch (e) {
    // Estado por defecto
  }
}

function syncUI() {
  document.documentElement.style.setProperty('--font-scale', state.fontScale);
  document.body.classList.toggle('high-contrast', state.highContrast);
  document.body.classList.toggle('hide-shortcuts', !state.showShortcuts);

  const btnContrast = document.getElementById('btn-contrast');
  btnContrast.setAttribute('aria-pressed', String(state.highContrast));

  const btnShortcuts = document.getElementById('btn-shortcuts');
  btnShortcuts.setAttribute('aria-pressed', String(state.showShortcuts));
  btnShortcuts.textContent = state.showShortcuts ? '⌨ Atajos: ON' : '⌨ Atajos: OFF';

  if (state.studentName) {
    document.getElementById('student-name').value = state.studentName;
    document.getElementById('student-badge-display').innerHTML = `Estudiante: <strong>${escapeHTML(state.studentName)}</strong>`;
    document.getElementById('nav-fase1').disabled = false;
  }

  if (state.fase1Done) {
    document.getElementById('nav-fase1').classList.add('completed');
    document.getElementById('nav-fase2').disabled = false;
    document.getElementById('btn-next-fase1').classList.remove('hidden');
  }

  if (state.lvl1Done) {
    const t2 = document.getElementById('tab-lvl-2');
    t2.disabled = false;
    t2.textContent = 'Nivel 2: Intermedio';
  }
  if (state.lvl2Done) {
    const t3 = document.getElementById('tab-lvl-3');
    t3.disabled = false;
    t3.textContent = 'Nivel 3: Avanzado';
  }
  if (state.lvl1Done && state.lvl2Done && state.lvl3Done) {
    document.getElementById('nav-fase2').classList.add('completed');
    document.getElementById('nav-fase3').disabled = false;
    document.getElementById('btn-next-fase2').classList.remove('hidden');
  }

  if (state.fase3Done) {
    document.getElementById('nav-fase3').classList.add('completed');
    document.getElementById('nav-eval').disabled = false;
    document.getElementById('btn-next-fase3').classList.remove('hidden');
  }

  if (state.quizPassed) {
    document.getElementById('nav-eval').classList.add('completed');
    document.getElementById('btn-download-pdf').classList.remove('hidden');
  }

  updateProgressBar();
}

function updateProgressBar() {
  let completed = 0;
  if (state.studentName) completed += 15;
  if (state.fase1Done) completed += 20;
  if (state.lvl1Done) completed += 10;
  if (state.lvl2Done) completed += 10;
  if (state.lvl3Done) completed += 10;
  if (state.fase3Done) completed += 15;
  if (state.quizPassed) completed += 20;

  document.getElementById('progress-fill').style.width = `${completed}%`;
  document.getElementById('progress-percent').textContent = `Progreso: ${completed}%`;
  document.getElementById('progress-bar-container').setAttribute('aria-valuenow', String(completed));
}

// =========================================================
// Controles DUA (Fuente, Contraste, Atajos, Voz TTS)
// =========================================================
function bindDUAControls() {
  document.getElementById('btn-font-inc').addEventListener('click', () => {
    state.fontScale = Math.min(1.3, +(state.fontScale + 0.1).toFixed(1));
    syncUI();
    saveState();
  });

  document.getElementById('btn-font-dec').addEventListener('click', () => {
    state.fontScale = Math.max(0.85, +(state.fontScale - 0.1).toFixed(1));
    syncUI();
    saveState();
  });

  document.getElementById('btn-font-reset').addEventListener('click', () => {
    state.fontScale = 1;
    syncUI();
    saveState();
  });

  document.getElementById('btn-contrast').addEventListener('click', () => {
    state.highContrast = !state.highContrast;
    syncUI();
    saveState();
  });

  document.getElementById('btn-shortcuts').addEventListener('click', () => {
    state.showShortcuts = !state.showShortcuts;
    syncUI();
    saveState();
  });

  const ttsBtn = document.getElementById('btn-tts');
  ttsBtn.addEventListener('click', () => {
    if (!('speechSynthesis' in window)) {
      alert('Tu navegador no soporta lectura en voz alta.');
      return;
    }
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      ttsBtn.textContent = '🔊 Escuchar';
      return;
    }
    const activeSec = document.querySelector('.card.active-section');
    const textToRead = activeSec ? activeSec.innerText : '';
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = 'es-ES';
    utterance.rate = 1.0;
    utterance.onend = () => {
      ttsBtn.textContent = '🔊 Escuchar';
    };
    ttsBtn.textContent = '⏹ Detener Voz';
    window.speechSynthesis.speak(utterance);
  });
}

// =========================================================
// Navegación entre Secciones
// =========================================================
function showSection(sectionId) {
  if ('speechSynthesis' in window && window.speechSynthesis.speaking) {
    window.speechSynthesis.cancel();
    document.getElementById('btn-tts').textContent = '🔊 Escuchar';
  }
  document.querySelectorAll('.card').forEach(sec => {
    sec.classList.add('hidden-section');
    sec.classList.remove('active-section');
  });
  const target = document.getElementById(sectionId);
  if (target) {
    target.classList.remove('hidden-section');
    target.classList.add('active-section');
  }
  document.querySelectorAll('.step-pill').forEach(pill => {
    pill.classList.toggle('active', pill.dataset.target === sectionId);
  });
  state.currentSection = sectionId;
  saveState();
}

function bindNavigation() {
  document.querySelectorAll('.step-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!btn.disabled) showSection(btn.dataset.target);
    });
  });

  document.getElementById('register-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('student-name').value.trim();
    if (nameInput.length < 3) return;
    state.studentName = nameInput;
    saveState();
    syncUI();
    showSection('sec-fase1');
  });
}

// =========================================================
// Fase 1: Anticipación
// =========================================================
function bindFase1() {
  document.getElementById('btn-check-fase1').addEventListener('click', () => {
    const ax = document.getElementById('axis-x-select').value;
    const ay = document.getElementById('axis-y-select').value;
    const az = document.getElementById('axis-z-select').value;
    const vp = document.getElementById('ui-viewport').value;
    const out = document.getElementById('ui-outliner').value;
    const prop = document.getElementById('ui-properties').value;

    const fb = document.getElementById('fase1-feedback');
    if (ax === 'rojo' && ay === 'verde' && az === 'azul' && vp === 'scene' && out === 'tree' && prop === 'props') {
      fb.className = 'feedback-box show ok';
      fb.textContent = '¡Excelente! Dominas el código XYZ = RGB y la distribución de la interfaz de Blender.';
      state.fase1Done = true;
      saveState();
      syncUI();
    } else {
      fb.className = 'feedback-box show err';
      fb.textContent = 'Revisa tus respuestas: recuerda la regla mnemotécnica X-Y-Z = R-G-B (Rojo, Verde, Azul) y la función de cada editor.';
    }
  });

  document.getElementById('btn-next-fase1').addEventListener('click', () => showSection('sec-fase2'));
}

// =========================================================
// Fase 2: Construcción - Nivel 1 (Simulador 3D en Canvas)
// =========================================================
function initLevel1Simulator() {
  // Pestañas de niveles
  document.querySelectorAll('.level-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      if (tab.disabled) return;
      document.querySelectorAll('.level-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const lvl = tab.dataset.level;
      document.querySelectorAll('.level-panel').forEach(p => p.classList.add('hidden'));
      document.getElementById(`level-${lvl}-panel`).classList.remove('hidden');
    });
  });

  const canvas = document.getElementById('blender-canvas');
  const ctx = canvas.getContext('2d');

  let sim = {
    editMode: false,
    scale: 1,
    angle: 0,
    offsetX: 0,
    didEdit: false,
    didScale: false,
    didRotate: false
  };

  function drawScene() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Rejilla piso
    ctx.strokeStyle = '#2a2a2a';
    ctx.lineWidth = 1;
    for (let x = 0; x <= canvas.width; x += 30) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
    }
    for (let y = 0; y <= canvas.height; y += 30) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
    }

    // Ejes X (Rojo) e Y (Verde)
    const cx = canvas.width / 2 + sim.offsetX;
    const cy = canvas.height / 2;

    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(20, cy); ctx.lineTo(canvas.width - 20, cy); ctx.stroke();

    ctx.strokeStyle = '#10b981';
    ctx.beginPath(); ctx.moveTo(cx, 15); ctx.lineTo(cx, canvas.height - 15); ctx.stroke();

    // Cubo isométrico proyectado
    const size = 48 * sim.scale;
    const rad = (sim.angle * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);

    const pts = [
      [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
      [-1, -1,  1], [1, -1,  1], [1, 1,  1], [-1, 1,  1]
    ].map(([x, y, z]) => {
      const rx = x * cos - y * sin;
      const ry = x * sin + y * cos;
      const isoX = cx + (rx - ry) * size * 0.85;
      const isoY = cy + (rx + ry) * size * 0.42 - z * size * 0.75;
      return [isoX, isoY];
    });

    const edges = [
      [0,1],[1,2],[2,3],[3,0],
      [4,5],[5,6],[6,7],[7,4],
      [0,4],[1,5],[2,6],[3,7]
    ];

    ctx.strokeStyle = sim.editMode ? '#ff921f' : '#e87d0d';
    ctx.lineWidth = 2.5;
    edges.forEach(([a, b]) => {
      ctx.beginPath();
      ctx.moveTo(pts[a][0], pts[a][1]);
      ctx.lineTo(pts[b][0], pts[b][1]);
      ctx.stroke();
    });

    // Vértices visibles en Edit Mode
    if (sim.editMode) {
      ctx.fillStyle = '#ffffff';
      pts.forEach(([px, py]) => {
        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    document.getElementById('sim-status-text').innerHTML =
      `Modo actual: <strong>${sim.editMode ? 'Edit Mode (Vértices)' : 'Object Mode'}</strong> | Escala: ${sim.scale.toFixed(1)}x | Rotación: ${sim.angle}°`;
  }

  function updateChecklist() {
    document.getElementById('chk-edit').textContent = `${sim.didEdit ? '✅' : '⬜'} Cambiar a Edit Mode (Tab)`;
    document.getElementById('chk-scale').textContent = `${sim.didScale ? '✅' : '⬜'} Escalar la malla (S)`;
    document.getElementById('chk-rotate').textContent = `${sim.didRotate ? '✅' : '⬜'} Rotar la malla (R)`;

    if (sim.didEdit && sim.didScale && sim.didRotate && !state.lvl1Done) {
      state.lvl1Done = true;
      const fb = document.getElementById('lvl1-feedback');
      fb.className = 'feedback-box show ok';
      fb.textContent = '¡Nivel 1 Superado! Has desbloqueado el Nivel 2: Modelado Poligonal.';
      saveState();
      syncUI();
    }
  }

  function doTab() {
    sim.editMode = !sim.editMode;
    if (sim.editMode) sim.didEdit = true;
    drawScene();
    updateChecklist();
  }
  function doGrab() {
    sim.offsetX = sim.offsetX === 0 ? 35 : (sim.offsetX === 35 ? -35 : 0);
    drawScene();
  }
  function doRotate() {
    sim.angle = (sim.angle + 30) % 360;
    sim.didRotate = true;
    drawScene();
    updateChecklist();
  }
  function doScale() {
    sim.scale = sim.scale >= 1.5 ? 1.0 : +(sim.scale + 0.25).toFixed(2);
    sim.didScale = true;
    drawScene();
    updateChecklist();
  }

  document.getElementById('sim-btn-tab').addEventListener('click', doTab);
  document.getElementById('sim-btn-grab').addEventListener('click', doGrab);
  document.getElementById('sim-btn-rotate').addEventListener('click', doRotate);
  document.getElementById('sim-btn-scale').addEventListener('click', doScale);
  document.getElementById('sim-btn-reset').addEventListener('click', () => {
    sim.editMode = false; sim.scale = 1; sim.angle = 0; sim.offsetX = 0;
    drawScene();
  });

  // Atajos reales de teclado cuando el usuario está en Fase 2 Nivel 1
  document.addEventListener('keydown', (e) => {
    if (state.currentSection !== 'sec-fase2') return;
    if (document.getElementById('level-1-panel').classList.contains('hidden')) return;
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;

    const k = e.key.toLowerCase();
    if (k === 'tab') { e.preventDefault(); doTab(); }
    if (k === 'g') doGrab();
    if (k === 'r') doRotate();
    if (k === 's') doScale();
  });

  drawScene();
}

// =========================================================
// Fase 2: Construcción - Nivel 2 (Modelado de Taza)
// =========================================================
function bindLevel2Cup() {
  let stepProgress = 0; // 0: inicial, 1: inset, 2: extrude, 3: bevel
  const label = document.getElementById('cup-stage-label');
  const fb = document.getElementById('lvl2-feedback');

  function resetCup() {
    stepProgress = 0;
    document.getElementById('cup-inset').setAttribute('opacity', '0');
    document.getElementById('cup-extrude').setAttribute('opacity', '0');
    document.getElementById('cup-bevel').setAttribute('opacity', '0');
    label.innerHTML = '<strong>Paso actual:</strong> Cilindro sólido inicial (Cara superior seleccionada)';
    fb.className = 'feedback-box';
  }

  document.getElementById('btn-reset-cup').addEventListener('click', resetCup);

  document.querySelectorAll('.cup-action').forEach(btn => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.step;
      if (stepProgress === 0 && action === 'inset') {
        stepProgress = 1;
        document.getElementById('cup-inset').setAttribute('opacity', '1');
        label.innerHTML = '<strong>Paso 1/3 listo:</strong> Borde superior creado con Inset (I). Ahora extruye el interior hacia abajo.';
        fb.className = 'feedback-box show ok';
        fb.textContent = '¡Bien! Inset (I) creó el anillo que será el grosor de la taza.';
      } else if (stepProgress === 1 && action === 'extrude') {
        stepProgress = 2;
        document.getElementById('cup-extrude').setAttribute('opacity', '1');
        label.innerHTML = '<strong>Paso 2/3 listo:</strong> Interior vaciado con Extrude (E). Ahora suaviza el borde con Bevel.';
        fb.className = 'feedback-box show ok';
        fb.textContent = '¡Correcto! Extrude (E) empujó la cara interior formando la cavidad.';
      } else if (stepProgress === 2 && action === 'bevel') {
        stepProgress = 3;
        document.getElementById('cup-bevel').setAttribute('opacity', '1');
        label.innerHTML = '<strong>¡Taza completada!</strong> Borde biselado con Bevel (Ctrl+B).';
        fb.className = 'feedback-box show ok';
        fb.textContent = '¡Nivel 2 Superado! Has desbloqueado el Nivel 3: Modificadores y Topología.';
        state.lvl2Done = true;
        saveState();
        syncUI();
      } else {
        fb.className = 'feedback-box show err';
        fb.textContent = 'Orden incorrecto: primero crea el borde con Inset (I), luego vacía el interior con Extrude (E) y finalmente suaviza con Bevel (Ctrl+B).';
      }
    });
  });
}

// =========================================================
// Fase 2: Construcción - Nivel 3 (Pila de Modificadores)
// =========================================================
function bindLevel3Modifiers() {
  document.getElementById('btn-check-lvl3').addEventListener('click', () => {
    const m1 = document.getElementById('mod-1').value;
    const m2 = document.getElementById('mod-2').value;
    const m3 = document.getElementById('mod-3').value;
    const fb = document.getElementById('lvl3-feedback');

    if (m1 === 'mirror' && m2 === 'solidify' && m3 === 'subsurf') {
      fb.className = 'feedback-box show ok';
      fb.textContent = '¡Nivel 3 Superado! Primero unimos las mitades (Mirror), luego damos grosor (Solidify) y al final suavizamos toda la malla (Subdivision Surface).';
      state.lvl3Done = true;
      saveState();
      syncUI();
    } else {
      fb.className = 'feedback-box show err';
      fb.textContent = 'Revisa el orden lógico: si suavizas antes de unir con Mirror o dar grosor con Solidify, se generarán costuras visibles.';
    }
  });

  document.getElementById('btn-next-fase2').addEventListener('click', () => showSection('sec-fase3'));
}

// =========================================================
// Fase 3: Consolidación (Estudio de Caso)
// =========================================================
function bindFase3() {
  document.getElementById('btn-check-fase3').addEventListener('click', () => {
    const q1 = document.getElementById('case-q1').value;
    const q2 = document.getElementById('case-q2').value;
    const q3 = document.getElementById('case-q3').value;
    const fb = document.getElementById('fase3-feedback');

    if (q1 === 'mirror_half' && q2 === 'quads' && q3 === 'apply_scale') {
      fb.className = 'feedback-box show ok';
      fb.textContent = '¡Estudio de Caso Aprobado! Has consolidado un flujo de trabajo limpio, simétrico y libre de errores de escala.';
      state.fase3Done = true;
      saveState();
      syncUI();
    } else {
      fb.className = 'feedback-box show err';
      fb.textContent = 'Algunas decisiones técnicas pueden optimizarse. Revisa el uso de Mirror, la limpieza hacia Quads y Ctrl+A para aplicar escala.';
    }
  });

  document.getElementById('btn-next-fase3').addEventListener('click', () => showSection('sec-eval'));
}

// =========================================================
// Evaluación Final (10 Preguntas) y Certificado PDF
// =========================================================
function renderQuiz() {
  const container = document.getElementById('quiz-form');
  container.innerHTML = QUIZ_QUESTIONS.map((item, idx) => `
    <div class="quiz-item" id="q-box-${idx}">
      <p>${item.q}</p>
      ${item.options.map((opt, optIdx) => `
        <label class="quiz-option">
          <input type="radio" name="q_${idx}" value="${optIdx}" />
          <span>${opt}</span>
        </label>
      `).join('')}
    </div>
  `).join('');
}

function bindQuizActions() {
  document.getElementById('btn-submit-quiz').addEventListener('click', () => {
    let correctCount = 0;
    let unanswered = 0;

    QUIZ_QUESTIONS.forEach((item, idx) => {
      const selected = document.querySelector(`input[name="q_${idx}"]:checked`);
      const box = document.getElementById(`q-box-${idx}`);
      box.classList.remove('correct-q', 'wrong-q');

      if (!selected) {
        unanswered++;
        return;
      }
      if (Number(selected.value) === item.answer) {
        correctCount++;
        box.classList.add('correct-q');
      } else {
        box.classList.add('wrong-q');
      }
    });

    const resBox = document.getElementById('quiz-result-box');
    resBox.classList.remove('hidden');

    if (unanswered > 0) {
      resBox.innerHTML = `<p style="color:#fca5a5;"><strong>Atención:</strong> Te faltan ${unanswered} pregunta(s) por responder antes de calificar.</p>`;
      return;
    }

    const score = Number(((correctCount / QUIZ_QUESTIONS.length) * 10).toFixed(1));
    state.quizScore = score;

    if (score >= 7.0) {
      state.quizPassed = true;
      resBox.innerHTML = `
        <h3 style="color:#6ee7b7;">🎉 ¡Felicitaciones, ${escapeHTML(state.studentName)}! Has aprobado el taller.</h3>
        <p>Calificación obtenida: <strong>${score.toFixed(1)} / 10.0</strong> (${correctCount} de ${QUIZ_QUESTIONS.length} aciertos).</p>
        <p>Ya puedes descargar tu Certificado Oficial firmado por el <strong>Ing. Paul Zavala</strong>.</p>
      `;
      document.getElementById('btn-download-pdf').classList.remove('hidden');
      document.getElementById('btn-retry-quiz').classList.add('hidden');
    } else {
      state.quizPassed = false;
      resBox.innerHTML = `
        <h3 style="color:#fca5a5;">Calificación obtenida: ${score.toFixed(1)} / 10.0</h3>
        <p>Necesitas al menos <strong>7.0 / 10.0</strong> para obtener el certificado. Revisa las preguntas marcadas en rojo e inténtalo nuevamente.</p>
      `;
      document.getElementById('btn-retry-quiz').classList.remove('hidden');
    }

    saveState();
    syncUI();
  });

  document.getElementById('btn-retry-quiz').addEventListener('click', () => {
    renderQuiz();
    document.getElementById('quiz-result-box').classList.add('hidden');
    document.getElementById('btn-retry-quiz').classList.add('hidden');
  });

  document.getElementById('btn-download-pdf').addEventListener('click', generateCertificatePDF);
}

// =========================================================
// Generador de Certificado Oficial en PDF (Client-Side)
// =========================================================
function generateCertificatePDF() {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    alert('Error cargando la librería PDF. Verifica tu conexión a internet e inténtalo de nuevo.');
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();

  // Fondo elegante claro institucional
  doc.setFillColor(250, 250, 252);
  doc.rect(0, 0, pageW, pageH, 'F');

  // Marco exterior naranja Blender y marco interior azul
  doc.setDrawColor(232, 125, 13);
  doc.setLineWidth(2.2);
  doc.rect(10, 10, pageW - 20, pageH - 20);

  doc.setDrawColor(59, 130, 246);
  doc.setLineWidth(0.7);
  doc.rect(14, 14, pageW - 28, pageH - 28);

  // Emblema geométrico 3D superior
  doc.setFillColor(232, 125, 13);
  doc.circle(pageW / 2, 28, 7, 'F');
  doc.setFillColor(59, 130, 246);
  doc.circle(pageW / 2, 28, 3.2, 'F');

  // Encabezado
  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('CERTIFICADO DE APROBACIÓN', pageW / 2, 46, { align: 'center' });

  doc.setTextColor(232, 125, 13);
  doc.setFontSize(13);
  doc.text('TALLER INTERACTIVO DE MODELADO 3D EN BLENDER (ENFOQUE DUA)', pageW / 2, 54, { align: 'center' });

  // Cuerpo
  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.text('Se otorga el presente certificado a:', pageW / 2, 68, { align: 'center' });

  // Nombre del estudiante
  doc.setTextColor(15, 23, 42);
  doc.setFont('times', 'bolditalic');
  doc.setFontSize(28);
  doc.text(state.studentName.toUpperCase(), pageW / 2, 82, { align: 'center' });

  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.5);
  doc.line(60, 86, pageW - 60, 86);

  // Descripción de competencias
  doc.setTextColor(51, 65, 85);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  const desc = 'Por haber completado satisfactoriamente las fases de Anticipación, Construcción y Consolidación, demostrando dominio práctico en los niveles Básico (Transformaciones), Intermedio (Modelado Poligonal) y Avanzado (Modificadores y Topología).';
  const splitDesc = doc.splitTextToSize(desc, 215);
  doc.text(splitDesc, pageW / 2, 96, { align: 'center' });

  // Recuadro de Calificación y Fecha
  const today = new Date().toLocaleDateString('es-EC', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  doc.setFillColor(241, 245, 249);
  doc.roundedRect(65, 114, pageW - 130, 18, 3, 3, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(30, 41, 59);
  doc.text(`Calificación Final: ${state.quizScore.toFixed(1)} / 10.0   |   Fecha de emisión: ${today}`, pageW / 2, 125, { align: 'center' });

  // Firma Caligráfica Estilizada Vectorial (Ing. Paul Zavala)
  const sigX = pageW / 2;
  const sigY = 158;
  doc.setDrawColor(30, 58, 138);
  doc.setLineWidth(0.9);
  // Trazo caligráfico simulado
  doc.bezierCurveTo(sigX - 28, sigY - 8, sigX - 15, sigY - 22, sigX - 8, sigY - 6);
  doc.bezierCurveTo(sigX - 2, sigY + 4, sigX + 6, sigY - 16, sigX + 14, sigY - 7);
  doc.bezierCurveTo(sigX + 20, sigY - 2, sigX + 26, sigY - 12, sigX + 32, sigY - 5);
  doc.stroke();

  // Línea de firma y nombre del docente
  doc.setDrawColor(71, 85, 105);
  doc.setLineWidth(0.6);
  doc.line(sigX - 42, 163, sigX + 42, 163);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('Ing. Paul Zavala', sigX, 170, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text('Docente Facilitador del Taller', sigX, 176, { align: 'center' });

  const safeFileName = state.studentName.toLowerCase().replace(/[^a-z0-9]+/g, '_');
  doc.save(`Certificado_Blender_DUA_${safeFileName}.pdf`);
}

function escapeHTML(str) {
  return str.replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}
