/**
 * ABVS AUDITORES Y CONSULTORES SRL
 * Interactive Logic & Application Controls
 */

document.addEventListener('DOMContentLoaded', () => {
  initScrollProgress();
  initHeaderScroll();
  initMobileNav();
  initServiceTabs();
  initQuoteCalculator();
  initFaqAccordion();
  initCalendarFilter();
  initContactForm();
  initStatCounters();
});

/* ==========================================================================
   0. Scroll Progress Indicator
   ========================================================================== */
function initScrollProgress() {
  const bar = document.getElementById('progressBar');
  if (!bar) return;

  window.addEventListener('scroll', () => {
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (totalHeight > 0) {
      const progress = (window.scrollY / totalHeight) * 100;
      bar.style.width = `${progress}%`;
    }
  }, { passive: true });
}

/* ==========================================================================
   1. Header Scroll Effect & ScrollSpy
   ========================================================================== */
function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  const navLinks = document.querySelectorAll('.main-nav .nav-link');
  const sections = document.querySelectorAll('main section[id]');

  if (!header) return;

  function updateHeader() {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    // ScrollSpy active state
    let currentSection = '';
    const scrollPos = window.scrollY + 120;

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        currentSection = section.getAttribute('id');
      }
    });

    if (currentSection) {
      navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${currentSection}`) {
          link.classList.add('active');
        }
      });
    }
  }

  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();
}

/* ==========================================================================
   2. Mobile Navigation Toggle
   ========================================================================== */
function initMobileNav() {
  const toggleBtn = document.getElementById('mobileNavToggle');
  const drawer = document.getElementById('mobileDrawer');
  const links = drawer ? drawer.querySelectorAll('a') : [];

  if (!toggleBtn || !drawer) return;

  toggleBtn.addEventListener('click', () => {
    const isOpen = drawer.classList.contains('open');
    if (isOpen) {
      drawer.classList.remove('open');
      toggleBtn.classList.remove('open');
      document.body.style.overflow = '';
    } else {
      drawer.classList.add('open');
      toggleBtn.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
  });

  links.forEach(link => {
    link.addEventListener('click', () => {
      drawer.classList.remove('open');
      toggleBtn.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

/* ==========================================================================
   3. Service Tabs Filtering
   ========================================================================== */
function initServiceTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  const cards = document.querySelectorAll('.service-card');

  if (!tabBtns.length || !cards.length) return;

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const category = btn.getAttribute('data-category');

      // Update active tab button
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Filter cards
      cards.forEach(card => {
        const cardCategory = card.getAttribute('data-category');
        if (category === 'all' || cardCategory === category) {
          card.style.display = 'flex';
          card.style.animation = 'fadeIn 0.4s ease forwards';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

/* ==========================================================================
   4. Interactive Accounting & Tax Quotation Calculator
   ========================================================================== */
function initQuoteCalculator() {
  const entityOptions = document.querySelectorAll('[name="calc-entity"]');
  const volumeOptions = document.querySelectorAll('[name="calc-volume"]');
  const checkboxes = document.querySelectorAll('.calc-service-checkbox');
  const calcWhatsappBtn = document.getElementById('calcWhatsappBtn');

  // Summary display fields
  const summaryEntity = document.getElementById('summaryEntity');
  const summaryVolume = document.getElementById('summaryVolume');
  const summaryServicesList = document.getElementById('summaryServicesList');
  const summaryEstimateVal = document.getElementById('summaryEstimateVal');

  if (!calcWhatsappBtn) return;

  function calculateQuote() {
    let basePrice = 0;
    let entityType = 'Persona Jurídica (SRL / SA / SAS)';
    let volumeLabel = '1 - 50 Comprobantes / mes';
    let volumeMultiplier = 1.0;
    const selectedServices = [];

    // 1. Get Entity Type
    const selectedEntity = document.querySelector('[name="calc-entity"]:checked') || entityOptions[0];
    if (selectedEntity) {
      if (selectedEntity.value === 'fisica') {
        entityType = 'Persona Física con Actividad Comercial';
        basePrice += 12000;
      } else if (selectedEntity.value === 'juridica') {
        entityType = 'Persona Jurídica (SRL / SA / SAS / EIRL)';
        basePrice += 18000;
      } else {
        entityType = 'Corporativo / Grupo Empresarial';
        basePrice += 30000;
      }
    }

    // 2. Get Volume
    const selectedVolume = document.querySelector('[name="calc-volume"]:checked') || volumeOptions[0];
    if (selectedVolume) {
      if (selectedVolume.value === 'low') {
        volumeLabel = 'Hasta 50 NCF / e-CF mensuales';
        volumeMultiplier = 1.0;
      } else if (selectedVolume.value === 'mid') {
        volumeLabel = '51 - 250 NCF / e-CF mensuales';
        volumeMultiplier = 1.4;
      } else if (selectedVolume.value === 'high') {
        volumeLabel = '251 - 600 NCF / e-CF mensuales';
        volumeMultiplier = 1.9;
      } else {
        volumeLabel = 'Más de 600 NCF / Facturas Electrónicas';
        volumeMultiplier = 2.6;
      }
    }

    // 3. Add Selected Modules
    checkboxes.forEach(cb => {
      const parentBox = cb.closest('.calc-checkbox-item');
      if (cb.checked) {
        if (parentBox) parentBox.classList.add('checked');
        const price = parseFloat(cb.getAttribute('data-price') || 0);
        const name = cb.getAttribute('data-name');
        basePrice += price;
        selectedServices.push(name);
      } else {
        if (parentBox) parentBox.classList.remove('checked');
      }
    });

    // Compute estimate range
    const totalMin = Math.round((basePrice * volumeMultiplier) / 500) * 500;
    const totalMax = Math.round((totalMin * 1.35) / 500) * 500;

    // Update UI Summary
    if (summaryEntity) summaryEntity.textContent = entityType;
    if (summaryVolume) summaryVolume.textContent = volumeLabel;
    if (summaryEstimateVal) {
      summaryEstimateVal.textContent = `RD$ ${totalMin.toLocaleString('es-DO')} - RD$ ${totalMax.toLocaleString('es-DO')} / mes`;
    }

    if (summaryServicesList) {
      if (selectedServices.length === 0) {
        summaryServicesList.innerHTML = '<span class="text-slate-400 text-xs">Seleccione los módulos deseados arriba</span>';
      } else {
        summaryServicesList.innerHTML = selectedServices
          .map(s => `<li class="flex items-center gap-1.5 text-xs text-slate-700 font-medium"><span class="w-1.5 h-1.5 rounded-full bg-brand-violet"></span>${s}</li>`)
          .join('');
      }
    }

    // Track GA4 event on quote calculation
    trackGAEvent('generate_lead_quote', {
      entity_type: entityType,
      volume_tier: selectedVolume?.value || 'low',
      estimated_min: totalMin,
      estimated_max: totalMax
    });

    // WhatsApp Message Generator
    const servicesText = selectedServices.length ? selectedServices.join(', ') : 'Asesoría Integral General';
    const message = `Hola ABVS Auditores y Consultores SRL, solicito una propuesta formal con los siguientes requerimientos:
- Tipo de Empresa: ${entityType}
- Volumen de Comprobantes: ${volumeLabel}
- Servicios Seleccionados: ${servicesText}
- Estimado Preliminar: RD$ ${totalMin.toLocaleString('es-DO')} - RD$ ${totalMax.toLocaleString('es-DO')} mensual
Agradezco coordinar una reunión técnica para afinar detalles.`;

    const encodedMsg = encodeURIComponent(message);
    calcWhatsappBtn.href = `https://wa.me/18098521076?text=${encodedMsg}`;
  }

  // Bind WhatsApp click tracking
  if (calcWhatsappBtn) {
    calcWhatsappBtn.addEventListener('click', () => {
      trackGAEvent('click_whatsapp', { source: 'quote_calculator' });
    });
  }

  // Bind radio buttons visual styles & events
  entityOptions.forEach(radio => {
    radio.addEventListener('change', () => {
      document.querySelectorAll('.calc-option-box[data-for="entity"]').forEach(b => b.classList.remove('selected'));
      const parent = radio.closest('.calc-option-box');
      if (parent) parent.classList.add('selected');
      calculateQuote();
    });
  });

  volumeOptions.forEach(radio => {
    radio.addEventListener('change', () => {
      document.querySelectorAll('.calc-option-box[data-for="volume"]').forEach(b => b.classList.remove('selected'));
      const parent = radio.closest('.calc-option-box');
      if (parent) parent.classList.add('selected');
      calculateQuote();
    });
  });

  checkboxes.forEach(cb => {
    cb.addEventListener('change', calculateQuote);
  });

  // Initial Calculation
  calculateQuote();
}

/* ==========================================================================
   5. DGII Fiscal Calendar 2026 Filter
   ========================================================================== */
function initCalendarFilter() {
  const filterButtons = document.querySelectorAll('.cal-filter-btn');
  const calendarCards = document.querySelectorAll('.calendar-card');

  if (!filterButtons.length || !calendarCards.length) return;

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.getAttribute('data-type');
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      calendarCards.forEach(card => {
        const cardType = card.getAttribute('data-type');
        if (type === 'all' || cardType === type) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

/* ==========================================================================
   6. FAQ Accordion
   ========================================================================== */
function initFaqAccordion() {
  const faqCards = document.querySelectorAll('.faq-card');

  faqCards.forEach(card => {
    const header = card.querySelector('.faq-header');
    if (!header) return;

    header.addEventListener('click', () => {
      const isActive = card.classList.contains('active');

      // Close other cards for neat institutional look
      faqCards.forEach(c => {
        if (c !== card) c.classList.remove('active');
      });

      if (isActive) {
        card.classList.remove('active');
      } else {
        card.classList.add('active');
      }
    });
  });
}

/* ==========================================================================
   7. Contact Form Handler, Anti-Spam & Feedback Toast
   ========================================================================== */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // 1. Honeypot anti-bot validation
    const honeypot = document.getElementById('contactHoneypot')?.value || '';
    if (honeypot.trim() !== '') {
      console.warn('Bot submission blocked via honeypot trap.');
      form.reset();
      return;
    }

    // 2. Extract and sanitize inputs
    const rawName = document.getElementById('contactName')?.value || '';
    const rawCompany = document.getElementById('contactCompany')?.value || '';
    const rawRnc = document.getElementById('contactRnc')?.value || '';
    const rawService = document.getElementById('contactService')?.value || '';
    const rawMessage = document.getElementById('contactMessage')?.value || '';

    const name = sanitizeInput(rawName);
    const company = sanitizeInput(rawCompany);
    const rnc = sanitizeInput(rawRnc);
    const service = sanitizeInput(rawService);
    const message = sanitizeInput(rawMessage);

    // 3. Track GA4 Conversion
    trackGAEvent('contact_form_submit', {
      service_selected: service,
      has_rnc: Boolean(rnc)
    });

    // 4. Trigger toast notification
    showToast(`¡Gracias ${name}! Su solicitud para ABVS Auditores ha sido recibida con éxito. Le contactaremos en breve.`);

    // 5. Direct WhatsApp backup redirect
    setTimeout(() => {
      const waMsg = encodeURIComponent(`Hola ABVS Auditores y Consultores, soy ${name} de ${company} (RNC: ${rnc}). Quisiera información sobre ${service}. Detalle: ${message}`);
      const askWa = confirm('¿Desea además enviar una copia directa a nuestro WhatsApp de atención prioritaria?');
      if (askWa) {
        trackGAEvent('click_whatsapp', { source: 'form_modal_confirm' });
        window.open(`https://wa.me/18098521076?text=${waMsg}`, '_blank');
      }
      form.reset();
    }, 1200);
  });
}

/* Input Sanitizer Helper against XSS */
function sanitizeInput(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
    .trim();
}

/* GA4 Event Tracker Helper */
function trackGAEvent(eventName, eventParams = {}) {
  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, eventParams);
  }
}

/* Toast alert helper */
function showToast(text) {
  let toast = document.querySelector('.toast-alert');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast-alert';
    document.body.appendChild(toast);
  }

  toast.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" style="color: #10B981; flex-shrink: 0;">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
    </svg>
    <span>${text}</span>
  `;

  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 4500);
}

/* ==========================================================================
   8. Animated Stat Counters
   ========================================================================== */
function initStatCounters() {
  const counters = document.querySelectorAll('.stat-counter');
  if (!counters.length) return;

  let animated = false;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !animated) {
        animated = true;
        counters.forEach(counter => {
          const target = parseInt(counter.getAttribute('data-target') || '0', 10);
          const suffix = counter.getAttribute('data-suffix') || '';
          const prefix = counter.getAttribute('data-prefix') || '';
          const duration = 1600;
          const stepTime = 20;
          const steps = duration / stepTime;
          const increment = target / steps;
          let current = 0;

          const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
              counter.textContent = `${prefix}${target}${suffix}`;
              clearInterval(timer);
            } else {
              counter.textContent = `${prefix}${Math.floor(current)}${suffix}`;
            }
          }, stepTime);
        });
      }
    });
  }, { threshold: 0.2 });

  const statsSection = document.querySelector('.stats-observe-section') || counters[0];
  if (statsSection) {
    observer.observe(statsSection);
  }
}
