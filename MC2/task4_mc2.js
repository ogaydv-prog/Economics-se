/* ==========================================
   task4_mc2.js
   MIDTERM CONTROL 2 • TASK 4: QUANTITY THEORY OF MONEY & AD CURVE (FISHER)
   AlmaU SDTE 2026 • Principles of Economics
   9 Students • Clean Integer Scenarios + Left-Aligned Sliders (Step 5) + Full Graph (No Top-Right Answer Badge)
   Bilingual (EN/RU) • Individual Input Boxes for (a), (b), (c), (d) & Auto-Grader
   ========================================== */

let mc2QTMChart = null;
const mc2Task4State = {};

function ensureTask4RadioDialStyles() {
    if (document.getElementById('t4-radio-dial-style')) return;
    const style = document.createElement('style');
    style.id = 't4-radio-dial-style';
    style.textContent = `
        input[type="range"].t4-radio-slider {
            -webkit-appearance: none;
            appearance: none;
            width: 100%;
            height: 28px;
            background: repeating-linear-gradient(
                90deg,
                rgba(148, 163, 184, 0.35) 0px,
                rgba(148, 163, 184, 0.35) 1px,
                transparent 1px,
                transparent 12px
            ), linear-gradient(to right, #0f172a, #1e293b, #0f172a);
            border: 1px solid #334155;
            border-radius: 6px;
            padding: 0 4px;
            cursor: pointer;
        }
        input[type="range"].t4-radio-slider::-webkit-slider-thumb {
            -webkit-appearance: none;
            appearance: none;
            width: 18px;
            height: 24px;
            border-radius: 3px;
            background: #e2e8f0;
            border: 1px solid #0f172a;
            box-shadow: 0 0 0 1px rgba(255,255,255,0.2), inset 0 0 0 1px #0f172a;
            position: relative;
            cursor: ew-resize;
        }
        input[type="range"].t4-slider-cyan::-webkit-slider-thumb {
            background: linear-gradient(90deg, #cbd5e1 0%, #cbd5e1 42%, #06b6d4 42%, #06b6d4 58%, #cbd5e1 58%, #cbd5e1 100%);
        }
        input[type="range"].t4-slider-emerald::-webkit-slider-thumb {
            background: linear-gradient(90deg, #cbd5e1 0%, #cbd5e1 42%, #10b981 42%, #10b981 58%, #cbd5e1 58%, #cbd5e1 100%);
        }
        input[type="range"].t4-radio-slider::-moz-range-thumb {
            width: 18px;
            height: 24px;
            border-radius: 3px;
            background: #e2e8f0;
            border: 1px solid #0f172a;
            cursor: ew-resize;
        }
    `;
    document.head.appendChild(style);
}

// 9 круглых, точных и непересекающихся вариантов для группы SE (все M и Y строго кратны 5!)
function getStudentQTMDataMC2(studentIdx) {
    const idx = ((studentIdx % 9) + 9) % 9;

    const presets = [
        { M0: 500, nomGDP0: 10000, Y0: 5000, gY: 10, piTarget: 10 }, // P0 = 2.0, V = 20, Y1 = 5500
        { M0: 600, nomGDP0: 12000, Y0: 6000, gY: 5,  piTarget: 12 }, // P0 = 2.0, V = 20, Y1 = 6300
        { M0: 700, nomGDP0: 14000, Y0: 7000, gY: 10, piTarget: 15 }, // P0 = 2.0, V = 20, Y1 = 7700
        { M0: 500, nomGDP0: 10000, Y0: 4000, gY: 5,  piTarget: 10 }, // P0 = 2.5, V = 20, Y1 = 4200
        { M0: 750, nomGDP0: 15000, Y0: 6000, gY: 10, piTarget: 12 }, // P0 = 2.5, V = 20, Y1 = 6600
        { M0: 400, nomGDP0: 8000,  Y0: 4000, gY: 15, piTarget: 10 }, // P0 = 2.0, V = 20, Y1 = 4600
        { M0: 800, nomGDP0: 16000, Y0: 8000, gY: 5,  piTarget: 15 }, // P0 = 2.0, V = 20, Y1 = 8400
        { M0: 500, nomGDP0: 12000, Y0: 6000, gY: 10, piTarget: 18 }, // P0 = 2.0, V = 24, Y1 = 6600
        { M0: 600, nomGDP0: 15000, Y0: 5000, gY: 12, piTarget: 10 }  // P0 = 3.0, V = 25, Y1 = 5600
    ];

    const p = presets[idx];
    const P0 = Number((p.nomGDP0 / p.Y0).toFixed(2));
    const V = Number((p.nomGDP0 / p.M0).toFixed(2));
    const Y1 = Number((p.Y0 * (1 + p.gY / 100)).toFixed(2));
    const nomGDP1_constM = p.nomGDP0;
    const P1_constM = Number((p.nomGDP0 / Y1).toFixed(4));
    const M_stable = Number((p.M0 * (1 + p.gY / 100)).toFixed(2));
    const P_target = Number((P0 * (1 + p.piTarget / 100)).toFixed(4));
    const M_target = Number((M_stable * (1 + p.piTarget / 100)).toFixed(2));

    return {
        M0: p.M0,
        V,
        nomGDP0: p.nomGDP0,
        P0,
        Y0: p.Y0,
        gY: p.gY,
        piTarget: p.piTarget,
        Y1,
        nomGDP1_constM,
        P1_constM,
        M_stable,
        P_target,
        M_target
    };
}

function snapToStep5(val, min, max) {
    const snapped = Math.round(val / 5) * 5;
    return Math.max(min, Math.min(max, snapped));
}

function renderTask4MC2(studentIdx, lang) {
    ensureTask4RadioDialStyles();
    const container = document.getElementById('task4-container');
    if (!container) return;

    const d = getStudentQTMDataMC2(studentIdx);
    const isEn = lang === 'en';
    const unit = isEn ? 'B' : 'млрд';

    const MIN_M = 200;
    const MAX_M = 1500;
    const MIN_Y = 2000;
    const MAX_Y = 10000;

    if (!mc2Task4State[studentIdx]) {
        mc2Task4State[studentIdx] = {
            sliderM: MIN_M,
            sliderY: MIN_Y,
            ansP0: '',
            ansV: '',
            ansNomGDPText: '',
            ansP1: '',
            ansMStable: '',
            ansMTarget: ''
        };
    } else {
        mc2Task4State[studentIdx].sliderM = snapToStep5(mc2Task4State[studentIdx].sliderM, MIN_M, MAX_M);
        mc2Task4State[studentIdx].sliderY = snapToStep5(mc2Task4State[studentIdx].sliderY, MIN_Y, MAX_Y);
    }
    const st = mc2Task4State[studentIdx];

    const title = isEn
        ? 'Task 4: Quantity Theory of Money, AD Curve & Central Bank Inflation Targeting'
        : 'Задание 4: Количественная теория денег, кривая AD и таргетирование инфляции';

    const conditionHTML = isEn ? `
        <div class="space-y-3 text-xs md:text-sm text-slate-200 leading-relaxed">
            <p class="font-semibold text-cyan-300">Monetary & Macroeconomic Data (Variant #${studentIdx + 1}):</p>
            <p class="text-slate-300">
                In the current year, the money supply in the economy is <span class="text-white font-mono font-bold">M = $${d.M0} ${unit}</span>, Nominal GDP equals <span class="text-white font-mono font-bold">$${d.nomGDP0.toLocaleString()} ${unit}</span>, and Real GDP equals <span class="text-white font-mono font-bold">Y = $${d.Y0.toLocaleString()} ${unit}</span>.
                Forecasts for next year indicate that the velocity of money will remain constant (<span class="text-cyan-300 font-mono font-bold">V = const</span>), while Real GDP will grow by <span class="text-emerald-300 font-mono font-bold">${d.gY}%</span>.
            </p>
            <div class="bg-slate-950/80 border border-slate-800 rounded-lg p-3 text-xs text-slate-400">
                <strong>Interactive Graph Instructions:</strong> Use the radio-dial sliders below (step = 5) to shift the Aggregate Demand hyperbola <code class="text-cyan-300">AD (M × V = P × Y)</code> and the vertical Real Output line <code class="text-emerald-300">Y</code>, perform your calculations, and fill in all answer boxes (a)–(d).
            </div>
        </div>
    ` : `
        <div class="space-y-3 text-xs md:text-sm text-slate-200 leading-relaxed">
            <p class="font-semibold text-cyan-300">Исходные макроэкономические данные (Вариант №${studentIdx + 1}):</p>
            <p class="text-slate-300">
                В текущем году денежная масса в экономике составляет <span class="text-white font-mono font-bold">M = $${d.M0} ${unit}</span>, Номинальный ВВП равен <span class="text-white font-mono font-bold">$${d.nomGDP0.toLocaleString()} ${unit}</span>, а Реальный ВВП составляет <span class="text-white font-mono font-bold">Y = $${d.Y0.toLocaleString()} ${unit}</span>.
                По прогнозу на следующий год скорость обращения денег останется неизменной (<span class="text-cyan-300 font-mono font-bold">V = const</span>), а Реальный ВВП вырастет на <span class="text-emerald-300 font-mono font-bold">${d.gY}%</span>.
            </p>
            <div class="bg-slate-950/80 border border-slate-800 rounded-lg p-3 text-xs text-slate-400">
                <strong>Инструкция к графику:</strong> Используйте ползунки-шкалы ниже (шаг = 5), чтобы сдвигать гиперболу совокупного спроса <code class="text-cyan-300">AD (M × V = P × Y)</code> и вертикаль реального выпуска <code class="text-emerald-300">Y</code>, выполните расчёты и заполните все поля ответов в пунктах (a)–(d).
            </div>
        </div>
    `;

    container.innerHTML = `
        <div class="space-y-6">
            <!-- Header & Problem Statement -->
            <div class="card p-6 border-t-2 border-cyan-500 space-y-4">
                <div class="flex flex-wrap justify-between items-center gap-3">
                    <span class="text-xs bg-cyan-500/10 text-cyan-400 px-3 py-1 rounded-md border border-cyan-500/20 uppercase font-black tracking-widest">
                        ${isEn ? 'Task 4 • Quantity Theory of Money (20 pts)' : 'Задание 4 • Количественная теория денег (20 баллов)'}
                    </span>
                    <span class="text-xs font-mono text-slate-400">
                        M × V = P × Y
                    </span>
                </div>
                <h3 class="text-lg md:text-xl font-bold text-white">${title}</h3>
                ${conditionHTML}
            </div>

            <!-- Interactive Workspace -->
            <div class="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                
                <!-- Left Column: Radio-Dial Sliders & Answer Boxes (a)-(d) (6 cols) -->
                <div class="xl:col-span-6 space-y-4">
                    
                    <!-- Sliders Control Card -->
                    <div class="card p-5 space-y-3.5">
                        <div class="flex justify-between items-center border-b border-slate-800 pb-2">
                            <span class="text-xs font-bold uppercase tracking-wider text-cyan-400">
                                ${isEn ? 'AD Curve & Real Output Sliders (Step 5)' : 'Шкалы кривой AD и выпуска Y (шаг 5)'}
                            </span>
                            <button type="button" onclick="resetTask4Sliders()" class="text-xs text-slate-400 hover:text-rose-400 underline">
                                ${isEn ? 'Reset to Start' : 'Сбросить в начало'}
                            </button>
                        </div>

                        <!-- Slider 1: Money Supply M -->
                        <div class="bg-slate-950/90 p-3 rounded-xl border border-slate-800 space-y-1.5">
                            <div class="flex justify-between text-xs font-semibold">
                                <span class="text-slate-300">${isEn ? 'Money Supply M (shifts AD curve):' : 'Денежная масса M (сдвиг кривой AD):'}</span>
                                <span id="t4-val-m" class="font-mono font-bold text-cyan-400">$${st.sliderM} ${unit}</span>
                            </div>
                            <input type="range" id="t4-slide-m" min="${MIN_M}" max="${MAX_M}" step="5" value="${st.sliderM}" oninput="updateTask4Chart()" class="t4-radio-slider t4-slider-cyan">
                        </div>

                        <!-- Slider 2: Real Output Y -->
                        <div class="bg-slate-950/90 p-3 rounded-xl border border-slate-800 space-y-1.5">
                            <div class="flex justify-between text-xs font-semibold">
                                <span class="text-slate-300">${isEn ? 'Real GDP Y (shifts vertical Y line):' : 'Реальный ВВП Y (сдвиг вертикали Y):'}</span>
                                <span id="t4-val-y" class="font-mono font-bold text-emerald-400">$${st.sliderY.toLocaleString()} ${unit}</span>
                            </div>
                            <input type="range" id="t4-slide-y" min="${MIN_Y}" max="${MAX_Y}" step="5" value="${st.sliderY}" oninput="updateTask4Chart()" class="t4-radio-slider t4-slider-emerald">
                        </div>
                    </div>

                    <!-- Questions (a), (b), (c), (d) Input Fields -->
                    <div class="card p-5 space-y-4 border-t-2 border-amber-500">
                        <h4 class="text-xs font-black uppercase tracking-wider text-amber-300">
                            ${isEn ? 'Answer Boxes (a) – (d)' : 'Поля ответов по пунктам (a) – (d)'}
                        </h4>

                        <!-- Question (a) -->
                        <div class="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 space-y-2">
                            <p class="text-xs font-semibold text-slate-200">
                                ${isEn
                                    ? 'a) Calculate the current Price Level (P₀) and Velocity of Money (V):'
                                    : 'a) Определите текущий уровень цен (P₀) и скорость обращения денег (V):'}
                            </p>
                            <div class="grid grid-cols-2 gap-3">
                                <div>
                                    <label class="text-[11px] text-slate-400 block mb-1">P₀ =</label>
                                    <input type="number" step="0.01" id="t4-ans-p0" value="${st.ansP0}" oninput="saveTask4Field('ansP0', this.value)"
                                           placeholder="P₀" class="w-full bg-slate-900 border border-slate-700 focus:border-cyan-500 rounded-lg px-3 py-2 text-xs font-mono font-bold text-white outline-none">
                                </div>
                                <div>
                                    <label class="text-[11px] text-slate-400 block mb-1">V =</label>
                                    <input type="number" step="0.1" id="t4-ans-v" value="${st.ansV}" oninput="saveTask4Field('ansV', this.value)"
                                           placeholder="V" class="w-full bg-slate-900 border border-slate-700 focus:border-cyan-500 rounded-lg px-3 py-2 text-xs font-mono font-bold text-white outline-none">
                                </div>
                            </div>
                        </div>

                        <!-- Question (b) -->
                        <div class="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 space-y-2.5">
                            <p class="text-xs font-semibold text-slate-200">
                                ${isEn
                                    ? `b) Next year, V = const, Real GDP grows by ${d.gY}%, and Money Supply remains unchanged (M = $${d.M0} ${unit}). How will Nominal GDP change, and what will the new Price Level (P₁) be?`
                                    : `b) В следующем году V = const, Реальный ВВП вырастет на ${d.gY}%, а денежная масса не изменится (M = $${d.M0} ${unit}). Как изменится номинальный ВВП и чему станет равен новый уровень цен (P₁)?`}
                            </p>
                            <div class="space-y-2">
                                <div>
                                    <label class="text-[11px] text-slate-400 block mb-1">
                                        ${isEn ? 'How will Nominal GDP change? (explain in words/numbers):' : 'Как изменится номинальный ВВП? (впишите вывод словами или цифрами):'}
                                    </label>
                                    <input type="text" id="t4-ans-nomgdp-text" value="${st.ansNomGDPText}" oninput="saveTask4Field('ansNomGDPText', this.value)"
                                           placeholder="${isEn ? 'Write how Nominal GDP changes...' : 'Напишите, как изменится номинальный ВВП...'}"
                                           class="w-full bg-slate-900 border border-slate-700 focus:border-cyan-500 rounded-lg px-3 py-2 text-xs text-white outline-none">
                                </div>
                                <div>
                                    <label class="text-[11px] text-slate-400 block mb-1">
                                        ${isEn ? 'New Price Level (P₁):' : 'Новый уровень цен (P₁):'}
                                    </label>
                                    <input type="number" step="0.01" id="t4-ans-p1" value="${st.ansP1}" oninput="saveTask4Field('ansP1', this.value)"
                                           placeholder="P₁" class="w-full bg-slate-900 border border-slate-700 focus:border-cyan-500 rounded-lg px-3 py-2 text-xs font-mono font-bold text-white outline-none">
                                </div>
                            </div>
                        </div>

                        <!-- Question (c) -->
                        <div class="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 space-y-2">
                            <p class="text-xs font-semibold text-slate-200">
                                ${isEn
                                    ? `c) What Money Supply (M) must the Central Bank provide next year (at ${d.gY}% real GDP growth) to keep the Price Level unchanged (0% inflation)?`
                                    : `c) Какое предложение денег (M) должен обеспечить Центральный банк в следующем году (при росте реального ВВП на ${d.gY}%), чтобы уровень цен остался неизменным (инфляция 0%)?`}
                            </p>
                            <input type="number" step="0.1" id="t4-ans-mstable" value="${st.ansMStable}" oninput="saveTask4Field('ansMStable', this.value)"
                                   placeholder="${isEn ? 'M ($ B)' : 'M ($ млрд)'}"
                                   class="w-full bg-slate-900 border border-slate-700 focus:border-cyan-500 rounded-lg px-3 py-2 text-xs font-mono font-bold text-white outline-none">
                        </div>

                        <!-- Question (d) -->
                        <div class="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 space-y-2">
                            <p class="text-xs font-semibold text-slate-200">
                                ${isEn
                                    ? `d) What Money Supply (M) must the Central Bank set next year if the inflation target is ${d.piTarget}%?`
                                    : `d) Какое предложение денег (M) должен установить Центральный банк в следующем году, если целевая инфляция составляет ${d.piTarget}%?`}
                            </p>
                            <input type="number" step="0.1" id="t4-ans-mtarget" value="${st.ansMTarget}" oninput="saveTask4Field('ansMTarget', this.value)"
                                   placeholder="${isEn ? 'M ($ B)' : 'M ($ млрд)'}"
                                   class="w-full bg-slate-900 border border-slate-700 focus:border-cyan-500 rounded-lg px-3 py-2 text-xs font-mono font-bold text-white outline-none">
                        </div>

                    </div>
                </div>

                <!-- Right Column: Fisher AD Hyperbola & Real Output Graph (6 cols, без цифр на верхней плашке) -->
                <div class="xl:col-span-6 flex flex-col items-center justify-center sticky top-24">
                    <div class="w-full bg-white rounded-2xl p-4 border border-slate-300 shadow-2xl">
                        <div class="flex justify-between items-center mb-2 px-1">
                            <span class="text-[11px] font-mono font-bold uppercase text-slate-600">
                                ${isEn ? 'Aggregate Demand Curve: Y = (M × V) / P' : 'Кривая совокупного спроса: Y = (M × V) / P'}
                            </span>
                        </div>
                        <div class="w-full h-[460px] relative">
                            <canvas id="mc2QTMCanvas"></canvas>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    `;

    initTask4ChartMC2(studentIdx);
}

function saveTask4Field(field, val) {
    if (typeof currentStudentIdx !== 'undefined' && currentStudentIdx !== -1 && mc2Task4State[currentStudentIdx]) {
        mc2Task4State[currentStudentIdx][field] = val;
    }
}

function resetTask4Sliders() {
    if (typeof currentStudentIdx === 'undefined' || currentStudentIdx === -1) return;
    mc2Task4State[currentStudentIdx].sliderM = 200;
    mc2Task4State[currentStudentIdx].sliderY = 2000;
    const mEl = document.getElementById('t4-slide-m');
    const yEl = document.getElementById('t4-slide-y');
    if (mEl) mEl.value = 200;
    if (yEl) yEl.value = 2000;
    updateTask4Chart();
}

function initTask4ChartMC2(studentIdx) {
    const canvas = document.getElementById('mc2QTMCanvas');
    if (!canvas || typeof Chart === 'undefined') return;
    const ctx = canvas.getContext('2d');

    if (mc2QTMChart) {
        mc2QTMChart.destroy();
    }

    const isEn = currentLang === 'en';
    mc2QTMChart = new Chart(ctx, {
        type: 'line',
        data: { datasets: [] },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            scales: {
                x: {
                    type: 'linear',
                    min: 0,
                    max: 10000,
                    title: {
                        display: true,
                        text: isEn ? 'Real GDP, Y ($ B)' : 'Реальный ВВП, Y ($ млрд)',
                        color: '#111827',
                        font: { size: 12, weight: 'bold' }
                    },
                    ticks: { color: '#111827', font: { weight: 'bold' }, stepSize: 1000 },
                    grid: { color: '#e5e7eb' }
                },
                y: {
                    type: 'linear',
                    min: 0,
                    max: 4.0,
                    title: {
                        display: true,
                        text: isEn ? 'Price Level, P' : 'Уровень цен, P',
                        color: '#111827',
                        font: { size: 12, weight: 'bold' }
                    },
                    ticks: { color: '#111827', font: { weight: 'bold' }, stepSize: 0.5 },
                    grid: { color: '#e5e7eb' }
                }
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: { color: '#111827', font: { size: 11, weight: 'bold' } }
                }
            }
        }
    });

    updateTask4Chart();
}

function updateTask4Chart() {
    if (typeof currentStudentIdx === 'undefined' || currentStudentIdx === -1 || !mc2QTMChart) return;
    const d = getStudentQTMDataMC2(currentStudentIdx);
    const isEn = currentLang === 'en';
    const unit = isEn ? 'B' : 'млрд';

    const rawM = parseFloat(document.getElementById('t4-slide-m').value);
    const rawY = parseFloat(document.getElementById('t4-slide-y').value);
    const curM = snapToStep5(rawM, 200, 1500);
    const curY = snapToStep5(rawY, 2000, 10000);

    document.getElementById('t4-slide-m').value = curM;
    document.getElementById('t4-slide-y').value = curY;

    mc2Task4State[currentStudentIdx].sliderM = curM;
    mc2Task4State[currentStudentIdx].sliderY = curY;

    document.getElementById('t4-val-m').innerText = `$${curM} ${unit}`;
    document.getElementById('t4-val-y').innerText = `$${curY.toLocaleString()} ${unit}`;

    const V = d.V;
    const basePY = d.M0 * V;
    const curPY = curM * V;
    const curP = curPY / curY;

    const maxAxisX = Math.max(10000, Math.ceil((curY * 1.25) / 1000) * 1000);
    const maxAxisY = Math.max(4.0, Math.ceil((curP * 1.3) * 2) / 2);

    mc2QTMChart.options.scales.x.max = maxAxisX;
    mc2QTMChart.options.scales.y.max = maxAxisY;

    const ad0Pts = [];
    const ad1Pts = [];
    for (let p = 0.25; p <= maxAxisY; p += 0.05) {
        const y0 = basePY / p;
        if (y0 <= maxAxisX) ad0Pts.push({ x: y0, y: p });

        const y1 = curPY / p;
        if (y1 <= maxAxisX) ad1Pts.push({ x: y1, y: p });
    }

    mc2QTMChart.data.datasets = [
        {
            label: isEn ? 'Base AD₀ (M₀)' : 'Базовая AD₀ (M₀)',
            data: ad0Pts,
            borderColor: '#94a3b8',
            borderWidth: 2,
            borderDash: [6, 5],
            pointRadius: 0,
            tension: 0.25
        },
        {
            label: isEn ? 'Active AD (M)' : 'Текущая AD (M)',
            data: ad1Pts,
            borderColor: '#0284c7',
            borderWidth: 3,
            pointRadius: 0,
            tension: 0.25
        },
        {
            label: isEn ? 'Real GDP (Y)' : 'Реальный ВВП (Y)',
            data: [{ x: curY, y: 0 }, { x: curY, y: maxAxisY }],
            borderColor: '#059669',
            borderWidth: 2.5,
            pointRadius: 0
        },
        {
            label: isEn ? 'Projection P' : 'Проекция уровня цен P',
            data: [{ x: 0, y: curP }, { x: curY, y: curP }],
            borderColor: '#d97706',
            borderWidth: 1.5,
            borderDash: [5, 5],
            pointRadius: 0
        },
        {
            label: isEn ? 'Base Point E₀' : 'Базовая точка E₀',
            data: [{ x: d.Y0, y: d.P0 }],
            backgroundColor: '#64748b',
            borderColor: '#ffffff',
            borderWidth: 2,
            pointRadius: 5
        },
        {
            label: isEn ? 'Current Point E' : 'Текущая точка E',
            data: [{ x: curY, y: curP }],
            backgroundColor: '#f59e0b',
            borderColor: '#111827',
            borderWidth: 2,
            pointRadius: 7
        }
    ];

    mc2QTMChart.update();
}

// ==========================================
// ФУНКЦИЯ АВТОМАТИЧЕСКОЙ ОЦЕНКИ ЗАДАНИЯ 4 ДЛЯ ДВИЖКА
// ==========================================
function gradeTask4MC2(studentIdx) {
    const d = getStudentQTMDataMC2(studentIdx);
    const st = mc2Task4State[studentIdx] || {};
    let score = 0;

    const parseNum = (v) => parseFloat(String(v || '').replace(',', '.'));

    const p0Val = parseNum(st.ansP0);
    const vVal = parseNum(st.ansV);
    const p1Val = parseNum(st.ansP1);
    const mStableVal = parseNum(st.ansMStable);
    const mTargetVal = parseNum(st.ansMTarget);
    const nomText = String(st.ansNomGDPText || '').toLowerCase().trim();

    const checks = {
        p0Ok: !isNaN(p0Val) && Math.abs(p0Val - d.P0) <= 0.05,
        vOk: !isNaN(vVal) && Math.abs(vVal - d.V) <= 0.2,
        nomTextOk: false,
        p1Ok: !isNaN(p1Val) && Math.abs(p1Val - d.P1_constM) <= 0.03,
        mStableOk: !isNaN(mStableVal) && Math.abs(mStableVal - d.M_stable) <= 2,
        mTargetOk: !isNaN(mTargetVal) && Math.abs(mTargetVal - d.M_target) <= 2
    };

    const unchangedKeywords = ['не измен', 'останет', 'прежн', 'unchang', 'constant', 'same', 'remain', '0%', 'const', String(d.nomGDP0)];
    if (nomText.length >= 2 && unchangedKeywords.some(kw => nomText.includes(kw))) {
        checks.nomTextOk = true;
    }

    if (checks.p0Ok) score += 3;
    if (checks.vOk) score += 3;
    if (checks.nomTextOk) score += 3;
    if (checks.p1Ok) score += 3;
    if (checks.mStableOk) score += 4;
    if (checks.mTargetOk) score += 4;

    return {
        score,
        checks,
        studentState: { ...st },
        expected: {
            P0: d.P0,
            V: d.V,
            nomGDP0: d.nomGDP0,
            P1_constM: d.P1_constM,
            M_stable: d.M_stable,
            M_target: d.M_target
        }
    };
}
