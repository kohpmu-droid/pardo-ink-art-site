/*
 * מנוע משותף לטפסי הצהרת בריאות: הסרה בלייזר, קעקועים ואיפור קבוע.
 * כל עמוד מגדיר window.FORM (שירותים, שאלות, סיכונים, נוסחים), והמנוע בונה ממנו את הטופס.
 * ההצהרה נשלחת לאותו Apps Script של טופס הפירסינג, ונשמרת כ-PDF חתום בדרייב.
 * בעמודים האלה אסור לשים פיקסל או אנליטיקס, כי יש בהם מידע רפואי.
 */
(function () {
    const ENDPOINT = 'https://script.google.com/macros/s/AKfycbxofzxU96wHgAs0CY12iiAqktN79zYOAF7rGN6D-0JQx2phfoYyChVdxe1u07m9dIkpvQ/exec';
    const F = window.FORM;
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

    // ---------- בניית העמוד ----------
    const app = document.getElementById('app');
    app.innerHTML = `
    <header>
        <a href="./"><div class="brand">PARDO INK ART</div>
        <div class="brand-sub">TATTOO · PIERCING STUDIO</div></a>
        <h1>${esc(F.h1)}</h1>
        <p class="lead">${esc(F.lead)}<br>שדות שמסומנים ב-<span class="req">*</span> הם חובה.</p>
    </header>

    <form id="form" novalidate>
        <div class="hp" aria-hidden="true">
            <label>אל תמלאו שדה זה <input type="text" name="website" tabindex="-1" autocomplete="off"></label>
        </div>

        <section>
            <h2>פרטי הלקוח/ה</h2>
            <div class="grid">
                <label class="field">שם מלא
                    <input type="text" name="fullName" required autocomplete="name">
                </label>
                <label class="field">תעודת זהות
                    <input type="text" name="idNumber" required inputmode="numeric" maxlength="9" autocomplete="off">
                </label>
                <label class="field">תאריך לידה
                    <input type="date" name="birthDate" required min="1920-01-01">
                    <span class="err" id="birthErr" hidden>תאריך הלידה לא נראה נכון. בדקו את השנה.</span>
                </label>
                <label class="field">טלפון
                    <input type="tel" name="phone" required inputmode="tel" autocomplete="tel">
                </label>
                <label class="field">${esc(F.dateLabel)}
                    <input type="date" name="procedureDate" required>
                </label>
            </div>
        </section>

        <section>
            <h2>${esc(F.itemsTitle)} <span class="req">*</span></h2>
            ${F.itemsHint ? `<p class="hint" style="margin-top:0">${esc(F.itemsHint)}</p>` : ''}
            <div id="items"></div>
            <label class="field details" id="otherWrap" hidden>פירוט
                <input type="text" name="itemOther">
            </label>
            <div id="itemsErr" class="err" hidden>יש לבחור לפחות אפשרות אחת</div>
            ${F.area ? `<label class="field" style="margin-top:14px">${esc(F.area.label)}
                <input type="text" name="area" required>
                ${F.area.hint ? `<span class="hint">${esc(F.area.hint)}</span>` : ''}
            </label>` : ''}
        </section>

        <section id="minorSection" hidden>
            <h2>הורה או אפוטרופוס</h2>
            <p class="notice">${esc(F.minorNotice)}</p>
            <div class="grid" style="margin-top:12px">
                <label class="field">שם ההורה
                    <input type="text" name="parentName" data-minor>
                </label>
                <label class="field">תעודת זהות של ההורה
                    <input type="text" name="parentId" data-minor inputmode="numeric" maxlength="9">
                </label>
                <label class="field">טלפון של ההורה
                    <input type="tel" name="parentPhone" data-minor inputmode="tel">
                </label>
            </div>
        </section>

        <section>
            <h2>הצהרת בריאות</h2>
            <p class="hint" style="margin-top:0">${esc(F.healthHint)}</p>
            <div id="questions"></div>
        </section>

        <section>
            <h2>מידע חשוב: ידוע לי כי</h2>
            <div id="risks"></div>
            <label class="check"><input type="checkbox" name="risksAck" required>
                <span>קראתי והבנתי את כל המידע שמופיע למעלה.</span></label>
        </section>

        <section>
            <h2>אישורים</h2>
            <label class="check"><input type="checkbox" name="careAck" required>
                <span><b>הוראות טיפול:</b> ${esc(F.careText)}</span></label>
            <label class="check"><input type="checkbox" name="privacyAck" required>
                <span><b>פרטיות:</b> אני מסכים/ה שהמידע בטופס יישמר בתיק הלקוח/ה בסטודיו, לצורך הטיפול בלבד. הוא לא יועבר לאף גורם אחר.</span></label>
        </section>

        <section>
            <h2>אישור והסכמה</h2>
            <p id="consentText" style="margin-top:0">${esc(F.consent)}</p>
            <label class="check"><input type="checkbox" name="truthAck" required>
                <span>אני מצהיר/ה שכל הפרטים שמסרתי נכונים ומלאים, ואעדכן את הסטודיו אם משהו ישתנה עד ${esc(F.untilText)}.</span></label>

            <div class="field" style="margin-top:12px">חתימת הלקוח/ה <span class="req">*</span> <span class="hint">· חתמו עם האצבע בתוך המסגרת</span></div>
            <div class="sig-box">
                <canvas class="sig" id="sigClient" aria-label="משטח חתימה של הלקוח/ה"></canvas>
                <button type="button" class="sig-clear" data-clear="sigClient">ניקוי</button>
            </div>
            <div class="err" id="sigClientErr" hidden>חסרה חתימה</div>

            <div id="parentSigWrap" hidden>
                <div class="field" style="margin-top:16px">חתימת ההורה או האפוטרופוס <span class="req">*</span></div>
                <div class="sig-box">
                    <canvas class="sig" id="sigParent" aria-label="משטח חתימה של ההורה"></canvas>
                    <button type="button" class="sig-clear" data-clear="sigParent">ניקוי</button>
                </div>
                <div class="err" id="sigParentErr" hidden>חסרה חתימת הורה</div>
            </div>
        </section>

        <div id="formErr" class="notice block" hidden style="margin-bottom:14px"></div>
        <button type="submit" class="submit" id="submitBtn">שליחת ההצהרה</button>
    </form>

    <section id="done" hidden>
        <h2>תודה, ההצהרה התקבלה</h2>
        <p>${esc(F.doneText)}</p>
        <p><a href="./" style="color:var(--wine)">חזרה לאתר</a></p>
    </section>

    <footer>PARDO Ink Art · סטודיו בוטיק לקעקועים, פירסינג ואיפור קבוע · קריית גת</footer>`;

    const form = document.getElementById('form');
    const $ = (id) => document.getElementById(id);

    // השירותים לבחירה. תג 'other' פותח שדה פירוט.
    $('items').innerHTML = F.groups.map((g) =>
        (g.group ? `<div class="group-title">${esc(g.group)}</div>` : '') +
        '<div class="chips">' + g.items.map(([name, tag]) =>
            `<label class="chip"><input type="checkbox" name="item" value="${esc(name)}" data-tag="${tag}"><span>${esc(name)}</span></label>`
        ).join('') + '</div>'
    ).join('');

    // שאלות: כל שאלה עם tags מופיעה רק כשנבחר שירות עם אחד התגים. noDetails = שאלת מידע בלי פירוט.
    let lastGroup = null;
    $('questions').innerHTML = F.questions.map((q) => {
        let head = '';
        if ((q.group || null) !== lastGroup) {
            lastGroup = q.group || null;
            if (q.group) head = `<div class="risk-sub" data-qgroup="${esc(q.group)}">${esc(q.group)}</div>`;
        }
        return head + `
        <div class="q" data-q="${q.key}"${q.group ? ` data-group="${esc(q.group)}"` : ''}>
            <div class="q-text" id="qt_${esc(q.key)}">${esc(q.text)}</div>
            <div class="yn" role="radiogroup" aria-labelledby="qt_${esc(q.key)}">
                <label><input type="radio" name="q_${q.key}" value="לא"> לא</label>
                <label><input type="radio" name="q_${q.key}" value="כן"> כן</label>
            </div>
            ${q.noDetails ? '' : `<label class="field details" hidden>${esc(q.detailsLabel || 'פירוט')}
                <textarea name="q_${q.key}_details"></textarea>
            </label>`}
        </div>`;
    }).join('');

    $('risks').innerHTML = F.risks.map((r, i) =>
        `<div data-risk="${i}">${r.title ? `<div class="risk-sub">${esc(r.title)}</div>` : ''}
            <ul class="risks">${r.list.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>`
    ).join('');

    // סימון חובה
    const star = () => Object.assign(document.createElement('span'), { className: 'req', textContent: ' *' });
    form.querySelectorAll('label.field > input[required], label.field > input[data-minor]').forEach((el) => el.before(star()));
    form.querySelectorAll('.check input[required] + span').forEach((el) => el.append(star()));
    form.querySelectorAll('.q .q-text').forEach((el) => el.append(star()));
    form.querySelectorAll('.check input[type=checkbox]').forEach((el) => el.addEventListener('change', () => { if (el.checked) el.closest('.check').classList.remove('invalid'); }));

    // ---------- לוגיקה ----------
    const selected = () => [...form.querySelectorAll('input[name=item]:checked')];
    const tags = () => new Set(selected().map((el) => el.dataset.tag));
    const applies = (x) => !x.tags || x.tags.some((t) => tags().has(t));
    const activeQuestions = () => F.questions.filter(applies);
    const activeRisks = () => F.risks.filter(applies);

    function age() {
        const v = form.birthDate.value;
        if (!v) return null;
        const b = new Date(v), now = new Date();
        let a = now.getFullYear() - b.getFullYear();
        if (now.getMonth() < b.getMonth() || (now.getMonth() === b.getMonth() && now.getDate() < b.getDate())) a--;
        return a;
    }
    const isMinor = () => { const a = age(); return a !== null && a >= 0 && a < 18; };

    function refresh() {
        const on = new Set(activeQuestions().map((q) => q.key));
        form.querySelectorAll('#questions .q').forEach((el) => {
            el.hidden = !on.has(el.dataset.q);
            const yes = el.querySelector('input[value="כן"]').checked;
            const det = el.querySelector('.details');
            if (det) det.hidden = !yes;
        });
        // כותרת קבוצה מופיעה רק אם יש בה שאלה פעילה
        form.querySelectorAll('#questions [data-qgroup]').forEach((h) => {
            h.hidden = !F.questions.some((q) => q.group === h.dataset.qgroup && on.has(q.key));
        });
        form.querySelectorAll('#risks [data-risk]').forEach((el) => { el.hidden = !applies(F.risks[+el.dataset.risk]); });
        $('otherWrap').hidden = !tags().has('other');
        const minor = isMinor();
        $('minorSection').hidden = !minor;
        $('parentSigWrap').hidden = !minor;
        if (minor) pads.sigParent.resize();
    }

    // חתימה באצבע או בעכבר
    function SignaturePad(canvas) {
        const ctx = canvas.getContext('2d');
        let drawing = false, dirty = false, last = null;
        function resize() {
            const r = canvas.getBoundingClientRect();
            if (!r.width) return;
            const data = dirty ? canvas.toDataURL() : null;
            const dpr = window.devicePixelRatio || 1;
            canvas.width = r.width * dpr;
            canvas.height = r.height * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.lineWidth = 2.2;
            ctx.lineCap = ctx.lineJoin = 'round';
            ctx.strokeStyle = '#1d1416';
            if (data) {
                const img = new Image();
                img.onload = () => ctx.drawImage(img, 0, 0, r.width, r.height);
                img.src = data;
            }
        }
        const pos = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
        canvas.addEventListener('pointerdown', (e) => { drawing = true; last = pos(e); canvas.setPointerCapture(e.pointerId); });
        canvas.addEventListener('pointermove', (e) => {
            if (!drawing) return;
            const p = pos(e);
            ctx.beginPath(); ctx.moveTo(...last); ctx.lineTo(...p); ctx.stroke();
            last = p; dirty = true;
        });
        const end = () => { drawing = false; };
        canvas.addEventListener('pointerup', end);
        canvas.addEventListener('pointercancel', end);
        window.addEventListener('resize', resize);
        resize();
        return {
            resize,
            isEmpty: () => !dirty,
            clear: () => { dirty = false; ctx.clearRect(0, 0, canvas.width, canvas.height); },
            toDataURL: () => canvas.toDataURL('image/png'),
        };
    }
    const pads = { sigClient: SignaturePad($('sigClient')), sigParent: SignaturePad($('sigParent')) };
    document.querySelectorAll('[data-clear]').forEach((b) => b.addEventListener('click', () => pads[b.dataset.clear].clear()));
    form.addEventListener('change', refresh);

    function validate() {
        form.querySelectorAll('.invalid').forEach((el) => el.classList.remove('invalid'));
        const bad = [];
        const mark = (el) => { el.classList.add('invalid'); bad.push(el); };

        ['fullName', 'idNumber', 'birthDate', 'phone', 'procedureDate'].forEach((n) => { if (!form[n].value.trim()) mark(form[n]); });
        if (form.idNumber.value && !/^\d{5,9}$/.test(form.idNumber.value.trim())) mark(form.idNumber);
        // תאריך לידה עתידי או גיל מעל 100 הוא כמעט תמיד טעות הקלדה בשנה
        const a = age();
        const badBirth = !!form.birthDate.value && (a === null || isNaN(a) || a < 0 || a > 100);
        $('birthErr').hidden = !badBirth;
        if (badBirth) mark(form.birthDate);

        $('itemsErr').hidden = selected().length > 0;
        if (!selected().length) bad.push($('items'));
        if (!$('otherWrap').hidden && !form.itemOther.value.trim()) mark(form.itemOther);
        if (F.area && !form.area.value.trim()) mark(form.area);

        if (isMinor()) form.querySelectorAll('[data-minor]').forEach((el) => { if (!el.value.trim()) mark(el); });

        activeQuestions().forEach((q) => {
            const el = form.querySelector(`.q[data-q="${q.key}"]`);
            const ans = form.querySelector(`input[name=q_${q.key}]:checked`);
            if (!ans) mark(el.querySelector('.yn'));
            else if (ans.value === 'כן' && !q.noDetails && !form[`q_${q.key}_details`].value.trim()) mark(form[`q_${q.key}_details`]);
        });

        ['risksAck', 'careAck', 'privacyAck', 'truthAck'].forEach((n) => { if (!form[n].checked) mark(form[n].closest('.check')); });

        $('sigClientErr').hidden = !pads.sigClient.isEmpty();
        if (pads.sigClient.isEmpty()) bad.push($('sigClient'));
        const needParent = isMinor();
        $('sigParentErr').hidden = !(needParent && pads.sigParent.isEmpty());
        if (needParent && pads.sigParent.isEmpty()) bad.push($('sigParent'));
        return bad;
    }

    function payload() {
        const minor = isMinor();
        const items = selected().map((el) => el.dataset.tag === 'other' ? `${el.value}: ${form.itemOther.value.trim()}` : el.value);
        return {
            form: F.key,
            formTitle: F.formTitle,
            itemsLabel: F.itemsLabel,
            fullName: form.fullName.value.trim(),
            idNumber: form.idNumber.value.trim(),
            birthDate: form.birthDate.value,
            age: age(),
            phone: form.phone.value.trim(),
            procedureDate: form.procedureDate.value,
            items,
            area: F.area ? form.area.value.trim() : '',
            category: F.formTitle,
            parent: minor ? { name: form.parentName.value.trim(), idNumber: form.parentId.value.trim(), phone: form.parentPhone.value.trim() } : null,
            // שאלת מידע נשלחת עם סימון, כדי ש"כן" לא ייצבע כבעיה רפואית
            health: activeQuestions().map((q) => ({
                question: q.text,
                answer: form.querySelector(`input[name=q_${q.key}]:checked`).value + (q.noDetails ? ' (מידע)' : ''),
                details: q.noDetails ? '' : form[`q_${q.key}_details`].value.trim(),
            })),
            risks: activeRisks().flatMap((r) => r.list.map((t) => (r.title ? r.title + ': ' : '') + t)),
            careText: F.careText,
            consentText: F.consent,
            signature: pads.sigClient.toDataURL(),
            parentSignature: minor ? pads.sigParent.toDataURL() : null,
            website: form.website.value,
            userAgent: navigator.userAgent,
        };
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        $('formErr').hidden = true;
        const bad = validate();
        if (bad.length) {
            bad[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
            $('formErr').textContent = 'חסרים פרטים בטופס. השדות שצריך להשלים מסומנים באדום.';
            $('formErr').hidden = false;
            return;
        }
        const btn = $('submitBtn');
        btn.disabled = true;
        btn.textContent = 'שולח…';
        try {
            // text/plain כדי שהדפדפן לא ישלח בקשת preflight ל-Apps Script
            const res = await fetch(ENDPOINT, { method: 'POST', body: JSON.stringify(payload()), headers: { 'Content-Type': 'text/plain;charset=utf-8' } });
            const out = await res.json();
            if (!out.ok) throw new Error(out.error || 'failed');
            form.hidden = true;
            $('done').hidden = false;
            window.scrollTo(0, 0);
        } catch (err) {
            $('formErr').textContent = 'השליחה לא הצליחה. נסו שוב בעוד רגע. אם זה חוזר, שלחו לנו הודעה בוואטסאפ.';
            $('formErr').hidden = false;
            btn.disabled = false;
            btn.textContent = 'שליחת ההצהרה';
        }
    });

    // ברירת מחדל: היום, או התאריך שמגיע בקישור ?date=2026-11-03
    const qsDate = new URLSearchParams(location.search).get('date');
    form.procedureDate.value = /^\d{4}-\d{2}-\d{2}$/.test(qsDate || '') ? qsDate : new Date().toISOString().slice(0, 10);
    refresh();
})();
