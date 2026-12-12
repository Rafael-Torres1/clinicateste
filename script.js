// CONFIGURAÇÃO
const WHATSAPP = "551120740154"; // confirme: DDI + DDD + número do WhatsApp da clínica
const GA_ID = "";                // ex.: "G-XXXXXXXXXX"

const link = t => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`;
const evento = (n, p) => window.gtag && gtag("event", n, p);

document.querySelectorAll("[data-zap]").forEach(a => {
  a.href = link(a.dataset.zap); a.target = "_blank"; a.rel = "noopener noreferrer";
  a.addEventListener("click", () => evento("whatsapp_click", { origem: a.textContent }));
});

const menu = document.getElementById("menu"), nav = document.getElementById("nav");
const abrir = v => { nav.classList.toggle("aberto", v); menu.setAttribute("aria-expanded", v); };
menu.onclick = () => abrir(!nav.classList.contains("aberto"));
nav.onclick = e => e.target.tagName === "A" && abrir(false);
addEventListener("keydown", e => e.key === "Escape" && abrir(false));

const form = document.getElementById("form");
const validar = c => {
  const ok = c.value.trim() !== "";
  c.setAttribute("aria-invalid", !ok);
  document.getElementById("e-" + c.name).textContent = ok ? "" : (c.name === "nome" ? "Digite seu nome." : "Escolha um serviço.");
  return ok;
};
form.addEventListener("input", e => e.target.getAttribute("aria-invalid") === "true" && validar(e.target));
form.addEventListener("submit", e => {
  e.preventDefault();
  const f = form.elements;
  const erros = [f.nome, f.servico].filter(c => !validar(c));
  if (erros.length) return erros[0].focus();
  let t = `Olá! Meu nome é ${f.nome.value.trim()}. Quero agendar: ${f.servico.value}.`;
  if (f.quando.value.trim()) t += ` Preferência: ${f.quando.value.trim()}.`;
  if (f.msg.value.trim()) t += ` ${f.msg.value.trim()}`;
  evento("generate_lead", { servico: f.servico.value });
  window.open(link(t), "_blank", "noopener");
});

// Aberto agora (horário de São Paulo; não considera feriados)
const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", weekday: "short", hour: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map(x => [x.type, x.value]));
const fim = p.weekday === "Sun" ? 0 : p.weekday === "Sat" ? 14 : 18;
document.getElementById("agora").textContent = +p.hour >= 9 && +p.hour < fim ? "Aberto agora" : "Fechado agora. Deixe sua mensagem.";

// Google Analytics, só após consentimento (LGPD)
function medir() {
  const s = document.createElement("script");
  s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
  document.head.append(s);
  window.dataLayer = [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag("js", new Date()); gtag("config", GA_ID);
}
if (GA_ID) {
  let c = null;
  try { c = localStorage.getItem("cookies"); } catch (e) {}
  const banner = document.getElementById("cookies");
  if (c === "sim") medir(); else if (!c) banner.hidden = false;
  banner.onclick = e => {
    const v = e.target.dataset.c;
    if (!v) return;
    try { localStorage.setItem("cookies", v); } catch (e) {}
    banner.hidden = true;
    if (v === "sim") medir();
  };
}

const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
// Spotlight nos cartões de serviço
document.querySelectorAll(".servicos article").forEach(c => c.addEventListener("pointermove", e => {
  const r = c.getBoundingClientRect();
  c.style.setProperty("--x", e.clientX - r.left + "px");
  c.style.setProperty("--y", e.clientY - r.top + "px");
}));
// Contadores
if (!calmo && "IntersectionObserver" in window) {
  const ver = new IntersectionObserver(itens => itens.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    ver.unobserve(target);
    const fim = +target.dataset.num, casas = +target.dataset.casas || 0, ini = performance.now();
    const passo = t => {
      const k = Math.min(Math.max((t - ini) / 1400, 0), 1);
      target.textContent = (fim * (1 - (1 - k) ** 3)).toFixed(casas).replace(".", ",");
      if (k < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }), { threshold: .6 });
  document.querySelectorAll("[data-num]").forEach(n => ver.observe(n));
}
// AOS: os atributos só entram se a biblioteca carregar, para nada ficar invisível
if (window.AOS && !calmo) {
  document.querySelectorAll("main h2, .servicos article, .depo figure, .passos li, .duas > *, details").forEach(el => {
    el.dataset.aos = "fade-up";
    el.dataset.aosDelay = ([...el.parentElement.children].indexOf(el) % 3) * 100;
  });
  AOS.init({ duration: 700, once: true, offset: 60 });
}
