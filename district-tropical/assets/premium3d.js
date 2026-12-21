/* DISTRICT TROPICAL — PREMIUM 3D
   Les cartes/panneaux/boutons prennent de la profondeur 3D au toucher
   et à la souris. Pas de particules flottantes : Johan les a fait
   retirer de la ville le 2026-12-19. */
(function () {
  "use strict";
  var reduced = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- inclinaison 3D des cartes ---------- */
  var TILT_SEL = ".hcard,.shopcard,.clan-card,.eqcard,.skill,.mode," +
    ".cards>.panel,.list-card,.arena-card,.mount-hero,.node";
  if (finePointer && !reduced) {
    var tiltEl = null, tiltRaf = 0, tiltEv = null;
    /* FLUIDITE : un seul recalcul par image, jamais par evenement
       souris (getBoundingClientRect force le layout) */
    document.addEventListener("pointermove", function (ev) {
      tiltEv = ev;
      if (tiltRaf) return;
      tiltRaf = requestAnimationFrame(function () {
        tiltRaf = 0;
        var ev = tiltEv;
        if (!ev) return;
      var el = ev.target.closest ? ev.target.closest(TILT_SEL) : null;
      if (tiltEl && tiltEl !== el) {
        tiltEl.style.transform = "";
        tiltEl.classList.remove("tilt-on");
        tiltEl = null;
      }
      if (!el) return;
      var r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var px = (ev.clientX - r.left) / r.width;
      var py = (ev.clientY - r.top) / r.height;
      tiltEl = el;
      el.classList.add("tilt-on");
      el.style.setProperty("--mx", (px * 100) + "%");
      el.style.setProperty("--my", (py * 100) + "%");
      el.style.transform = "perspective(900px) rotateX(" +
        ((0.5 - py) * 9).toFixed(2) + "deg) rotateY(" +
        ((px - 0.5) * 11).toFixed(2) + "deg) translateY(-4px) scale(1.015)";
      });
    }, { passive: true });
    document.addEventListener("pointerleave", function () {
      if (tiltEl) {
        tiltEl.style.transform = "";
        tiltEl.classList.remove("tilt-on");
        tiltEl = null;
      }
    }, true);
  }

  /* Particules flottantes retirées à la demande de Johan
     (2026-12-19) : plus de gemmes/pièces en lévitation sur la ville
     ni sur les autres écrans. L'inclinaison 3D des cartes reste. */
})();
