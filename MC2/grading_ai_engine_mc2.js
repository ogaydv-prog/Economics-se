/* ==========================================
   grading_ai_engine_mc2.js
   Midterm Control 2 • Server-Side Auth, Hardened Grading & Google Sheets Sync
   AlmaU SDTE 2026 • Economics (Software Engineering)
   ========================================== */

const GOOGLE_SHEET_WEBAPP_URL_MC2 = "https://script.google.com/macros/s/AKfycbyCVYg9LM-tz02wOrb5Blvxo1dY10y-bwP5D27Zz5SXfWtlHJr9Bt-vt3bU9X3yIjDy/exec";
let isExamAuthorizedMC2 = false;

function resolveStudentNameMC2(idx, lang = 'ru') {
    if (typeof getStudentDisplayName === 'function') {
        return getStudentDisplayName(idx, lang);
    }
    const entry = (typeof STUDENTS_LIST !== 'undefined') ? STUDENTS_LIST[idx] : null;
    if (!entry) return `Variant #${idx + 1}`;
    if (typeof entry === 'string') return entry;
    return entry[lang] || entry.ru || entry.en || `Variant #${idx + 1}`;
}

// ==========================================
// 1. СЕРВЕРНАЯ ПРОВЕРКА ПАРОЛЯ И ПОЛУЧЕНИЕ УНИКАЛЬНОГО ВАРИАНТА
// ==========================================
async function checkExamPasswordMC2() {
    const idx = parseInt(document.getElementById('student-select').value, 10);
    if (isNaN(idx) || idx < 0) {
        notify(currentLang === 'en' ? "Please select your name first!" : "Сначала выберите ваше ФИО из списка!", true);
        return;
    }

    const passInput = document.getElementById('exam-pass-input');
    const btn = document.getElementById('btn-unlock-exam');
    const pass = passInput ? passInput.value.trim() : "";

    if (!pass) {
        notify(currentLang === 'en' ? "Enter the access password!" : "Введите пароль доступа к РК-2!", true);
        return;
    }

    if (btn) {
        btn.disabled = true;
        btn.innerText = currentLang === 'en' ? "Checking..." : "Проверка...";
    }

    try {
        const url = `${GOOGLE_SHEET_WEBAPP_URL_MC2}?pass=${encodeURIComponent(pass)}&studentIdx=${idx}`;
        const resp = await fetch(url, { method: 'GET', redirect: 'follow' });
        const data = await resp.json();

        if (data && data.authorized === true) {
            isExamAuthorizedMC2 = true;
            currentStudentIdx = idx;

            if (data.assignment && typeof setServerQuestionAssignmentMC2 === 'function') {
                setServerQuestionAssignmentMC2(idx, data.assignment);
            }

            document.getElementById('auth-lock-banner').classList.add('hidden');
            document.getElementById('student-select').disabled = true;
            document.getElementById('active-variant-badge').innerText = `#${idx + 1} (${resolveStudentNameMC2(idx, currentLang)})`;
            document.getElementById('exam-workspace').classList.remove('hidden');
            document.getElementById('passport-block').classList.add('hidden');

            renderAllTasksMC2();
            startTimerMC2();
            notify(currentLang === 'en' ? "Access granted! Good luck on Midterm Control 2!" : "Доступ разрешён! Удачи на рубежном контроле 2!");
        } else {
            notify(currentLang === 'en' ? "Invalid password! Access denied." : "Неверный пароль! Доступ запрещён.", true);
        }
    } catch (err) {
        console.error("Auth check error:", err);
        notify(currentLang === 'en' ? "Server connection error. Try again." : "Ошибка соединения с сервером проверки. Повторите попытку.", true);
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.innerText = currentLang === 'en' ? "Start Midterm Control 2" : "Начать рубежный контроль 2";
        }
    }
}

// ==========================================
// 2. АВТОРИЗАЦИЯ ПРЕПОДАВАТЕЛЯ
// ==========================================
async function verifyTeacherKeyMC2() {
    const input = document.getElementById('teacher-pass-input');
    const pass = input ? input.value.trim() : "";
    if (!pass) {
        notify(currentLang === 'en' ? "Enter instructor password!" : "Введите пароль!", true);
        return;
    }

    try {
        const url = `${GOOGLE_SHEET_WEBAPP_URL_MC2}?pass=${encodeURIComponent(pass)}`;
        const resp = await fetch(url, { method: 'GET', redirect: 'follow' });
        const data = await resp.json();

        if (data && data.authorized === true) {
            if (typeof toggleModal === 'function') toggleModal('teacher-modal', false);
            const profPanel = document.getElementById('prof-grade-panel');
            if (profPanel) {
                profPanel.classList.remove('hidden');
                profPanel.scrollIntoView({ behavior: 'smooth' });
            }
            notify(currentLang === 'en' ? "Instructor panel unlocked!" : "Панель преподавателя разблокирована!");
        } else {
            notify(currentLang === 'en' ? "Invalid password!" : "Неверный пароль!", true);
        }
    } catch (e) {
        notify(currentLang === 'en' ? "Server error!" : "Ошибка сервера!", true);
    }
}

// ==========================================
// 3. ОЦЕНКА ВСЕХ 5 ЗАДАНИЙ (20 × 5 = 100 БАЛЛОВ)
// ==========================================
function evaluateAllTasksMC2(studentIdx) {
    const breakdown = {
        t1: 0,
        t2: 0,
        t3: 0,
        t4: 0,
        t5: 0,
        details: {}
    };

    // --- ЗАДАНИЕ 1: ТЕОРИЯ ---
    let t1Correct = 0;
    const t1Answers = {};
    const expectedQs = (typeof getStudentQuestionsMC2 === 'function') ? getStudentQuestionsMC2(studentIdx) : [];

    expectedQs.forEach((qObj, idx) => {
        const qName = `p1-q${idx + 1}`;
        const checkedInput = document.querySelector(`#task1-container input[name="${qName}"]:checked`);
        if (checkedInput) {
            t1Answers[qName] = checkedInput.value;
            if (checkedInput.value === qObj.ans) {
                t1Correct++;
            }
        }
    });

    breakdown.t1 = Number(((t1Correct / 6) * 20).toFixed(2));
    breakdown.details.t1 = { correct: t1Correct, total: 6, answers: t1Answers };

    // --- ЗАДАНИЕ 2: ВВП (GDP) ---
    let t2Score = 0;
    let t2Details = {};
    if (typeof gradeTask2MC2 === 'function') {
        const res2 = gradeTask2MC2(studentIdx);
        t2Score = res2.score;
        t2Details = res2;
    }
    breakdown.t2 = Number(t2Score.toFixed(2));
    breakdown.details.t2 = t2Details;

    // --- ЗАДАНИЕ 3: КЕЙНСИАНСКИЙ КРЕСТ ---
    let t3Score = 0;
    let t3Details = {};
    if (typeof gradeTask3MC2 === 'function') {
        const res3 = gradeTask3MC2(studentIdx);
        t3Score = res3.score;
        t3Details = res3;
    }
    breakdown.t3 = Number(t3Score.toFixed(2));
    breakdown.details.t3 = t3Details;

    // --- ЗАДАНИЕ 4: КОЛИЧЕСТВЕННАЯ ТЕОРИЯ ДЕНЕГ (MV = PY) ---
    let t4Score = 0;
    let t4Details = {};
    if (typeof gradeTask4MC2 === 'function') {
        const res4 = gradeTask4MC2(studentIdx);
        t4Score = res4.score;
        t4Details = res4;
    }
    breakdown.t4 = Number(t4Score.toFixed(2));
    breakdown.details.t4 = t4Details;

    // --- ЗАДАНИЕ 5: БЕЗРАБОТИЦА ---
    let t5Score = 0;
    let t5Details = {};
    if (typeof gradeTask5MC2 === 'function') {
        const res5 = gradeTask5MC2(studentIdx);
        t5Score = res5.score;
        t5Details = res5;
    }
    breakdown.t5 = Number(t5Score.toFixed(2));
    breakdown.details.t5 = t5Details;

    const totalScore = Math.min(100, Math.round((breakdown.t1 + breakdown.t2 + breakdown.t3 + breakdown.t4 + breakdown.t5) * 10) / 10);
    breakdown.total = totalScore;

    return breakdown;
}

// ==========================================
// 4. СБОРКА ТОКЕНА И ОТПРАВКА В GOOGLE ТАБЛИЦУ
// ==========================================
function compileFinalTokenMC2() {
    if (!isExamAuthorizedMC2 || typeof currentStudentIdx === 'undefined' || currentStudentIdx === -1) {
        notify(currentLang === 'en' ? "Unauthorized session!" : "Сначала пройдите авторизацию по паролю!", true);
        return;
    }

    const res = evaluateAllTasksMC2(currentStudentIdx);
    const studentNameRu = resolveStudentNameMC2(currentStudentIdx, 'ru');
    const studentNameDisplay = resolveStudentNameMC2(currentStudentIdx, currentLang);

    const payload = {
        exam: "MC2_SE_2026",
        studentIdx: currentStudentIdx,
        studentName: studentNameRu,
        variant: currentStudentIdx + 1,
        timestamp: new Date().toLocaleString(),
        status: typeof antiCheatStrikes !== 'undefined' && antiCheatStrikes > 0
            ? `SUBMITTED (${antiCheatStrikes} strikes)`
            : "SUBMITTED (CLEAN)",
        scores: {
            t1: res.t1,
            t2: res.t2,
            t3: res.t3,
            t4: res.t4,
            t5: res.t5,
            total: res.total
        },
        details: res.details
    };

    const jsonStr = JSON.stringify(payload);
    const internalToken = "MC2SE2026-" + btoa(encodeURIComponent(jsonStr));

    const pStudent = document.getElementById('p-student');
    const pVariant = document.getElementById('p-variant');
    const pTime = document.getElementById('p-time');
    const pScore = document.getElementById('p-score');
    const tokenDisplay = document.getElementById('p-token');

    if (pStudent) pStudent.innerText = studentNameDisplay;
    if (pVariant) pVariant.innerText = `Variant #${payload.variant}`;
    if (pTime) pTime.innerText = payload.timestamp;
    if (pScore) pScore.innerText = `${res.total} / 100`;
    if (tokenDisplay) tokenDisplay.innerText = internalToken;

    const passportBlock = document.getElementById('passport-block');
    if (passportBlock) {
        passportBlock.classList.remove('hidden');
        passportBlock.scrollIntoView({ behavior: 'smooth' });
    }

    sendDirectToGoogleSheetMC2(payload, internalToken);
}

function sendDirectToGoogleSheetMC2(payload, token) {
    if (!GOOGLE_SHEET_WEBAPP_URL_MC2 || GOOGLE_SHEET_WEBAPP_URL_MC2.startsWith("ВСТАВЬТЕ")) {
        notify(currentLang === 'en' ? "Session completed!" : "Работа завершена!");
        return;
    }

    fetch(GOOGLE_SHEET_WEBAPP_URL_MC2, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            timestamp: payload.timestamp,
            studentName: payload.studentName,
            variant: payload.variant,
            score: payload.scores.total,
            t1: payload.scores.t1,
            t2: payload.scores.t2,
            t3: payload.scores.t3,
            t4: payload.scores.t4,
            t5: payload.scores.t5,
            status: payload.status,
            detailsJSON: JSON.stringify(payload.details),
            rawToken: token
        })
    }).then(() => {
        notify(currentLang === 'en' ? "Midterm Control 2 recorded in Instructor Gradebook!" : "Работа успешно записана в журнал!");
    }).catch(err => {
        console.error("Sync Error:", err);
    });
}

// Автоматическая запись в Google Таблицу при 3 нарушениях античита
function reportViolationLockToSheetMC2(studentName, variant, reason) {
    if (!GOOGLE_SHEET_WEBAPP_URL_MC2 || GOOGLE_SHEET_WEBAPP_URL_MC2.startsWith("ВСТАВЬТЕ")) return;
    fetch(GOOGLE_SHEET_WEBAPP_URL_MC2, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            timestamp: new Date().toLocaleString(),
            studentName: studentName,
            variant: variant,
            score: 0,
            t1: 0, t2: 0, t3: 0, t4: 0, t5: 0,
            status: `LOCKED_3_STRIKES (${reason})`,
            detailsJSON: "{}",
            rawToken: "LOCKED"
        })
    }).catch(() => {});
}

// ==========================================
// 5. РАСШИФРОВКА ТОКЕНА В ПАНЕЛИ ПРЕПОДАВАТЕЛЯ
// ==========================================
function decryptAndScoreTokenMC2() {
    const rawToken = document.getElementById('prof-token-input').value.trim();
    if (!rawToken.startsWith("MC2SE2026-")) {
        notify(currentLang === 'en' ? "Invalid MC2 SE token format!" : "Неверный формат токена РК-2 (SE)!", true);
        return;
    }

    try {
        const base64Data = rawToken.replace("MC2SE2026-", "");
        const jsonStr = decodeURIComponent(atob(base64Data));
        const data = JSON.parse(jsonStr);

        const decName = (typeof data.studentName === 'object' && data.studentName !== null)
            ? (data.studentName.ru || data.studentName.en || '')
            : data.studentName;

        document.getElementById('dec-student').innerText = decName;
        document.getElementById('dec-variant').innerText = `Variant #${data.variant}`;
        document.getElementById('dec-score').innerText = `${data.scores.total} / 100`;

        const breakdownEl = document.getElementById('dec-breakdown');
        if (breakdownEl) {
            breakdownEl.innerHTML = `
                <div class="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center font-mono text-xs mt-2">
                    <div class="bg-slate-900 p-2 rounded border border-slate-700"><span class="text-slate-400 block text-[10px]">Task 1 (Theory)</span><strong class="text-cyan-400">${data.scores.t1} / 20</strong></div>
                    <div class="bg-slate-900 p-2 rounded border border-slate-700"><span class="text-slate-400 block text-[10px]">Task 2 (GDP)</span><strong class="text-cyan-400">${data.scores.t2} / 20</strong></div>
                    <div class="bg-slate-900 p-2 rounded border border-slate-700"><span class="text-slate-400 block text-[10px]">Task 3 (Keynes)</span><strong class="text-cyan-400">${data.scores.t3} / 20</strong></div>
                    <div class="bg-slate-900 p-2 rounded border border-slate-700"><span class="text-slate-400 block text-[10px]">Task 4 (MV=PY)</span><strong class="text-cyan-400">${data.scores.t4} / 20</strong></div>
                    <div class="bg-slate-900 p-2 rounded border border-slate-700"><span class="text-slate-400 block text-[10px]">Task 5 (Labor)</span><strong class="text-cyan-400">${data.scores.t5} / 20</strong></div>
                </div>
                <pre class="mt-3 p-3 bg-slate-950 rounded-lg border border-slate-800 text-[11px] text-slate-300 overflow-x-auto max-h-60">${JSON.stringify(data.details, null, 2)}</pre>
            `;
        }

        const out = document.getElementById('grade-panel-output');
        if (out) out.classList.remove('hidden');

        notify(currentLang === 'en' ? "Session decrypted!" : "Сессия расшифрована!");
    } catch (e) {
        notify(currentLang === 'en' ? "Failed to parse token!" : "Ошибка расшифровки токена!", true);
    }
}
