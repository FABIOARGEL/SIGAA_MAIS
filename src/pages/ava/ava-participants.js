/* =============================================================================
   SIGAA UX — AVA · Participantes (Docentes e Discentes)
   Converte table.participantes em grade responsiva de cards sem quebrar
   handlers JSF/A4J (Visualizar Perfil) nem Mensagem.show (Enviar Mensagem).
   ============================================================================= */

(() => {
  "use strict";

  const dom = window.SigaaUX && window.SigaaUX.DOM;
  if (!dom) return;

  const { safeQuery, safeQueryAll } = dom;
  const { makeIcon } = window.SigaaUX.Icons || {};

  function buildStatusDot(infoTd) {
    const statusImg = safeQuery('img[src*="online.png"], img[src*="offline.png"]', infoTd);
    const isOnline = statusImg ? (statusImg.getAttribute("src") || "").includes("online.png") : false;
    const title = statusImg ? (statusImg.getAttribute("title") || (isOnline ? "Usuário On-Line" : "Usuário Off-Line")) : "";
    if (statusImg) statusImg.remove();

    const dot = document.createElement("span");
    dot.className = isOnline ? "sigaa-ux-ava-status-dot is-online" : "sigaa-ux-ava-status-dot";
    if (title) {
      dot.title = title;
      dot.setAttribute("aria-label", title);
    }
    return dot;
  }

  function enhanceActionLink(link, iconKey, fallbackLabel) {
    if (!link) return null;
    const label = link.getAttribute("title") || fallbackLabel;
    link.classList.add("sigaa-ux-ava-participant-btn");
    link.setAttribute("aria-label", label);
    link.setAttribute("title", label);
    if (typeof makeIcon === "function") {
      link.replaceChildren(makeIcon(iconKey, "sigaa-ux-ava-participant-btn-icon"));
    }
    return link;
  }

  function extractMetadataLines(infoTd) {
    const lines = [];
    let current = [];
    Array.from(infoTd.childNodes).forEach((node) => {
      if (node.nodeType === Node.ELEMENT_NODE && node.tagName === "BR") {
        if (current.length) {
          lines.push(current);
          current = [];
        }
        return;
      }
      if (node.nodeType === Node.TEXT_NODE && !node.textContent.trim()) return;
      current.push(node);
    });
    if (current.length) lines.push(current);

    const meta = document.createElement("div");
    meta.className = "sigaa-ux-ava-participant-meta";

    lines.forEach((nodes) => {
      const text = nodes.map((n) => n.textContent || "").join("").replace(/\s+/g, " ").trim();
      if (!text) return;
      const row = document.createElement("div");
      const colonIdx = text.indexOf(":");
      if (colonIdx > 0 && colonIdx < 24) {
        const strong = document.createElement("strong");
        strong.textContent = text.slice(0, colonIdx + 1) + " ";
        row.append(strong, document.createTextNode(text.slice(colonIdx + 1).trim()));
      } else {
        row.textContent = text;
      }
      meta.appendChild(row);
    });
    return meta;
  }

  function buildParticipantCard(photoTd, infoTd, mailTd) {
    const card = document.createElement("article");
    card.className = "sigaa-ux-ava-participant-card";

    const avatar = document.createElement("div");
    avatar.className = "sigaa-ux-ava-participant-avatar";
    const img = safeQuery("img", photoTd);
    if (img) {
      img.removeAttribute("width");
      img.removeAttribute("height");
      avatar.appendChild(img);
    }

    const body = document.createElement("div");
    body.className = "sigaa-ux-ava-participant-body";

    const head = document.createElement("div");
    head.className = "sigaa-ux-ava-participant-head";

    const nameWrap = document.createElement("div");
    nameWrap.className = "sigaa-ux-ava-participant-name-wrap";
    nameWrap.appendChild(buildStatusDot(infoTd));

    const strong = safeQuery("strong", infoTd);
    let profileLink = null;
    const nameEl = document.createElement("div");
    nameEl.className = "sigaa-ux-ava-participant-name";

    if (strong) {
      profileLink = safeQuery('a[title*="Perfil"], a[onclick*="bVisualizarPerfil"], a:has(img[src*="comprovante"])', strong);
      if (profileLink) profileLink.remove();
      while (strong.firstChild) {
        nameEl.appendChild(strong.firstChild);
      }
      strong.remove();
    }
    nameWrap.appendChild(nameEl);

    const actions = document.createElement("div");
    actions.className = "sigaa-ux-ava-participant-actions";
    if (profileLink) {
      actions.appendChild(enhanceActionLink(profileLink, "user", "Visualizar Perfil"));
    }
    const mailLink = mailTd ? safeQuery("a", mailTd) : null;
    if (mailLink) {
      actions.appendChild(enhanceActionLink(mailLink, "mail", "Enviar Mensagem"));
    }

    head.append(nameWrap, actions);
    const meta = extractMetadataLines(infoTd);
    body.append(head, meta);
    card.append(avatar, body);
    return card;
  }

  function enhanceParticipants() {
    const tables = safeQueryAll("#conteudo table.participantes");
    if (!tables.length) return;

    tables.forEach((table) => {
      if (table.dataset.sigaaUxParticipantsReady === "1") return;
      const form = table.closest("form");
      if (form) form.classList.add("sigaa-ux-ava-participants-form");

      const cards = [];
      safeQueryAll("tr", table).forEach((tr) => {
        const cells = Array.from(tr.children).filter((el) => el.tagName === "TD");
        if (cells.length < 2) return;
        for (let i = 0; i + 1 < cells.length; i += 3) {
          const photoTd = cells[i];
          const infoTd = cells[i + 1];
          const mailTd = cells[i + 2] || null;
          if (!safeQuery("strong", infoTd) && !safeQuery("img", photoTd)) continue;
          cards.push(buildParticipantCard(photoTd, infoTd, mailTd));
        }
      });

      if (!cards.length) return;
      const grid = document.createElement("div");
      grid.className = cards.length === 1
        ? "sigaa-ux-ava-participants-grid is-single-col"
        : "sigaa-ux-ava-participants-grid";
      cards.forEach((card) => grid.appendChild(card));

      table.dataset.sigaaUxParticipantsReady = "1";
      table.classList.add("sigaa-ux-ava-participants-legacy");
      table.insertAdjacentElement("afterend", grid);
    });
  }

  function enhanceProfileDialog() {
    safeQueryAll(".ui-dialog .ui-dialog-titlebar-close").forEach((closeBtn) => {
      if (closeBtn.dataset.sigaaUxReady === "1") return;
      closeBtn.dataset.sigaaUxReady = "1";
      closeBtn.setAttribute("aria-label", "Fechar janela");
      closeBtn.setAttribute("title", "Fechar");
      if (!safeQuery(".sigaa-ux-icon", closeBtn) && typeof makeIcon === "function") {
        const icon = makeIcon("close");
        if (icon) closeBtn.appendChild(icon);
      }
    });

    const panel = safeQuery("#basePanelPerfil");
    if (!panel) return;

    const statusImg = safeQuery('img[src*="online.png"], img[src*="offline.png"]', panel);
    if (statusImg && statusImg.dataset.sigaaUxReady !== "1") {
      statusImg.dataset.sigaaUxReady = "1";
      const src = String(statusImg.getAttribute("src") || "").toLowerCase();
      const isOnline = src.includes("online") && !src.includes("offline");
      const dot = document.createElement("span");
      dot.className = "sigaa-ux-ava-status-dot " + (isOnline ? "is-online" : "is-offline");
      const label = statusImg.getAttribute("title") || (isOnline ? "Usuário online no SIGAA" : "Usuário offline no SIGAA");
      dot.title = label;
      dot.setAttribute("aria-label", label);
      statusImg.replaceWith(dot);
    }

    safeQueryAll("a", panel).forEach((link) => {
      const mailImg = safeQuery('img[src*="email_go"]', link);
      if (mailImg && link.dataset.sigaaUxActionReady !== "1") {
        enhanceActionLink(link, "mail", "Enviar Mensagem");
      }
    });
  }

  function boot() {
    enhanceParticipants();
    enhanceProfileDialog();
    const content = safeQuery("#conteudo");
    if (content) {
      new MutationObserver(() => enhanceParticipants()).observe(content, { childList: true, subtree: true });
    }
    if (document.body) {
      new MutationObserver(() => enhanceProfileDialog()).observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
