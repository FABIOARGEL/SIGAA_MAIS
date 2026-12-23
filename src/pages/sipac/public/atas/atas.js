(() => {
  "use strict";
  if (!document.body.classList.contains("sigaa-ux-sipac-public-active")) return;

  const api = window.SigaaUX && window.SigaaUX.SipacPublic;
  const corpo = document.getElementById("corpo");
  if (!api || !corpo) return;

  corpo.querySelectorAll(".infoAltRem").forEach((legend) => {
    const imgs = Array.from(legend.querySelectorAll("img"));
    if (!imgs.length) return;
    const items = imgs.map((img) => {
      const label =
        api.cleanText({ textContent: img.title || img.alt || "" }) || "Ação";
      return {
        key: api.mapLegacyIconKey(img.getAttribute("src"), label),
        label
      };
    });
    legend.textContent = "";
    items.forEach((item) => {
      const badge = document.createElement("span");
      badge.className = "sigaa-ux-sipac-pub-legend-item";
      badge.append(
        api.makeIcon(item.key, ""),
        document.createTextNode(item.label)
      );
      legend.appendChild(badge);
    });
  });
})();
