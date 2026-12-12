/* ============================================================
   SANENGE — Obras e Saneamento
   script.js — v1.0
   Autor: Dev Sênior (30+ anos)
   ============================================================ */

'use strict';

/* ------------------------------------------------------------
   0. CONFIGURAÇÃO GLOBAL
   ------------------------------------------------------------ */
const CONFIG = {
  whatsappNumber: '5548999848844', // formato internacional, sem + e sem espaços
  whatsappDefaultMsg: 'Olá Sanenge! Vim pelo site e gostaria de um orçamento.',
  headerScrollThreshold: 50,
  backToTopThreshold: 400,
};

/* ------------------------------------------------------------
   1. UTILITÁRIOS
   ------------------------------------------------------------ */
const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];

function debounce(fn, wait = 150) {
  let timeout;
  return function (...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn.apply(this, args), wait);
  };
}

function buildWhatsAppLink(message = CONFIG.whatsappDefaultMsg) {
  return `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/* ------------------------------------------------------------
   2. HEADER — sombra ao rolar + menu mobile
   ------------------------------------------------------------ */
function initHeader() {
  const header = $('#header');
  const menuToggle = $('#menuToggle');
  const nav = $('#nav');

  if (!header) return;

  // Sombra ao rolar
  const handleScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > CONFIG.headerScrollThreshold);
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // Menu mobile
  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      menuToggle.classList.toggle('active', isOpen);
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Fecha menu ao clicar em qualquer link
    $$('.nav-link, .btn-nav', nav).forEach((link) => {
      link.addEventListener('click', () => {
        nav.classList.remove('open');
        menuToggle.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Abrir menu');
        document.body.style.overflow = '';
      });
    });

    // Fecha menu com ESC
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        menuToggle.click();
      }
    });

    // Fecha menu ao clicar fora
    document.addEventListener('click', (e) => {
      if (
        nav.classList.contains('open') &&
        !nav.contains(e.target) &&
        !menuToggle.contains(e.target)
      ) {
        menuToggle.click();
      }
    });
  }
}

/* ------------------------------------------------------------
   3. SCROLL SUAVE + NAV LINK ATIVO
   ------------------------------------------------------------ */
function initSmoothScroll() {
  $$('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const headerH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 76;
      const top = target.getBoundingClientRect().top + window.scrollY - headerH + 2;

      window.scrollTo({ top, behavior: 'smooth' });

      // Atualiza URL sem pular a página
      history.pushState(null, '', href);
    });
  });
}

function initActiveNavLink() {
  const sections = $$('section[id]');
  const navLinks = $$('.nav-link');
  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    },
    {
      rootMargin: '-30% 0px -60% 0px',
      threshold: 0,
    }
  );

  sections.forEach((section) => observer.observe(section));
}

/* ------------------------------------------------------------
   4. SCROLL REVEAL — animação de entrada dos elementos
   ------------------------------------------------------------ */
function initScrollReveal() {
  const selectors = [
    '.section-header',
    '.sobre-text',
    '.highlight-card',
    '.servico-card',
    '.diferencial',
    '.numero-item',
    '.empresa-card',
    '.contato-info',
    '.contato-form',
    '.politica-content',
  ];

  const elements = $$(selectors.join(', '));
  elements.forEach((el) => el.classList.add('reveal'));

  if (!('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -60px 0px',
    }
  );

  elements.forEach((el) => observer.observe(el));
}

/* ------------------------------------------------------------
   5. CONTADOR ANIMADO — seção Números
   ------------------------------------------------------------ */
function initCounters() {
  const numeros = $$('.numero');
  if (!numeros.length) return;

  const animateCount = (el) => {
    const target = parseInt(el.dataset.target, 10) || 0;
    const duration = 1800;
    const start = performance.now();
    const initial = 0;

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(initial + (target - initial) * eased);
      el.textContent = current.toLocaleString('pt-BR');

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target.toLocaleString('pt-BR');
      }
    };

    requestAnimationFrame(step);
  };

  if (!('IntersectionObserver' in window)) {
    numeros.forEach(animateCount);
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  numeros.forEach((el) => observer.observe(el));
}

/* ------------------------------------------------------------
   6. FORMULÁRIO DE CONTATO — validação + envio via WhatsApp
   ------------------------------------------------------------ */
function initContactForm() {
  const form = $('#contatoForm');
  if (!form) return;

  const nome = $('#nome');
  const email = $('#email');
  const telefone = $('#telefone');
  const servico = $('#servico');
  const mensagem = $('#mensagem');

  // Máscara de telefone simples
  if (telefone) {
    telefone.addEventListener('input', (e) => {
      let v = e.target.value.replace(/\D/g, '').slice(0, 11);
      if (v.length > 6) {
        v = `(${v.slice(0, 2)}) ${v.slice(2, 7)}-${v.slice(7)}`;
      } else if (v.length > 2) {
        v = `(${v.slice(0, 2)}) ${v.slice(2)}`;
      } else if (v.length > 0) {
        v = `(${v}`;
      }
      e.target.value = v;
    });
  }

  const setError = (field, hasError) => {
    if (!field) return;
    field.classList.toggle('error', hasError);
  };

  const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    let ok = true;

    if (!nome.value.trim() || nome.value.trim().length < 3) {
      setError(nome, true);
      ok = false;
    } else {
      setError(nome, false);
    }

    if (!isValidEmail(email.value.trim())) {
      setError(email, true);
      ok = false;
    } else {
      setError(email, false);
    }

    if (telefone.value.replace(/\D/g, '').length < 10) {
      setError(telefone, true);
      ok = false;
    } else {
      setError(telefone, false);
    }

    if (!mensagem.value.trim() || mensagem.value.trim().length < 10) {
      setError(mensagem, true);
      ok = false;
    } else {
      setError(mensagem, false);
    }

    if (!ok) {
      // Foca no primeiro campo inválido
      const firstError = $('.error', form);
      if (firstError) firstError.focus();
      return;
    }

    // Monta mensagem para WhatsApp
    const texto =
      `*Novo contato pelo site Sanenge*\n\n` +
      `*Nome:* ${nome.value.trim()}\n` +
      `*E-mail:* ${email.value.trim()}\n` +
      `*Telefone:* ${telefone.value.trim()}\n` +
      (servico.value ? `*Serviço:* ${servico.value}\n` : '') +
      `\n*Mensagem:*\n${mensagem.value.trim()}`;

    const link = buildWhatsAppLink(texto);

    // Feedback visual + abertura do WhatsApp
    const btn = form.querySelector('button[type="submit"]');
    const originalHTML = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span>⏳</span> Abrindo WhatsApp...';

    setTimeout(() => {
      window.open(link, '_blank', 'noopener');
      btn.innerHTML = '<span>✅</span> Mensagem pronta!';
      form.reset();

      setTimeout(() => {
        btn.disabled = false;
        btn.innerHTML = originalHTML;
      }, 2200);
    }, 500);
  });

  // Remove estado de erro ao digitar
  [nome, email, telefone, mensagem].forEach((field) => {
    if (!field) return;
    field.addEventListener('input', () => setError(field, false));
  });
}

/* ------------------------------------------------------------
   7. BOTÃO VOLTAR AO TOPO
   ------------------------------------------------------------ */
function initBackToTop() {
  const btn = $('#backToTop');
  if (!btn) return;

  const toggle = () => {
    btn.classList.toggle('visible', window.scrollY > CONFIG.backToTopThreshold);
  };
  window.addEventListener('scroll', toggle, { passive: true });
  toggle();

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ------------------------------------------------------------
   8. ANO AUTOMÁTICO NO FOOTER
   ------------------------------------------------------------ */
function initCurrentYear() {
  const ano = $('#anoAtual');
  if (ano) ano.textContent = new Date().getFullYear();

  const dataAtualizacao = $('#dataAtualizacao');
  if (dataAtualizacao) {
    const meses = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
    ];
    const now = new Date();
    dataAtualizacao.textContent = `${meses[now.getMonth()]} de ${now.getFullYear()}`;
  }
}

/* ------------------------------------------------------------
   9. TRACKING DE EVENTOS (Google Ads / GA4)
   ------------------------------------------------------------ */
function trackEvent(eventName, params = {}) {
  // GA4
  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }
  // Google Ads Conversion (se configurado)
  if (typeof window.gtag_report_conversion === 'function') {
    window.gtag_report_conversion();
  }
  // Debug
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    console.log('[track]', eventName, params);
  }
}

function initTracking() {
  // Cliques em WhatsApp
  $$('a[href*="wa.me"]').forEach((link) => {
    link.addEventListener('click', () => {
      trackEvent('click_whatsapp', {
        event_category: 'contato',
        event_label: 'whatsapp_button',
      });
    });
  });

  // Cliques em telefone
  $$('a[href^="tel:"]').forEach((link) => {
    link.addEventListener('click', () => {
      trackEvent('click_telefone', {
        event_category: 'contato',
        event_label: 'phone_button',
      });
    });
  });

  // Cliques em e-mail
  $$('a[href^="mailto:"]').forEach((link) => {
    link.addEventListener('click', () => {
      trackEvent('click_email', {
        event_category: 'contato',
        event_label: 'email_button',
      });
    });
  });

  // Envio de formulário (sucesso)
  const form = $('#contatoForm');
  if (form) {
    form.addEventListener('submit', () => {
      // Dispara depois da validação — checa se há erros
      setTimeout(() => {
        if (!$('.error', form)) {
          trackEvent('form_submit', {
            event_category: 'contato',
            event_label: 'contact_form',
          });
        }
      }, 100);
    });
  }
}

/* ------------------------------------------------------------
   10. INTEGRAÇÃO COM WHATSAPP — link dinâmico
   ------------------------------------------------------------ */
function initWhatsAppLinks() {
  $$('a[href*="wa.me"]').forEach((link) => {
    // Se não tem texto personalizado, aplica a mensagem padrão
    if (!link.href.includes('text=')) {
      link.href = buildWhatsAppLink();
    }
  });
}

/* ------------------------------------------------------------
   11. LAZY LOAD DE IMAGENS (fallback) e vídeos
   ------------------------------------------------------------ */
function initLazyLoad() {
  const lazyItems = $$('img[data-src], iframe[data-src]');
  if (!lazyItems.length) return;

  if (!('IntersectionObserver' in window)) {
    lazyItems.forEach((el) => {
      el.src = el.dataset.src;
      el.removeAttribute('data-src');
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          el.src = el.dataset.src;
          el.removeAttribute('data-src');
          obs.unobserve(el);
        }
      });
    },
    { rootMargin: '200px' }
  );

  lazyItems.forEach((el) => observer.observe(el));
}

/* ------------------------------------------------------------
   12. PARALLAX SUAVE NO HERO (opcional, com prefers-reduced-motion)
   ------------------------------------------------------------ */
function initHeroParallax() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  const hero = $('.hero');
  const shapes = $$('.shape', hero);
  if (!hero || !shapes.length) return;

  let ticking = false;
  const update = () => {
    const scrolled = window.scrollY;
    if (scrolled > window.innerHeight) {
      ticking = false;
      return;
    }
    shapes.forEach((shape, i) => {
      const speed = 0.15 + i * 0.08;
      shape.style.transform = `translateY(${scrolled * speed}px)`;
    });
    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    },
    { passive: true }
  );
}

/* ------------------------------------------------------------
   13. NAVEGAÇÃO POR TECLADO — foco visível
   ------------------------------------------------------------ */
function initKeyboardNav() {
  document.addEventListener('keydown', (e) => {
    // "S" para skip até o conteúdo (atalho de acessibilidade)
    if (e.key === 's' && e.altKey) {
      const main = $('main') || $('section');
      if (main) {
        main.setAttribute('tabindex', '-1');
        main.focus();
      }
    }
  });
}

/* ------------------------------------------------------------
   14. COOKIES — banner LGPD (simples, sem biblioteca)
   ------------------------------------------------------------ */
function initCookieBanner() {
  const STORAGE_KEY = 'sanenge_cookie_consent';
  if (localStorage.getItem(STORAGE_KEY)) return;

  const banner = document.createElement('div');
  banner.className = 'cookie-banner';
  banner.setAttribute('role', 'dialog');
  banner.setAttribute('aria-live', 'polite');
  banner.setAttribute('aria-label', 'Aviso de cookies');
  banner.innerHTML = `
    <div class="cookie-banner-content">
      <p>
        🍪 Usamos cookies para melhorar sua experiência e analisar o tráfego.
        Ao continuar navegando, você concorda com nossa
        <a href="#politica">Política de Privacidade</a>.
      </p>
      <div class="cookie-banner-actions">
        <button class="cookie-btn cookie-btn-accept" id="cookieAccept">Aceitar</button>
        <button class="cookie-btn cookie-btn-decline" id="cookieDecline">Recusar</button>
      </div>
    </div>
  `;
  document.body.appendChild(banner);

  // Estilos inline para o banner (para não poluir o CSS principal)
  const style = document.createElement('style');
  style.textContent = `
    .cookie-banner {
      position: fixed;
      bottom: 20px;
      left: 20px;
      right: 20px;
      max-width: 480px;
      background: #fff;
      border: 1px solid #d6e2ee;
      border-radius: 16px;
      box-shadow: 0 20px 48px rgba(10,31,46,.16);
      padding: 20px 22px;
      z-index: 1001;
      animation: slideUpCookie .5s ease;
      font-family: 'Inter', sans-serif;
    }
    @keyframes slideUpCookie {
      from { opacity: 0; transform: translateY(30px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .cookie-banner-content p {
      font-size: .88rem;
      color: #4a6478;
      line-height: 1.6;
      margin-bottom: 14px;
    }
    .cookie-banner-content a {
      color: #0077b6;
      text-decoration: underline;
      font-weight: 600;
    }
    .cookie-banner-actions {
      display: flex;
      gap: 10px;
      justify-content: flex-end;
    }
    .cookie-btn {
      padding: 9px 18px;
      border-radius: 999px;
      border: none;
      font-family: 'Inter', sans-serif;
      font-size: .85rem;
      font-weight: 600;
      cursor: pointer;
      transition: all .2s;
    }
    .cookie-btn-accept {
      background: linear-gradient(135deg,#0077b6,#00a8e8);
      color: #fff;
    }
    .cookie-btn-accept:hover { transform: translateY(-2px); }
    .cookie-btn-decline {
      background: #eef3f8;
      color: #4a6478;
    }
    .cookie-btn-decline:hover { background: #d6e2ee; }
    @media (max-width: 480px) {
      .cookie-banner { left: 12px; right: 12px; bottom: 12px; padding: 16px; }
      .cookie-banner-actions { flex-direction: column-reverse; }
      .cookie-btn { width: 100%; }
    }
  `;
  document.head.appendChild(style);

  const close = (accepted) => {
    localStorage.setItem(STORAGE_KEY, accepted ? 'accepted' : 'declined');
    banner.style.opacity = '0';
    banner.style.transform = 'translateY(20px)';
    setTimeout(() => banner.remove(), 300);
    trackEvent('cookie_consent', { event_category: 'lgpd', event_label: accepted ? 'accepted' : 'declined' });
  };

  $('#cookieAccept').addEventListener('click', () => close(true));
  $('#cookieDecline').addEventListener('click', () => close(false));
}

/* ------------------------------------------------------------
   15. BOOT — inicialização geral
   ------------------------------------------------------------ */
function boot() {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
}

function start() {
  try {
    initHeader();
    initSmoothScroll();
    initActiveNavLink();
    initScrollReveal();
    initCounters();
    initContactForm();
    initBackToTop();
    initCurrentYear();
    initWhatsAppLinks();
    initLazyLoad();
    initHeroParallax();
    initKeyboardNav();
    initTracking();
    initCookieBanner();
  } catch (err) {
    console.error('[Sanenge] Erro ao inicializar:', err);
  }
}

boot();

/* ------------------------------------------------------------
   16. EXPORTAÇÃO PARA DEBUG / TESTES
   ------------------------------------------------------------ */
if (typeof window !== 'undefined') {
  window.Sanenge = {
    buildWhatsAppLink,
    trackEvent,
    config: CONFIG,
  };
}
