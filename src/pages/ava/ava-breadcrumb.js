/* SIGAA MAIS — Breadcrumb Global da Turma Virtual (/sigaa/ava/*)
   Exibe trilha de navegação consistente com o Portal do Discente em todas as páginas do AVA. */

window.SigaaUX = window.SigaaUX || {};

window.SigaaUX.AvaBreadcrumb = (() => {
  "use strict";

  const dom = window.SigaaUX && window.SigaaUX.DOM;
  if (!dom) return null;

  const { safeQuery, safeQueryAll } = dom;
  const BREADCRUMB_ID = "sigaa-ux-ava-breadcrumb";

  const ROUTE_TITLES = [
    ["/ava/PlanoCurso/", "Plano de Curso"],
    ["/ava/NoticiaTurma/", "Notícias"],
    ["/ava/TarefaTurma/", "Tarefas"],
    ["/ava/FrequenciaAluno/", "Frequência"],
    ["/ava/ForumTurma/", "Fóruns"],
    ["/ava/IndicacaoReferencia/", "Referências"],
    ["/ava/ArquivoTurma/", "Arquivos"],
    ["/ava/VideoTurma/", "Vídeos"],
    ["/ava/DataAvaliacao/", "Avaliações"],
    ["/ava/participantes", "Participantes"],
    ["/ava/PerfilUsuarioAva/", "Gerenciar Perfil"],
    ["/ava/Relatorios/timeline", "Linha do Tempo"],
    ["/ava/estatisticas", "Estatísticas"],
    ["/ava/Enquete/", "Enquetes"],
    ["/ava/Questionario/", "Questionários"],
    ["/ava/Grupo/", "Ver Grupo"],
    ["/ava/Notas/", "Ver Notas"],
    ["/ava/Conteudo/", "Conteúdo"],
    ["/ava/Programa/", "Programa"]
  ];

  function extractCleanText(element) {
    if (!element) return "";
    const clone = element.cloneNode(true);
    safeQueryAll(
      ".sigaa-ux-ava-syllabus-title-icon, .sigaa-ux-ava-profile-icon, .sigaa-ux-ava-task-card-badge, svg",
      clone
    ).forEach((el) => el.remove());
    return (clone.textContent || "").replace(/\s+/g, " ").trim();
  }

  function resolvePageHeaderInfo(scope) {
    if (safeQuery("#ultimaNoticia", scope) || safeQuery(".topico-aula", scope)) {
      return { title: "Principal", legend: null };
    }

    if (safeQuery("table.participantes, form.sigaa-ux-ava-participants-form", scope)) {
      return { title: "Participantes", legend: null };
    }

    const legend =
      safeQuery("#scroll-wrapper > fieldset > legend", scope) ||
      safeQuery("#scroll-wrapper > form fieldset > legend", scope) ||
      safeQuery("fieldset > legend", scope);
    const legendText = extractCleanText(legend);
    if (
      safeQuery("form[action*='PerfilUsuarioAva/']", scope) ||
      /gerenciar seu perfil/i.test(legendText) ||
      (window.location.pathname || "").includes("/ava/PerfilUsuarioAva/")
    ) {
      return { title: "Gerenciar Perfil", legend };
    }
    if (legendText && !/^docentes\s*\(/i.test(legendText) && !/^discentes\s*\(/i.test(legendText)) {
      return { title: legendText, legend };
    }

    const path = window.location.pathname || "";
    const match = ROUTE_TITLES.find(([prefix]) => path.includes(prefix));
    if (match) return { title: match[1], legend: null };

    return { title: "Principal", legend: null };
  }

  function hideRedundantLegacyTitle(legend) {
    if (!legend || safeQuery(".sigaa-ux-ava-task-card-badge", legend)) return;
    const fieldset = legend.parentElement;
    if (fieldset && fieldset.tagName === "FIELDSET") {
      const hasOtherContent = Array.from(fieldset.children).some(
        (child) => child !== legend && child.tagName !== "BR"
      );
      if (!hasOtherContent) {
        fieldset.classList.add("sigaa-ux-ava-legacy-title-hidden");
        return;
      }
    }
    legend.classList.add("sigaa-ux-ava-legacy-title-hidden");
  }

  function navigateToPortal(event) {
    const portalBtn =
      safeQuery("#formAcoesTurma\\:botaoPortalDiscente") ||
      safeQuery("button[id$='botaoPortalDiscente']");
    if (portalBtn && typeof portalBtn.click === "function") {
      event.preventDefault();
      portalBtn.click();
    }
  }

  function createSeparator() {
    const sep = document.createElement("span");
    sep.className = "sigaa-ux-ava-breadcrumb-sep";
    sep.setAttribute("aria-hidden", "true");
    sep.textContent = ">";
    return sep;
  }

  function ensureBreadcrumb() {
    const content = safeQuery("#conteudo");
    if (!content) return false;
    const container = safeQuery("#scroll-wrapper", content) || content;
    const { title: currentTitle, legend } = resolvePageHeaderInfo(content);
    hideRedundantLegacyTitle(legend);

    let nav = safeQuery(`#${BREADCRUMB_ID}`, content);
    if (nav) {
      if (nav.dataset.sigaaUxBreadcrumbSig === currentTitle) {
        if (container.firstElementChild !== nav) container.prepend(nav);
        return true;
      }
      nav.textContent = "";
    } else {
      nav = document.createElement("nav");
      nav.id = BREADCRUMB_ID;
      nav.className = "sigaa-ux-breadcrumb sigaa-ux-ava-breadcrumb";
      nav.setAttribute("aria-label", "Trilha de navegação");
    }

    nav.dataset.sigaaUxBreadcrumbSig = currentTitle;

    const portalLink = document.createElement("a");
    portalLink.className = "sigaa-ux-ava-breadcrumb-link";
    portalLink.href = "/sigaa/verPortalDiscente.do";
    portalLink.textContent = "Portal do Discente";
    portalLink.addEventListener("click", navigateToPortal);
    nav.appendChild(portalLink);

    nav.appendChild(createSeparator());

    const currentSpan = document.createElement("span");
    currentSpan.className = "sigaa-ux-ava-breadcrumb-current";
    currentSpan.setAttribute("aria-current", "page");
    currentSpan.textContent = currentTitle;
    nav.appendChild(currentSpan);

    if (container.firstElementChild !== nav) {
      container.prepend(nav);
    }
    return true;
  }

  return {
    ensureBreadcrumb
  };
})();
