// ============================================================================
// CONFIGURAÇÃO DE RASTREAMENTO (preencha os IDs quando criar as contas)
// ============================================================================
const TRACKING_CONFIG = {
  gtmId: 'GTM-5PSZBVDC',  // Google Tag Manager (já carregado no HTML)
  ga4Id: 'G-E1DLQ8HL8R',  // Google Analytics 4 (já carregado no HTML)
  googleAdsId: '',        // Google Ads — ex.: 'AW-XXXXXXXXXX'
  googleAdsLabel: '',     // Conversão Google Ads — ex.: 'AW-XXXXXXXXXX/AbCdEfGhIjK'
  metaPixelId: ''         // Pixel da Meta (Instagram/Facebook) — ex.: '123456789012345'
};

// Persiste UTMs da entrada (ex.: bio do Instagram ou TikTok) durante a sessão
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
(function captureUtms() {
  try {
    const params = new URLSearchParams(window.location.search);
    UTM_KEYS.forEach(k => {
      const val = params.get(k);
      if (val) sessionStorage.setItem(k, val);
    });
  } catch (_) {}
})();

function getStoredUtms() {
  const utms = {};
  try {
    UTM_KEYS.forEach(k => {
      const val = sessionStorage.getItem(k);
      if (val) utms[k] = val;
    });
  } catch (_) {}
  return utms;
}

// Carrega Google Analytics 4 / Google Ads dinamicamente caso ainda não esteja no HTML
(function initGoogleTag() {
  const hasGtagScript = !!document.querySelector('script[src*="googletagmanager.com/gtag/js"]');
  const primaryId = TRACKING_CONFIG.ga4Id || TRACKING_CONFIG.googleAdsId;
  if (!primaryId) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };

  if (!hasGtagScript) {
    window.gtag('js', new Date());
    if (TRACKING_CONFIG.ga4Id) window.gtag('config', TRACKING_CONFIG.ga4Id);
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(primaryId)}`;
    document.head.appendChild(s);
  }
  if (TRACKING_CONFIG.googleAdsId) window.gtag('config', TRACKING_CONFIG.googleAdsId);
})();

// Carrega Meta Pixel dinamicamente se configurado
(function initMetaPixel() {
  if (!TRACKING_CONFIG.metaPixelId) return;
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
  n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
  document,'script','https://connect.facebook.net/en_US/fbevents.js');
  window.fbq('init', TRACKING_CONFIG.metaPixelId);
  window.fbq('track', 'PageView');
})();

function trackEvent(eventName, params = {}) {
  const payload = { page_path: window.location.pathname, ...getStoredUtms(), ...params };
  if (TRACKING_CONFIG.ga4Id || TRACKING_CONFIG.googleAdsId) {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, payload);
    }
  } else if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({ event: eventName, ...payload });
  }
}

// ============================================================================
// LINKS DO WHATSAPP + EVENTOS DE CONVERSÃO
// ============================================================================
const WA_NUMBER = '5561992496159';
const WA_MSG = 'Olá, Rosemeire! Gostaria de agendar uma conversa.';

document.querySelectorAll('[data-wa]').forEach(a => {
  const customMsg = a.getAttribute('data-wa-msg') || WA_MSG;
  a.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(customMsg)}`;
  a.target = '_blank';
  a.rel = 'noopener';

  a.addEventListener('click', () => {
    const location = a.getAttribute('data-wa-source') || 'site';
    trackEvent('whatsapp_click', { button_location: location });
    trackEvent('generate_lead', { method: 'WhatsApp', button_location: location });

    if (typeof window.gtag === 'function' && TRACKING_CONFIG.googleAdsLabel) {
      window.gtag('event', 'conversion', { send_to: TRACKING_CONFIG.googleAdsLabel });
    }
    if (typeof window.fbq === 'function') {
      window.fbq('track', 'Contact', { content_name: location });
    }
  });
});

// Rastreia cliques para redes sociais
document.querySelectorAll('a[href*="instagram.com"], a[href*="tiktok.com"]').forEach(a => {
  a.addEventListener('click', () => {
    const platform = a.href.includes('instagram.com') ? 'instagram' : 'tiktok';
    trackEvent('social_click', { platform });
  });
});

// ============================================================================
// NAVEGAÇÃO E ANIMAÇÕES
// ============================================================================
const header = document.getElementById('header');
if (header) {
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

const toggle = document.getElementById('menuToggle');
const nav = document.getElementById('nav');
if (toggle && nav) {
  const setMenu = open => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
  };
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
}

const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));
