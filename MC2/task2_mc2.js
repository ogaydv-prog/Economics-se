/* ==========================================
   task2_mc2.js
   MIDTERM CONTROL 2 • TASK 2: GDP & NATIONAL ACCOUNTS (SANKEY)
   AlmaU SDTE 2026 • Economics (Software Engineering)
   9 Students • Expenditure (Red) -> Income (Blue) • Dual Depreciation • Lock on Build
   ========================================== */

let mc2SankeyChart = null;
let mc2GoogleChartsReady = false;

function initGoogleChartsForTask2() {
    const loadPackage = () => {
        if (typeof google !== 'undefined' && google.charts) {
            google.charts.load('current', { packages: ['sankey'] });
            google.charts.setOnLoadCallback(() => {
                mc2GoogleChartsReady = true;
            });
        }
    };

    if (typeof google !== 'undefined' && google.charts) {
        loadPackage();
    } else if (!document.getElementById('google-charts-loader-script')) {
        const script = document.createElement('script');
        script.id = 'google-charts-loader-script';
        script.src = 'https://www.gstatic.com/charts/loader.js';
        script.onload = loadPackage;
        document.head.appendChild(script);
    }
}

initGoogleChartsForTask2();

// Генератор персонального сбалансированного набора данных для 9 студентов SE (с уникальными числами)
function getStudentGDPDataMC2(studentIdx) {
    const s = (studentIdx % 9) + 1;

    // 1. ДОХОДНЫЙ МЕТОД (Income Approach / GDI)
    const wages = 335 + s * 19;
    const rent = 42 + s * 6;
    const interest = 38 + s * 5;
    const proprietors = 61 + s * 7;
    const dividends = 52 + s * 6;
    const retainedEarnings = 68 + s * 8;
    const corpTax = 44 + s * 4;
    const indirectTaxes = 73 + s * 7;
    const depreciation = 59 + s * 6;
    const netForeignFactor = 18 + s * 4;

    const exactGDP = wages + rent + interest + proprietors + dividends + retainedEarnings + corpTax + indirectTaxes + depreciation + netForeignFactor;

    // 2. РАСХОДНЫЙ МЕТОД (Expenditure Approach / GDP) — строго равен exactGDP с Чистыми инвестициями (I_net)
    const consumption = Math.round(exactGDP * 0.55) + s;
    const govPurchases = Math.round(exactGDP * 0.19);
    const netExports = 16 + s * 4;
    const netInvestment = exactGDP - consumption - govPurchases - netExports;

    // 3. ЛОВУШКИ / СТАТЬИ, НЕ ВХОДЯЩИЕ В ВВП (Exclude / Not in GDP)
    const socialTransfers = 82 + s * 7;
    const budgetDeficit = 33 + s * 5;
    const publicDebt = 415 + s * 29;
    const householdSavings = 91 + s * 8;
    const stockResales = 107 + s * 9;

    const items = [
        { id: "cons", val: consumption, cat: ["expenditure"], allowDualIE: false, en: "Personal Consumption Expenditures (C)", ru: "Потребительские расходы домохозяйств (C)" },
        { id: "inv", val: netInvestment, cat: ["expenditure"], allowDualIE: false, en: "Net Private Domestic Investment (I_net)", ru: "Чистые частные внутренние инвестиции (I_net)" },
        { id: "gov", val: govPurchases, cat: ["expenditure"], allowDualIE: false, en: "Government Purchases of Goods & Services (G)", ru: "Государственные закупки товаров и услуг (G)" },
        { id: "nx", val: netExports, cat: ["expenditure"], allowDualIE: false, en: "Net Exports (NX = Exports − Imports)", ru: "Чистый экспорт (NX = Экспорт − Импорт)" },

        { id: "wages", val: wages, cat: ["income"], allowDualIE: false, en: "Compensation of Employees (Wages & Salaries)", ru: "Заработная плата наёмных работников" },
        { id: "rent", val: rent, cat: ["income"], allowDualIE: false, en: "Rental Income of Persons", ru: "Рентный доход" },
        { id: "interest", val: interest, cat: ["income"], allowDualIE: false, en: "Net Interest Income", ru: "Процентный доход" },
        { id: "proprietors", val: proprietors, cat: ["income"], allowDualIE: false, en: "Proprietors' Income (Unincorporated Business)", ru: "Доход от собственности (некорпоративный сектор)" },
        { id: "dividends", val: dividends, cat: ["income"], allowDualIE: false, en: "Corporate Dividends Paid", ru: "Дивиденды корпораций" },
        { id: "retained", val: retainedEarnings, cat: ["income"], allowDualIE: false, en: "Undistributed Corporate Profits (Retained Earnings)", ru: "Нераспределённая прибыль корпораций" },
        { id: "corptax", val: corpTax, cat: ["income"], allowDualIE: false, en: "Corporate Income Taxes (CIT)", ru: "Налог на прибыль корпораций (КПН)" },
        { id: "indtax", val: indirectTaxes, cat: ["income"], allowDualIE: false, en: "Indirect Business Taxes (Sales & Excise Taxes)", ru: "Косвенные налоги на бизнес" },
        { id: "depr", val: depreciation, cat: ["expenditure", "income"], allowDualIE: true, en: "Depreciation (Consumption of Fixed Capital)", ru: "Амортизация основного капитала" },
        { id: "nffi", val: netForeignFactor, cat: ["income"], allowDualIE: false, en: "Net Foreign Factor Income (NFFI)", ru: "Чистые факторные доходы из-за рубежа" },

        { id: "transfers", val: socialTransfers, cat: ["exclude"], allowDualIE: false, en: "Government Social Transfers & Pensions", ru: "Государственные социальные выплаты и пенсии" },
        { id: "deficit", val: budgetDeficit, cat: ["exclude"], allowDualIE: false, en: "Annual Government Budget Deficit", ru: "Годовой дефицит государственного бюджета" },
        { id: "debt", val: publicDebt, cat: ["exclude"], allowDualIE: false, en: "Accumulated National Public Debt", ru: "Накопленный государственный долг" },
        { id: "savings", val: householdSavings, cat: ["exclude"], allowDualIE: false, en: "Personal Household Savings", ru: "Личные сбережения домохозяйств" },
        { id: "resales", val: stockResales, cat: ["exclude"], allowDualIE: false, en: "Stock Market Resales & Used Housing Purchases", ru: "Перепродажа акций и покупка подержанного жилья" }
    ];

    const pseudoRandom = (seed) => {
        let x = Math.sin(seed * 89.417) * 37193.137;
        return x - Math.floor(x);
    };

    let shuffled = [...items];
    for (let i = shuffled.length - 1; i > 0; i--) {
        let j = Math.floor(pseudoRandom(s * 149 + i * 23) * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return {
        exactGDP,
        items: shuffled
    };
}

// Хранилище выбора студента и флага блокировки после фиксации графика
const mc2Task2Selections = {};
const mc2Task2Locked = {};

function getSelectedTask2Cats(studentIdx, itemId) {
    const map = mc2Task2Selections[studentIdx] || {};
    const raw = map[itemId];
    if (Array.isArray(raw)) return raw;
    if (typeof raw === 'string' && raw) return [raw];
    return [];
}

function toggleTask2Choice(studentIdx, itemId, catName, allowDualIE = false) {
    // Если студент уже зафиксировал выбор (построил график), редактирование запрещено
    if (mc2Task2Locked[studentIdx]) {
        if (typeof notify === 'function') {
            notify(
                currentLang === 'en'
                    ? "Your selection is locked after building the Sankey diagram!"
                    : "Выбор зафиксирован после построения графика — изменение запрещено!",
                true
            );
        }
        ['expenditure', 'income', 'exclude'].forEach(c => {
            const el = document.querySelector(`input[name="t2-${itemId}-${c}"]`);
            if (el) el.checked = getSelectedTask2Cats(studentIdx, itemId).includes(c);
        });
        return;
    }

    if (!mc2Task2Selections[studentIdx]) {
        mc2Task2Selections[studentIdx] = {};
    }
    let current = [...getSelectedTask2Cats(studentIdx, itemId)];

    if (catName === 'exclude') {
        current = current.includes('exclude') ? [] : ['exclude'];
    } else if (allowDualIE && (catName === 'expenditure' || catName === 'income')) {
        // Для амортизации разрешено нажимать ОБЕ кнопки (Расход и Доход одновременно)
        current = current.filter(c => c !== 'exclude');
        if (current.includes(catName)) {
            current = current.filter(c => c !== catName);
        } else {
            current.push(catName);
        }
    } else {
        current = current.includes(catName) ? [] : [catName];
    }

    mc2Task2Selections[studentIdx][itemId] = current;

    ['expenditure', 'income', 'exclude'].forEach(c => {
        const el = document.querySelector(`input[name="t2-${itemId}-${c}"]`);
        if (el) el.checked = current.includes(c);
    });
}

function renderTask2MC2(studentIdx, lang) {
    const container = document.getElementById('task2-container');
    if (!container) return;

    const data = getStudentGDPDataMC2(studentIdx);
    const isEn = lang === 'en';
    const unit = isEn ? 'bln ₸' : 'млрд ₸';
    const isLocked = !!mc2Task2Locked[studentIdx];

    const title = isEn
        ? 'Task 2: National Accounts Reconstruction & GDP Circular Flow (Sankey)'
        : 'Задание 2: Реконструкция СНС и кругооборот ВВП (диаграмма Санки)';
    const desc = isEn
        ? 'Classify all 19 macroeconomic indicators below into Expenditure Approach (Red, with Net Investment), Income Approach (Blue), or Not in GDP. Only Depreciation can be selected in both Expenditure and Income (merging with Net Investment to form Gross Investment). Warning: clicking "Build Sankey & Lock Answer" permanently locks your choices!'
        : 'Классифицируйте все 19 макроэкономических показателей ниже по методу расходов (Красный, с чистыми инвестициями), методу доходов (Синий) или отметьте «Не ВВП». Одновременно отметить «Расход» и «Доход» можно только для амортизации (на графике она объединяется с чистыми инвестициями в валовые инвестиции). Внимание: после нажатия кнопки построения графика выбор окончательно фиксируется!';

    let rowsHTML = '';
    data.items.forEach((item, idx) => {
        const label = isEn ? item.en : item.ru;
        const selectedCats = getSelectedTask2Cats(studentIdx, item.id);
        const dualFlag = item.allowDualIE ? 'true' : 'false';
        const disabledAttr = isLocked ? 'disabled' : '';
        const cursorClass = isLocked ? 'cursor-not-allowed opacity-85' : 'cursor-pointer';

        rowsHTML += `
            <tr class="border-b border-slate-800/80 hover:bg-slate-800/40 transition">
                <td class="py-2.5 px-3 text-xs text-slate-400 font-mono">${idx + 1}</td>
                <td class="py-2.5 px-3 text-xs md:text-sm text-slate-200 font-medium">${label}</td>
                <td class="py-2.5 px-3 text-right font-mono font-bold text-indigo-300 text-xs md:text-sm whitespace-nowrap">${item.val} ${unit}</td>
                <td class="py-2.5 px-2 text-center">
                    <div class="inline-flex rounded-lg bg-slate-950 p-1 border border-slate-800 gap-1">
                        <!-- 1. РАСХОД (КРАСНЫЙ) -->
                        <label class="${cursorClass}">
                            <input type="checkbox" name="t2-${item.id}-expenditure" value="expenditure" ${selectedCats.includes('expenditure') ? 'checked' : ''} ${disabledAttr} onchange="toggleTask2Choice(${studentIdx}, '${item.id}', 'expenditure', ${dualFlag})" class="peer sr-only">
                            <span class="block px-2.5 py-1 rounded text-[11px] font-bold text-slate-400 peer-checked:bg-rose-600 peer-checked:text-white transition">
                                ${isEn ? 'Expend.' : 'Расход'}
                            </span>
                        </label>
                        <!-- 2. ДОХОД (СИНИЙ) -->
                        <label class="${cursorClass}">
                            <input type="checkbox" name="t2-${item.id}-income" value="income" ${selectedCats.includes('income') ? 'checked' : ''} ${disabledAttr} onchange="toggleTask2Choice(${studentIdx}, '${item.id}', 'income', ${dualFlag})" class="peer sr-only">
                            <span class="block px-2.5 py-1 rounded text-[11px] font-bold text-slate-400 peer-checked:bg-blue-600 peer-checked:text-white transition">
                                ${isEn ? 'Income' : 'Доход'}
                            </span>
                        </label>
                        <!-- 3. НЕ ВВП -->
                        <label class="${cursorClass}">
                            <input type="checkbox" name="t2-${item.id}-exclude" value="exclude" ${selectedCats.includes('exclude') ? 'checked' : ''} ${disabledAttr} onchange="toggleTask2Choice(${studentIdx}, '${item.id}', 'exclude', ${dualFlag})" class="peer sr-only">
                            <span class="block px-2.5 py-1 rounded text-[11px] font-bold text-slate-400 peer-checked:bg-slate-700 peer-checked:text-amber-300 transition">
                                ${isEn ? 'Not GDP' : 'Не ВВП'}
                            </span>
                        </label>
                    </div>
                </td>
            </tr>
        `;
    });

    const footerActionsHTML = isLocked
        ? `
            <div class="mt-4 pt-4 border-t border-slate-800 flex flex-wrap justify-between items-center gap-3">
                <span class="text-xs font-mono font-bold text-amber-400 flex items-center gap-1.5">
                    🔒 ${isEn ? 'Selection Locked & Recorded' : 'Выбор зафиксирован (изменение заблокировано)'}
                </span>
                <button type="button" onclick="buildTask2Sankey(true)" class="px-4 py-2 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 transition">
                    🔄 ${isEn ? 'Redraw Sankey' : 'Обновить вид графика'}
                </button>
            </div>
        `
        : `
            <div class="mt-4 pt-4 border-t border-slate-800 flex flex-wrap justify-between items-center gap-3">
                <button type="button" onclick="resetTask2MC2()" class="px-4 py-2.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 transition">
                    ↺ ${isEn ? 'Clear Selections' : 'Сбросить выбор'}
                </button>
                <button type="button" onclick="buildTask2Sankey()" class="px-5 py-2.5 rounded-lg text-xs md:text-sm font-bold bg-gradient-to-r from-rose-600 to-blue-600 hover:from-rose-500 hover:to-blue-500 text-white shadow-lg transition">
                    📊 ${isEn ? 'Build Sankey & Lock Answer' : 'Построить Санки и Зафиксировать'}
                </button>
            </div>
        `;

    container.innerHTML = `
        <div class="space-y-6">
            <div class="card p-6 border-t-2 border-indigo-500 space-y-2">
                <div class="flex flex-wrap justify-between items-center gap-3">
                    <span class="text-xs bg-indigo-500/10 text-indigo-400 px-3 py-1 rounded-md border border-indigo-500/20 uppercase font-black tracking-widest">
                        ${isEn ? 'Task 2 • National Accounts (20 pts)' : 'Задание 2 • Система национальных счетов (20 баллов)'}
                    </span>
                    <span class="text-xs font-mono text-slate-400">
                        ${isEn ? 'Variant #' + (studentIdx + 1) : 'Вариант №' + (studentIdx + 1)}
                    </span>
                </div>
                <h3 class="text-lg md:text-xl font-bold text-white">${title}</h3>
                <p class="text-xs md:text-sm text-slate-300 leading-relaxed">${desc}</p>
            </div>

            <div class="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                <div class="xl:col-span-6 card p-4 overflow-x-auto custom-scrollbar">
                    <table class="w-full text-left border-collapse">
                        <thead>
                            <tr class="border-b border-slate-700 text-[11px] uppercase tracking-wider text-slate-400">
                                <th class="py-2 px-3">#</th>
                                <th class="py-2 px-3">${isEn ? 'Macroeconomic Indicator' : 'Макроэкономический показатель'}</th>
                                <th class="py-2 px-3 text-right">${isEn ? 'Value' : 'Сумма'}</th>
                                <th class="py-2 px-2 text-center">${isEn ? 'Classification' : 'Метод / Статус'}</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${rowsHTML}
                        </tbody>
                    </table>

                    ${footerActionsHTML}
                </div>

                <div class="xl:col-span-6 space-y-4">
                    <div class="grid grid-cols-3 gap-3">
                        <!-- 1. РАСХОДНЫЙ МЕТОД (КРАСНЫЙ) -->
                        <div class="card p-3.5 text-center border-b-2 border-rose-500">
                            <span class="text-[10px] font-mono uppercase text-rose-300 block">${isEn ? 'Expenditure (GDP)' : 'Расходный метод (GDP)'}</span>
                            <span id="t2-gdp-val" class="text-base md:text-lg font-black text-rose-400">0 ${unit}</span>
                        </div>
                        <!-- 2. ДОХОДНЫЙ МЕТОД (СИНИЙ) -->
                        <div class="card p-3.5 text-center border-b-2 border-blue-500">
                            <span class="text-[10px] font-mono uppercase text-blue-300 block">${isEn ? 'Income (GDI)' : 'Доходный метод (GDI)'}</span>
                            <span id="t2-gdi-val" class="text-base md:text-lg font-black text-blue-400">0 ${unit}</span>
                        </div>
                        <!-- 3. СТАТУС БАЛАНСА -->
                        <div class="card p-3.5 text-center border-b-2 border-indigo-500/50">
                            <span class="text-[10px] font-mono uppercase text-slate-400 block">${isEn ? 'Equilibrium Status' : 'Статус баланса'}</span>
                            <span id="t2-balance-val" class="text-xs md:text-sm font-black text-slate-400">—</span>
                        </div>
                    </div>

                    <div id="t2-eq-banner" class="hidden rounded-xl p-4 bg-gradient-to-r from-rose-950/80 via-slate-900 to-blue-950/80 border border-blue-500/40 flex items-center justify-between gap-3">
                        <div class="flex items-center gap-3">
                            <div class="w-10 h-10 rounded-full bg-blue-500/20 border border-blue-400/40 flex items-center justify-center text-blue-300 text-lg">
                                ⚖️
                            </div>
                            <div>
                                <div class="text-xs md:text-sm font-black uppercase tracking-wider text-blue-300" id="t2-eq-title">
                                    ${isEn ? 'MACROECONOMIC EQUILIBRIUM: GDP = GDI' : 'МАКРОЭКОНОМИЧЕСКОЕ РАВНОВЕСИЕ: GDP = GDI'}
                                </div>
                                <div class="text-xs text-slate-300" id="t2-eq-sub">
                                    ${isEn ? 'Expenditure (Red) and Income (Blue) flows match.' : 'Потоки расходов (красный) и доходов (синий) полностью сбалансированы.'}
                                </div>
                            </div>
                        </div>
                        <span class="font-mono font-black text-base md:text-lg text-cyan-300" id="t2-eq-total">0 ${unit}</span>
                    </div>

                    <div class="bg-white rounded-2xl border border-slate-300 p-4 shadow-xl min-h-[480px] flex flex-col justify-center">
                        <div id="t2-sankey-placeholder" class="text-center text-slate-500 py-20 px-4 space-y-2">
                            <div class="text-3xl">🔀</div>
                            <p class="text-sm font-semibold text-slate-600">
                                ${isEn ? 'Sankey Diagram is currently empty' : 'Диаграмма Санки пока пуста'}
                            </p>
                            <p class="text-xs text-slate-400 max-w-sm mx-auto">
                                ${isEn ? 'Select Expenditure (Red), Income (Blue), or Not GDP on the left, then click "Build Sankey & Lock Answer".' : 'Распределите показатели слева по категориям «Расход» (красный), «Доход» (синий) или «Не ВВП», затем нажмите кнопку построения диаграммы.'}
                            </p>
                        </div>
                        <div id="t2-sankey-canvas" class="w-full h-[460px] hidden"></div>
                    </div>
                </div>
            </div>
        </div>
    `;

    if (isLocked) {
        setTimeout(() => buildTask2Sankey(true), 100);
    }
}

function resetTask2MC2() {
    if (typeof currentStudentIdx !== 'undefined' && currentStudentIdx !== -1) {
        if (mc2Task2Locked[currentStudentIdx]) return;
        delete mc2Task2Selections[currentStudentIdx];
        renderTask2MC2(currentStudentIdx, currentLang);
    }
}

function buildTask2Sankey(silent = false) {
    if (typeof currentStudentIdx === 'undefined' || currentStudentIdx === -1) return;
    const isEn = currentLang === 'en';
    const unit = isEn ? 'bln ₸' : 'млрд ₸';
    const dataObj = getStudentGDPDataMC2(currentStudentIdx);

    let incomeItems = [];
    let expItems = [];
    let sumGDI = 0;
    let sumGDP = 0;
    let classifiedCount = 0;

    let deprInIncome = false;
    let deprInExp = false;
    let deprVal = 0;
    let deprLabel = '';

    let netInvSelectedInExp = false;
    let netInvVal = 0;

    dataObj.items.forEach(item => {
        const choices = getSelectedTask2Cats(currentStudentIdx, item.id);
        if (choices.length > 0) {
            classifiedCount++;
            const shortLabel = isEn ? item.en.split(' (')[0] : item.ru.split(' (')[0];

            if (item.id === 'depr') {
                deprVal = item.val;
                deprLabel = `${shortLabel} (${item.val})`;
                if (choices.includes('expenditure')) {
                    deprInExp = true;
                }
                if (choices.includes('income')) {
                    deprInIncome = true;
                    sumGDI += item.val;
                }
                return;
            }

            if (item.id === 'inv') {
                if (choices.includes('expenditure')) {
                    netInvSelectedInExp = true;
                    netInvVal = item.val;
                    sumGDP += item.val;
                }
                if (choices.includes('income')) {
                    sumGDI += item.val;
                    incomeItems.push({ label: `${shortLabel} (${item.val})`, val: item.val });
                }
                return;
            }

            if (choices.includes('expenditure')) {
                sumGDP += item.val;
                expItems.push({ label: `${shortLabel} (${item.val})`, val: item.val });
            }
            if (choices.includes('income')) {
                sumGDI += item.val;
                incomeItems.push({ label: `${shortLabel} (${item.val})`, val: item.val });
            }
        }
    });

    if (classifiedCount === 0) {
        if (!silent && typeof notify === 'function') {
            notify(isEn ? "Please classify at least one indicator first!" : "Сначала выберите категорию хотя бы для одного показателя!", true);
        }
        return;
    }

    // Фиксируем выбор студента после построения графика (нельзя исправить)
    if (!mc2Task2Locked[currentStudentIdx]) {
        mc2Task2Locked[currentStudentIdx] = true;
        renderTask2MC2(currentStudentIdx, currentLang);
        if (!silent && typeof notify === 'function') {
            notify(isEn ? "Sankey built and choices locked!" : "График построен, ваш выбор зафиксирован!");
        }
        return;
    }

    document.getElementById('t2-gdp-val').innerText = `${sumGDP} ${unit}`;
    document.getElementById('t2-gdi-val').innerText = `${sumGDI} ${unit}`;

    const diff = sumGDP - sumGDI;
    const balEl = document.getElementById('t2-balance-val');
    const eqBanner = document.getElementById('t2-eq-banner');

    if (diff === 0 && sumGDP > 0) {
        balEl.innerText = isEn ? `Balanced (Δ = 0)` : `Равно (Δ = 0)`;
        balEl.className = "text-xs md:text-sm font-black text-blue-400";
        eqBanner.classList.remove('hidden');
        document.getElementById('t2-eq-total').innerText = `${sumGDP} ${unit}`;
    } else {
        const sign = diff > 0 ? '+' : '';
        balEl.innerText = isEn ? `Gap: ${sign}${diff} ${unit}` : `Перекос: ${sign}${diff} ${unit}`;
        balEl.className = "text-xs md:text-sm font-black text-amber-400";
        eqBanner.classList.add('hidden');
    }

    const placeholder = document.getElementById('t2-sankey-placeholder');
    const canvasEl = document.getElementById('t2-sankey-canvas');

    const hasAnyFlow = incomeItems.length > 0 || expItems.length > 0 || deprInIncome || deprInExp || netInvSelectedInExp;
    if (!hasAnyFlow) {
        placeholder.classList.remove('hidden');
        canvasEl.classList.add('hidden');
        return;
    }

    placeholder.classList.add('hidden');
    canvasEl.classList.remove('hidden');
    canvasEl.innerHTML = '';

    const drawChart = () => {
        if (typeof google === 'undefined' || !google.visualization || !google.visualization.Sankey) {
            initGoogleChartsForTask2();
            setTimeout(drawChart, 250);
            return;
        }
        try {
            const chart = new google.visualization.Sankey(canvasEl);
            const dt = new google.visualization.DataTable();
            dt.addColumn('string', 'From');
            dt.addColumn('string', 'To');
            dt.addColumn('number', 'Weight');

            // СНАЧАЛА РАСХОДНЫЙ МЕТОД (КРАСНЫЙ), ЗАТЕМ ДОХОДНЫЙ МЕТОД (СИНИЙ)
            const centerExpNode = isEn ? `Expenditure GDP (${sumGDP})` : `Расходы GDP (${sumGDP})`;
            const centerIncomeNode = isEn ? `Income GDI (${sumGDI})` : `Доходы GDI (${sumGDI})`;

            const rows = [];
            const nodeColors = [];
            const assignedColors = new Map();

            const RED_PALETTE = ['#dc2626', '#ef4444', '#e11d48', '#f43f5e', '#b91c1c', '#fb7185'];
            const BLUE_PALETTE = ['#1d4ed8', '#2563eb', '#0284c7', '#3b82f6', '#0ea5e9', '#1e40af'];
            let redIdx = 0;
            let blueIdx = 0;

            const registerNodeColor = (nodeName, type) => {
                if (assignedColors.has(nodeName)) return;
                let color = '#64748b';
                if (type === 'exp') {
                    color = RED_PALETTE[redIdx % RED_PALETTE.length];
                    redIdx++;
                } else if (type === 'inc') {
                    color = BLUE_PALETTE[blueIdx % BLUE_PALETTE.length];
                    blueIdx++;
                } else if (type === 'dual') {
                    color = '#7c3aed'; // Фиолетово-красно-синий мост для амортизации
                }
                assignedColors.set(nodeName, color);
                nodeColors.push(color);
            };

            const addFlow = (from, fromType, to, toType, weight) => {
                registerNodeColor(from, fromType);
                registerNodeColor(to, toType);
                rows.push([from, to, Math.max(1, weight)]);
            };

            // 1. Левая часть (Расходный метод — КРАСНЫЙ): статьи расходов -> Расходы GDP
            expItems.forEach(exp => {
                addFlow(exp.label, 'exp', centerExpNode, 'exp', exp.val);
            });

            // 2. Инвестиции + Амортизация (если отмечены обе кнопки для амортизации — отрисовывается объединённый поток!)
            if (netInvSelectedInExp && deprInExp) {
                const grossVal = netInvVal + deprVal;
                const grossInvNode = isEn
                    ? `Gross Investment I_gross (${grossVal})`
                    : `Валовые инвестиции I_gross (${grossVal})`;

                const netInvLabel = isEn
                    ? `Net Investment I_net (${netInvVal})`
                    : `Чистые инвестиции I_net (${netInvVal})`;

                addFlow(netInvLabel, 'exp', grossInvNode, 'exp', netInvVal);
                addFlow(deprLabel, deprInIncome ? 'dual' : 'exp', grossInvNode, 'exp', deprVal);
                addFlow(grossInvNode, 'exp', centerExpNode, 'exp', netInvVal);

                // Если амортизация также отмечена в Доходах — она идёт в Доходы GDI (синий узел)
                if (deprInIncome) {
                    addFlow(grossInvNode, 'exp', centerIncomeNode, 'inc', deprVal);
                }
            } else {
                if (netInvSelectedInExp) {
                    const netInvLabel = isEn
                        ? `Net Investment I_net (${netInvVal})`
                        : `Чистые инвестиции I_net (${netInvVal})`;
                    addFlow(netInvLabel, 'exp', centerExpNode, 'exp', netInvVal);
                }
                if (deprInExp) {
                    addFlow(deprLabel, 'exp', centerExpNode, 'exp', deprVal);
                }
                if (deprInIncome) {
                    addFlow(deprLabel, 'inc', centerIncomeNode, 'inc', deprVal);
                }
            }

            // 3. Центральный мост: Расходы GDP (Красный) -> Доходы GDI (Синий)
            const hasExpSide = expItems.length > 0 || netInvSelectedInExp || deprInExp;
            const hasIncSide = incomeItems.length > 0 || deprInIncome;

            if (hasExpSide && hasIncSide) {
                const alreadyBridgedDepr = (netInvSelectedInExp && deprInExp && deprInIncome) ? deprVal : 0;
                const bridgeWeight = Math.min(sumGDP, Math.max(0, sumGDI - alreadyBridgedDepr));
                if (bridgeWeight > 0) {
                    addFlow(centerExpNode, 'exp', centerIncomeNode, 'inc', bridgeWeight);
                }
            }

            // 4. Правая часть (Доходный метод — СИНИЙ): Доходы GDI -> статьи доходов
            incomeItems.forEach(inc => {
                addFlow(centerIncomeNode, 'inc', inc.label, 'inc', inc.val);
            });

            if (deprInIncome) {
                const deprOutLabel = isEn
                    ? `Depreciation [Income] (${deprVal})`
                    : `Амортизация [Доход] (${deprVal})`;
                addFlow(centerIncomeNode, 'inc', deprOutLabel, 'inc', deprVal);
            }

            dt.addRows(rows);

            const options = {
                sankey: {
                    node: {
                        colors: nodeColors,
                        label: {
                            fontName: 'Inter',
                            fontSize: 11,
                            color: '#0f172a',
                            bold: true
                        },
                        nodePadding: 14,
                        width: 14
                    },
                    link: {
                        colorMode: 'gradient'
                    }
                }
            };

            chart.draw(dt, options);
        } catch (err) {
            console.error('Sankey draw error:', err);
        }
    };

    setTimeout(drawChart, 60);
}

// ==========================================
// ФУНКЦИЯ АВТОМАТИЧЕСКОЙ ОЦЕНКИ ЗАДАНИЯ 2 ДЛЯ ДВИЖКА
// ==========================================
function gradeTask2MC2(studentIdx) {
    const dataObj = getStudentGDPDataMC2(studentIdx);
    const savedMap = mc2Task2Selections[studentIdx] || {};
    let errors = 0;
    let answeredCount = 0;
    let sumGDI = 0;
    let sumGDP = 0;

    dataObj.items.forEach(item => {
        const choices = getSelectedTask2Cats(studentIdx, item.id);
        if (choices.length > 0) {
            answeredCount++;
            if (choices.includes('expenditure') && !item.allowDualIE) sumGDP += item.val;
            if (choices.includes('income')) sumGDI += item.val;
        }
        const expected = [...item.cat].sort();
        const actual = [...choices].sort();
        const isExactMatch = expected.length === actual.length && expected.every((val, i) => val === actual[i]);
        if (!isExactMatch) {
            errors++;
        }
    });

    const score = answeredCount === 0 ? 0 : Math.max(0, 20 - errors * 2);

    return {
        score,
        errors,
        answeredCount,
        totalItems: dataObj.items.length,
        studentGDP: sumGDP,
        studentGDI: sumGDI,
        expectedGDP: dataObj.exactGDP,
        locked: !!mc2Task2Locked[studentIdx],
        selections: { ...savedMap }
    };
}
