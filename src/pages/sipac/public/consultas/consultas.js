(() => {
  "use strict";
  if (!document.body.classList.contains("sigaa-ux-sipac-public-active")) return;

  const api = window.SigaaUX && window.SigaaUX.SipacPublic;
  const corpo = document.getElementById("corpo");
  if (!api || !corpo) return;

  corpo
    .querySelectorAll('img[src*="calendario.gif"], img[src*="calendar.gif"]')
    .forEach((img) => {
      if (img.dataset.sigaaUxCalBound === "1") return;
      img.dataset.sigaaUxCalBound = "1";

      let prev = img.previousElementSibling;
      while (prev && prev.tagName !== "INPUT") {
        prev = prev.previousElementSibling;
      }
      const textInput = prev && prev.tagName === "INPUT" ? prev : null;
      if (!textInput) {
        img.classList.add("sigaa-ux-sipac-pub-legacy-hidden");
        return;
      }

      if (!textInput.getAttribute("placeholder")) {
        textInput.setAttribute("placeholder", "dd/mm/aaaa");
      }
      textInput.classList.add("sigaa-ux-sipac-pub-date-text");

      const calBtn = document.createElement("button");
      calBtn.type = "button";
      calBtn.className = "sigaa-ux-sipac-pub-cal-btn";
      calBtn.setAttribute("aria-label", img.title || img.alt || "Abrir calendário");
      calBtn.appendChild(api.makeIcon("calendar", ""));

      img.replaceWith(calBtn);

      if (window.SigaaUX && window.SigaaUX.DOM && typeof window.SigaaUX.DOM.attachNativeDatePicker === "function") {
        window.SigaaUX.DOM.attachNativeDatePicker(calBtn, textInput, null);
      }
    });

  corpo.querySelectorAll("ul.legenda").forEach((legendList) => {
    legendList.classList.add("sigaa-ux-sipac-pub-legenda");
    legendList.querySelectorAll("img").forEach((img) => {
      const icon = api.makeIcon(
        api.mapLegacyIconKey(img.getAttribute("src"), img.title || img.alt || ""),
        "sigaa-ux-sipac-pub-legend-svg"
      );
      img.replaceWith(icon);
    });
  });

  corpo.querySelectorAll("table.listagem tbody td .copiarTexto").forEach((copyEl) => {
    if (copyEl.dataset.sigaaUxCopyDone === "1") return;
    copyEl.dataset.sigaaUxCopyDone = "1";
    copyEl.classList.add("sigaa-ux-sipac-pub-copy-btn");
    if (!copyEl.getAttribute("aria-label")) {
      copyEl.setAttribute("aria-label", copyEl.getAttribute("title") || "Copiar");
    }
    copyEl.textContent = "";
    copyEl.appendChild(api.makeIcon("copy", ""));
  });

  corpo.querySelectorAll("form center").forEach((centerEl) => {
    const nextInput = centerEl.querySelector('input[type="image"][src*="avancar"]');
    const pageSelect = centerEl.querySelector("select");
    if (!nextInput && !pageSelect) return;
    centerEl.classList.add("sigaa-ux-sipac-pub-pagination");
    if (nextInput && nextInput.dataset.sigaaUxNextDone !== "1") {
      nextInput.dataset.sigaaUxNextDone = "1";
      const wrap = document.createElement("span");
      wrap.className = "sigaa-ux-sipac-pub-next-btn";
      wrap.setAttribute("title", "Avançar página");
      wrap.appendChild(api.makeIcon("chevronRight", ""));
      nextInput.parentNode.insertBefore(wrap, nextInput);
      nextInput.classList.add("sigaa-ux-sipac-pub-next-native");
      wrap.appendChild(nextInput);
    }
  });
})();
