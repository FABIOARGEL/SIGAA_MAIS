/* Legra UFOPA — Exportação de Grade Horária (PNG) por Semestre
   Mantém a lista original intacta e adiciona um botão "Baixar Grade (PNG)"
   diretamente na linha de cada período (ex.: 2026.2) no Portal do Discente
   e em /portais/discente/turmas.jsf. */

(() => {
  "use strict";

  const DAYS = [
    { id: 2, short: "Seg", full: "Segunda-feira" },
    { id: 3, short: "Ter", full: "Terça-feira" },
    { id: 4, short: "Qua", full: "Quarta-feira" },
    { id: 5, short: "Qui", full: "Quinta-feira" },
    { id: 6, short: "Sex", full: "Sexta-feira" },
    { id: 7, short: "Sáb", full: "Sábado" }
  ];

  // Horários oficiais da UFOPA
  const TIME_SLOTS = {
    M1: ["08:00", "08:50"],
    M2: ["08:50", "09:40"],
    M3: ["09:55", "10:45"],
    M4: ["10:45", "11:35"],
    M5: ["11:35", "12:25"],
    T1: ["14:00", "14:50"],
    T2: ["14:50", "15:40"],
    T3: ["15:55", "16:45"],
    T4: ["16:45", "17:35"],
    T5: ["17:35", "18:25"],
    N1: ["18:25", "19:15"],
    N2: ["19:15", "20:05"],
    N3: ["20:05", "20:55"],
    N4: ["20:55", "21:45"]
  };

  const SHIFT_LABELS = { M: "Manhã", T: "Tarde", N: "Noite" };

  const SLOT_ORDER = Object.keys(TIME_SLOTS);
  const PALETTE_COUNT = 6;

  function cleanText(el) {
    return el ? (el.textContent || "").replace(/\s+/g, " ").trim() : "";
  }

  function makeSvg(key, className) {
    const icons = window.SigaaUX && window.SigaaUX.Icons;
    if (icons && typeof icons.makeSvg === "function") {
      return icons.makeSvg(key, className || "");
    }
    const span = document.createElement("span");
    if (className) span.className = className;
    return span;
  }

  /** Extrai códigos SIGAA (ex.: 24M12, 35T34) ignorando datas entre parênteses. */
  function parseSchedule(rawText) {
    const sanitized = String(rawText || "").replace(/\([^)]*\)/g, " ");
    const regex = /([2-7]+)\s*([MTN])\s*([1-6]+)/gi;
    const entries = [];

    for (const match of sanitized.matchAll(regex)) {
      const daysStr = match[1];
      const shift = match[2].toUpperCase();
      const periods = match[3].split("").filter((p) => TIME_SLOTS[shift + p]);
      if (!periods.length) continue;

      const sortedSlots = [...new Set(periods.map((p) => shift + p))].sort(
        (a, b) => SLOT_ORDER.indexOf(a) - SLOT_ORDER.indexOf(b)
      );
      const start = TIME_SLOTS[sortedSlots[0]][0];
      const end = TIME_SLOTS[sortedSlots[sortedSlots.length - 1]][1];

      for (const d of [...new Set(daysStr.split(""))]) {
        const dayNum = Number(d);
        if (dayNum >= 2 && dayNum <= 7) {
          entries.push({
            day: dayNum,
            shift,
            slots: sortedSlots,
            firstSlot: sortedSlots[0],
            lastSlot: sortedSlots[sortedSlots.length - 1],
            start,
            end
          });
        }
      }
    }
    return entries;
  }

  /** Quebra texto por palavras para caber em maxWidth sem cortar palavras ao meio. */
  function wrapText(ctx, text, maxWidth, maxLines) {
    const words = String(text || "").trim().split(/\s+/).filter(Boolean);
    const lines = [];
    let current = "";

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
        if (lines.length >= maxLines - 1) break;
      }
    }
    if (current && lines.length < maxLines) lines.push(current);

    // Se ainda sobrar texto, adiciona reticências na última linha
    const usedWords = lines.join(" ").split(/\s+/).length;
    if (usedWords < words.length && lines.length > 0) {
      let last = lines[lines.length - 1];
      while (last.length > 3 && ctx.measureText(`${last}…`).width > maxWidth) {
        last = last.slice(0, -1).trimEnd();
      }
      lines[lines.length - 1] = `${last}…`;
    }
    return lines;
  }

  /** Desenha retângulo com cantos arredondados no Canvas. */
  function fillRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.fill();
  }

  /** Desenha e baixa a grade horária concisa em PNG (alta resolução 2x),
      agrupada por turno (Manhã / Tarde / Noite) com horário exato em cada card. */
  function exportGradePng(periodLabel, courses) {
    const hasSaturday = courses.some((c) => c.parsed.some((e) => e.day === 7));
    const activeDays = hasSaturday ? DAYS : DAYS.slice(0, 5);

    const unscheduled = [];
    const shiftBuckets = { M: new Map(), T: new Map(), N: new Map() };

    courses.forEach((course) => {
      if (!course.parsed.length) {
        unscheduled.push(course);
        return;
      }
      course.parsed.forEach((entry) => {
        const bucket = shiftBuckets[entry.shift];
        if (!bucket) return;
        if (!bucket.has(entry.day)) bucket.set(entry.day, []);
        bucket.get(entry.day).push({
          course,
          entry,
          order: SLOT_ORDER.indexOf(entry.firstSlot)
        });
      });
    });

    const activeShifts = ["M", "T", "N"]
      .filter((s) => shiftBuckets[s].size > 0)
      .map((s) => {
        const byDay = shiftBuckets[s];
        let maxStack = 1;
        byDay.forEach((list) => {
          list.sort((a, b) => a.order - b.order);
          if (list.length > maxStack) maxStack = list.length;
        });
        return { shift: s, label: SHIFT_LABELS[s], byDay, maxStack };
      });

    const scale = 2;
    const colShiftW = 86;
    const colDayW = 178;
    const headerH = 44;
    const cardH = 82;
    const cardGap = 6;
    const cellPad = 8;
    const pad = 22;
    const titleH = 38;
    const extraH = unscheduled.length ? 32 : 0;

    const shiftHeights = activeShifts.map(
      (s) => cellPad * 2 + s.maxStack * cardH + Math.max(0, s.maxStack - 1) * cardGap
    );
    const bodyH = shiftHeights.length ? shiftHeights.reduce((a, b) => a + b, 0) : 72;

    const width = pad * 2 + colShiftW + activeDays.length * colDayW;
    const height = pad * 2 + titleH + headerH + bodyH + extraH;

    const canvas = document.createElement("canvas");
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(scale, scale);

    // Fundo branco limpo
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);

    // Título
    ctx.fillStyle = "#0f6460";
    ctx.font = "700 17px system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif";
    ctx.fillText(`UFOPA · Grade Horária (${periodLabel})`, pad, pad + 20);

    const tableTop = pad + titleH;

    // Cabeçalho
    ctx.fillStyle = "#0f6460";
    ctx.fillRect(pad, tableTop, width - pad * 2, headerH);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 12px system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif";
    ctx.fillText("Turno", pad + 12, tableTop + 27);

    activeDays.forEach((d, idx) => {
      const x = pad + colShiftW + idx * colDayW;
      ctx.fillText(d.full.replace("-feira", ""), x + 12, tableTop + 27);
    });

    if (!activeShifts.length) {
      ctx.fillStyle = "#5f6368";
      ctx.font = "400 13px system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif";
      ctx.fillText("Nenhuma turma com horário fixo neste período.", pad + 12, tableTop + headerH + 40);
    }

    const cardColors = ["#e9f5f4", "#eaf2ff", "#fef5dc", "#f3ebff", "#e8f8f0", "#ffedf0"];
    const borderColors = ["#0f6460", "#2563eb", "#b45309", "#7c3aed", "#059669", "#dc2626"];
    const shiftHints = { M: "08:00–12:25", T: "14:00–18:25", N: "18:25–21:45" };

    let cursorY = tableTop + headerH;
    activeShifts.forEach((s, sIdx) => {
      const rowH = shiftHeights[sIdx];

      // Fundo linha + coluna de turno
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(pad, cursorY, width - pad * 2, rowH);
      ctx.fillStyle = "#f4f6f6";
      ctx.fillRect(pad, cursorY, colShiftW, rowH);

      ctx.strokeStyle = "#e2e4e4";
      ctx.lineWidth = 1;
      ctx.strokeRect(pad, cursorY, width - pad * 2, rowH);

      // Rótulo do turno
      ctx.fillStyle = "#0f6460";
      ctx.font = "700 12px system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif";
      ctx.fillText(s.label, pad + 12, cursorY + rowH / 2 - 2);
      ctx.fillStyle = "#5f6368";
      ctx.font = "400 10px system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif";
      ctx.fillText(shiftHints[s.shift], pad + 12, cursorY + rowH / 2 + 13);

      activeDays.forEach((d, cIdx) => {
        const cellX = pad + colShiftW + cIdx * colDayW;
        ctx.strokeStyle = "#e2e4e4";
        ctx.lineWidth = 1;
        ctx.strokeRect(cellX, cursorY, colDayW, rowH);

        const items = s.byDay.get(d.id) || [];
        items.forEach(({ course, entry }, iIdx) => {
          const x = cellX + cellPad;
          const y = cursorY + cellPad + iIdx * (cardH + cardGap);
          const cardW = colDayW - cellPad * 2;
          const ci = course.colorIndex % cardColors.length;

          ctx.fillStyle = cardColors[ci];
          fillRoundRect(ctx, x, y, cardW, cardH, 7);

          // Barrinha lateral recortada no contorno arredondado do card
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(x + 7, y);
          ctx.arcTo(x + cardW, y, x + cardW, y + cardH, 7);
          ctx.arcTo(x + cardW, y + cardH, x, y + cardH, 7);
          ctx.arcTo(x, y + cardH, x, y, 7);
          ctx.arcTo(x, y, x + cardW, y, 7);
          ctx.closePath();
          ctx.clip();
          ctx.fillStyle = borderColors[ci];
          ctx.fillRect(x, y, 4, cardH);
          ctx.restore();

          const textX = x + 11;
          const textMaxW = cardW - 18;

          // Horário exato no topo
          ctx.fillStyle = borderColors[ci];
          ctx.font = "700 10px system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif";
          ctx.fillText(`${entry.start} – ${entry.end}`, textX, y + 17);

          // Nome limpo (remove código de componente de qualquer tamanho, ex.: SSIN0033 -, PC010029 -)
          const cleanName = course.name.replace(/^[A-Z]{2,6}\d{3,8}\s*[-–]\s*/i, "").trim() || course.name;
          ctx.fillStyle = "#1c1c1c";
          ctx.font = "700 11px system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif";
          const lines = wrapText(ctx, cleanName, textMaxW, 3);
          let ly = y + 33;
          lines.forEach((line) => {
            ctx.fillText(line, textX, ly);
            ly += 14;
          });

          if (course.place && ly <= y + cardH - 6) {
            ctx.fillStyle = "#5f6368";
            ctx.font = "400 9.5px system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif";
            const placeLines = wrapText(ctx, course.place, textMaxW, 1);
            if (placeLines[0]) ctx.fillText(placeLines[0], textX, y + cardH - 8);
          }
        });
      });

      cursorY += rowH;
    });

    if (unscheduled.length) {
      ctx.fillStyle = "#5f6368";
      ctx.font = "400 11px system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif";
      ctx.fillText(
        "Sem horário fixo: " + unscheduled.map((c) => c.name.replace(/^[A-Z]{2,6}\d{3,8}\s*[-–]\s*/i, "")).join(" · "),
        pad,
        height - pad + 4
      );
    }

    const safeSlug = String(periodLabel || "semestre")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const link = document.createElement("a");
    link.download = `grade-horaria-${safeSlug || "ufopa"}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  function makeDownloadButton(periodLabel, courses) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sigaa-ux-grade-png-btn";
    btn.setAttribute("aria-label", `Baixar grade horária de ${periodLabel} em PNG`);
    btn.setAttribute("title", `Baixar grade horária de ${periodLabel} em PNG`);
    btn.append(
      makeSvg("download", "sigaa-ux-grade-png-icon"),
      document.createTextNode("Grade PNG")
    );
    btn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      exportGradePng(periodLabel, courses);
    });
    return btn;
  }

  /** Injeta botão na linha de cada período em /portais/discente/turmas.jsf. */
  function enhanceTodasTurmas() {
    const form = document.querySelector(".sigaa-ux-todas-turmas-form, form[action*='/portais/discente/turmas.jsf']") || document.querySelector("#conteudo");
    const table = form && form.querySelector("table.listagem");
    if (!table || table.dataset.sigaaUxGradePngReady === "1") return;

    const headers = Array.from(table.querySelectorAll("thead th")).map((th) => cleanText(th).toLowerCase());
    const nameIdx = Math.max(0, headers.findIndex((h) => /disciplina|componente/i.test(h)));
    const scheduleIdx = headers.findIndex((h) => /hor[aá]rio/i.test(h));
    const placeIdx = headers.findIndex((h) => /local|sala/i.test(h));
    const codeIdx = headers.findIndex((h) => /c[oó]digo/i.test(h));

    const groups = [];
    let current = null;
    let colorIdx = 0;

    Array.from(table.querySelectorAll("tbody tr")).forEach((row) => {
      if (row.closest("table") !== table) return;
      const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
      if (!cells.length) return;

      if (row.classList.contains("sigaa-ux-periodo-row") || (cells.length === 1 && cells[0].classList.contains("periodo"))) {
        const periodCell = cells[0];
        const label = cleanText(periodCell.querySelector(".sigaa-ux-periodo-label")) || cleanText(periodCell) || "Período";
        current = { periodCell, label, courses: [] };
        groups.push(current);
        colorIdx = 0;
        return;
      }

      if (!current) return;
      const nameCell = cells[nameIdx] || cells[1] || cells[0];
      const name = cleanText(nameCell);
      if (!name) return;

      const scheduleCell = scheduleIdx >= 0 ? cells[scheduleIdx] : cells.find((c) => /([2-7]+)\s*[MTN]\s*([1-6]+)/i.test(cleanText(c)));
      const scheduleRaw = cleanText(scheduleCell);
      const place = placeIdx >= 0 ? cleanText(cells[placeIdx]) : (codeIdx >= 0 ? cleanText(cells[codeIdx]) : "");

      current.courses.push({
        name,
        place,
        parsed: parseSchedule(scheduleRaw),
        colorIndex: colorIdx % PALETTE_COUNT
      });
      colorIdx += 1;
    });

    if (!groups.length) return;
    table.dataset.sigaaUxGradePngReady = "1";

    groups.forEach(({ periodCell, label, courses }) => {
      if (!courses.length || periodCell.querySelector(".sigaa-ux-grade-png-btn")) return;
      periodCell.classList.add("sigaa-ux-periodo-has-png");

      const wrap = document.createElement("div");
      wrap.className = "sigaa-ux-periodo-row-flex";
      while (periodCell.firstChild) {
        wrap.appendChild(periodCell.firstChild);
      }

      const toggleBtn = wrap.querySelector(".sigaa-ux-periodo-toggle");
      const chevron = toggleBtn && toggleBtn.querySelector(".sigaa-ux-periodo-chevron");
      const pngBtn = makeDownloadButton(label, courses);

      if (toggleBtn && chevron) {
        // Coloca "Grade PNG" para dentro e o "v" na ponta direita
        wrap.appendChild(pngBtn);
        chevron.addEventListener("click", (event) => {
          event.stopPropagation();
          toggleBtn.click();
        });
        wrap.appendChild(chevron);
      } else {
        wrap.appendChild(pngBtn);
      }
      periodCell.appendChild(wrap);
    });
  }

  /** Injeta botão na linha de semestre (ou cabeçalho) no Portal do Discente (#turmas-portal). */
  function enhancePortalDiscente() {
    const turmasPanel = document.querySelector("#turmas-portal");
    const table = turmasPanel && (turmasPanel.querySelector("table.sigaa-ux-classes-table") || turmasPanel.querySelector("table"));
    if (!table || table.dataset.sigaaUxGradePngReady === "1") return;

    const groups = [];
    let current = null;
    let colorIdx = 0;

    Array.from(table.rows).forEach((row) => {
      if (row.querySelector("th") && !row.querySelector("td")) return;
      if (row.classList.contains("sigaa-ux-spacer-row")) return;

      const cells = Array.from(row.cells);
      const isGroup = row.classList.contains("agrupador") || row.classList.contains("sigaa-ux-row-group") || (cells.length === 1 && cells[0].colSpan > 1);
      if (isGroup && cells[0]) {
        current = { cell: cells[0], label: cleanText(cells[0]) || "Semestre", courses: [] };
        groups.push(current);
        colorIdx = 0;
        return;
      }

      if (cells.length < 3) return;
      const name = cleanText(cells[0].querySelector("a") || cells[0]);
      if (!name) return;

      if (!current) {
        current = { cell: null, label: "Semestre atual", courses: [] };
        groups.push(current);
      }

      current.courses.push({
        name,
        place: cleanText(cells[1]),
        parsed: parseSchedule(cleanText(cells[2])),
        colorIndex: colorIdx % PALETTE_COUNT
      });
      colorIdx += 1;
    });

    if (!groups.length) return;
    table.dataset.sigaaUxGradePngReady = "1";

    groups.forEach(({ cell, label, courses }) => {
      if (!courses.length) return;
      if (cell && !cell.querySelector(".sigaa-ux-grade-png-btn")) {
        const wrap = document.createElement("div");
        wrap.className = "sigaa-ux-periodo-row-flex";
        const labelSpan = document.createElement("span");
        while (cell.firstChild) labelSpan.appendChild(cell.firstChild);
        wrap.append(labelSpan, makeDownloadButton(label, courses));
        cell.appendChild(wrap);
      }
    });
  }

  function init() {
    if (!document.body) return;
    if (document.body.classList.contains("sigaa-ux-discente-turmas-active")) {
      enhanceTodasTurmas();
    } else if (document.body.classList.contains("sigaa-ux-discente-active")) {
      enhancePortalDiscente();
    }
  }

  init();
  [150, 500, 1200].forEach((ms) => window.setTimeout(init, ms));
})();
