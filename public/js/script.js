/**
 * ABVS Auditores y Consultores, S.R.L.
 * Lógica de interfaz, formulario institucional y gestión de preferencias — abvs.do
 */

(function () {
  'use strict';

  const CONFIG = {
    whatsappNumber: '18098521076',
    contactEmail: 'w.alcantara@abvs.do',
    emailjs: {
      publicKey: '4_v8NJ-304dTlK5oW',
      serviceId: 'service_rmgj8df',
      templateId: 'template_dtvylv8'
    },
    cookieStorageKey: 'abvs_cookie_prefs'
  };

  document.addEventListener('DOMContentLoaded', () => {
    initCurrentYear();
    initHeaderAndScrollSpy();
    initMobileDrawer();
    initPracticeFilter();
    initCalendarFilter();
    initFaqAccordion();
    initProposalForm();
    initCookiePreferences();
  });

  /* --------------------------------------------------------------------------
     1. Año en pie de página
     -------------------------------------------------------------------------- */
  function initCurrentYear() {
    const yearEl = document.getElementById('currentYear');
    if (!yearEl) return;
    const year = new Date().getFullYear();
    if (year >= 2026) {
      yearEl.textContent = String(year);
    }
  }

  /* --------------------------------------------------------------------------
     2. Estado del encabezado y seguimiento de sección activa
     -------------------------------------------------------------------------- */
  function initHeaderAndScrollSpy() {
    const header = document.getElementById('siteHeader');
    const navLinks = Array.from(document.querySelectorAll('.main-nav .nav-link[href^="#"]'));
    const sections = navLinks
      .map((link) => document.querySelector(link.getAttribute('href')))
      .filter(Boolean);

    function onScroll() {
      if (header) {
        header.classList.toggle('scrolled', window.scrollY > 12);
      }
      if (!sections.length) return;

      const offset = window.scrollY + 140;
      let activeId = '';

      sections.forEach((sec) => {
        if (offset >= sec.offsetTop && offset < sec.offsetTop + sec.offsetHeight) {
          activeId = sec.id;
        }
      });

      navLinks.forEach((link) => {
        const isMatch = activeId && link.getAttribute('href') === `#${activeId}`;
        link.classList.toggle('active', Boolean(isMatch));
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* --------------------------------------------------------------------------
     3. Navegación móvil accesible
     -------------------------------------------------------------------------- */
  function initMobileDrawer() {
    const toggle = document.getElementById('menuToggle');
    const drawer = document.getElementById('mobileDrawer');
    if (!toggle || !drawer) return;

    function setOpen(open) {
      drawer.classList.toggle('open', open);
      drawer.setAttribute('aria-hidden', String(!open));
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
      document.body.style.overflow = open ? 'hidden' : '';
    }

    toggle.addEventListener('click', () => {
      const isOpen = drawer.classList.contains('open');
      setOpen(!isOpen);
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('open')) {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 1024 && drawer.classList.contains('open')) {
        setOpen(false);
      }
    });
  }

  /* --------------------------------------------------------------------------
     4. Filtro de áreas de práctica (con balanceo de columnas en cuadrícula)
     -------------------------------------------------------------------------- */
  function initPracticeFilter() {
    const tabs = Array.from(document.querySelectorAll('[data-service-filter]'));
    const items = Array.from(document.querySelectorAll('#practiceGrid .practice-item'));
    if (!tabs.length || !items.length) return;

    function applyFilter(category) {
      const visibleItems = [];
      items.forEach((item) => {
        const match = category === 'all' || item.dataset.category === category;
        item.hidden = !match;
        item.classList.remove('col-even', 'practice-single');
        if (match) {
          visibleItems.push(item);
        }
      });

      if (visibleItems.length === 1) {
        visibleItems[0].classList.add('practice-single');
      } else {
        visibleItems.forEach((item, idx) => {
          if (idx % 2 === 1) {
            item.classList.add('col-even');
          }
        });
      }
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const category = tab.dataset.serviceFilter || 'all';
        tabs.forEach((t) => {
          const isActive = t === tab;
          t.classList.toggle('active', isActive);
          t.setAttribute('aria-selected', String(isActive));
        });
        applyFilter(category);
      });
    });

    applyFilter('all');
  }

  /* --------------------------------------------------------------------------
     5. Filtro del calendario tributario DGII / TSS
     -------------------------------------------------------------------------- */
  function initCalendarFilter() {
    const tabs = Array.from(document.querySelectorAll('[data-cal-filter]'));
    const rows = Array.from(document.querySelectorAll('tr[data-cal-type]'));
    if (!tabs.length || !rows.length) return;

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const type = tab.dataset.calFilter || 'all';
        tabs.forEach((t) => {
          const isActive = t === tab;
          t.classList.toggle('active', isActive);
          t.setAttribute('aria-selected', String(isActive));
        });

        rows.forEach((row) => {
          row.hidden = !(type === 'all' || row.dataset.calType === type);
        });
      });
    });
  }

  /* --------------------------------------------------------------------------
     6. Acordeón de preguntas frecuentes
     -------------------------------------------------------------------------- */
  function initFaqAccordion() {
    const items = Array.from(document.querySelectorAll('#faqList .faq-item'));
    if (!items.length) return;

    items.forEach((item) => {
      const trigger = item.querySelector('.faq-trigger');
      const symbol = item.querySelector('.faq-symbol');
      if (!trigger) return;

      trigger.addEventListener('click', () => {
        const isOpen = item.classList.contains('open');

        items.forEach((other) => {
          other.classList.remove('open');
          const otherTrigger = other.querySelector('.faq-trigger');
          const otherSymbol = other.querySelector('.faq-symbol');
          if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
          if (otherSymbol) otherSymbol.textContent = '+';
        });

        if (!isOpen) {
          item.classList.add('open');
          trigger.setAttribute('aria-expanded', 'true');
          if (symbol) symbol.textContent = '−';
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     7. Formulario guiado de solicitud de evaluación (EmailJS + respaldo directo)
     -------------------------------------------------------------------------- */
  function initProposalForm() {
    const form = document.getElementById('proposalForm');
    if (!form) return;

    const entityInputs = Array.from(form.querySelectorAll('input[name="entityType"]'));
    const serviceInputs = Array.from(form.querySelectorAll('input[name="services"]'));
    const volumeInputs = Array.from(form.querySelectorAll('input[name="volume"]'));

    const summaryEntity = document.getElementById('summaryEntity');
    const summaryVolume = document.getElementById('summaryVolume');
    const summaryServices = document.getElementById('summaryServices');
    const briefWhatsappLink = document.getElementById('briefWhatsappLink');
    const briefMailtoLink = document.getElementById('briefMailtoLink');
    const submitBtn = document.getElementById('submitProposalBtn');
    const feedback = document.getElementById('formFeedback');

    // Inicializar EmailJS cuando esté disponible
    function ensureEmailJSInit() {
      if (window.emailjs && !window.__abvsEmailJsReady) {
        try {
          window.emailjs.init({ publicKey: CONFIG.emailjs.publicKey });
          window.__abvsEmailJsReady = true;
        } catch (_) {
          // Fallback para firmas legacy de init
          try {
            window.emailjs.init(CONFIG.emailjs.publicKey);
            window.__abvsEmailJsReady = true;
          } catch (__) {
            return false;
          }
        }
      }
      return Boolean(window.emailjs);
    }

    function collectData() {
      const entity = (form.querySelector('input[name="entityType"]:checked') || {}).value || 'Sociedad Comercial';
      const volume = (form.querySelector('input[name="volume"]:checked') || {}).value || 'Por definir';
      const services = serviceInputs.filter((cb) => cb.checked).map((cb) => cb.value);

      return {
        entity,
        volume,
        services,
        name: cleanText(document.getElementById('clientName')?.value),
        company: cleanText(document.getElementById('clientCompany')?.value),
        email: cleanText(document.getElementById('clientEmail')?.value),
        phone: cleanText(document.getElementById('clientPhone')?.value),
        rnc: cleanText(document.getElementById('clientRnc')?.value),
        preference: cleanText(document.getElementById('clientPreference')?.value) || 'Correo electrónico',
        notes: cleanText(document.getElementById('clientNotes')?.value)
      };
    }

    function buildPlainMessage(data) {
      const servicesList = data.services.length ? data.services.join('; ') : 'Evaluación general';
      const lines = [
        'Saludos ABVS Auditores y Consultores, S.R.L.,',
        'Solicito una evaluación de alcance y propuesta formal con los siguientes detalles:',
        '',
        `- Tipo de entidad: ${data.entity}`,
        `- Servicios de interés: ${servicesList}`,
        `- Volumen estimado: ${data.volume}`
      ];

      if (data.name) lines.push(`- Contacto: ${data.name}`);
      if (data.company) lines.push(`- Empresa / Razón social: ${data.company}`);
      if (data.rnc) lines.push(`- RNC / Cédula: ${data.rnc}`);
      if (data.email) lines.push(`- Correo: ${data.email}`);
      if (data.phone) lines.push(`- Teléfono: ${data.phone}`);
      if (data.preference) lines.push(`- Canal preferido: ${data.preference}`);
      if (data.notes) lines.push(`- Notas adicionales: ${data.notes}`);

      return lines.join('\n');
    }

    function buildWhatsAppUrl(data) {
      return `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(buildPlainMessage(data))}`;
    }

    function buildMailtoUrl(data) {
      const subject = `Solicitud de evaluación — ${data.company || 'Nueva consulta'} (ABVS)`;
      return `mailto:${CONFIG.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(buildPlainMessage(data))}`;
    }

    function syncChoiceCards() {
      form.querySelectorAll('.choice-card').forEach((card) => {
        const input = card.querySelector('input');
        if (input) {
          card.classList.toggle('selected', input.checked);
        }
      });
    }

    function updateSummary() {
      syncChoiceCards();
      const data = collectData();

      if (summaryEntity) summaryEntity.textContent = data.entity;
      if (summaryVolume) summaryVolume.textContent = data.volume;

      if (summaryServices) {
        summaryServices.innerHTML = '';
        if (!data.services.length) {
          const li = document.createElement('li');
          li.textContent = 'Seleccione al menos un área de servicio en el formulario.';
          summaryServices.appendChild(li);
        } else {
          data.services.forEach((srv) => {
            const li = document.createElement('li');
            li.textContent = srv;
            summaryServices.appendChild(li);
          });
        }
      }

      if (briefWhatsappLink) briefWhatsappLink.href = buildWhatsAppUrl(data);
      if (briefMailtoLink) briefMailtoLink.href = buildMailtoUrl(data);
    }

    // Enlaces "Solicitar evaluación de este servicio" en la sección de Áreas de Práctica
    document.querySelectorAll('.js-preselect-service').forEach((link) => {
      link.addEventListener('click', () => {
        const targetVal = link.dataset.serviceValue;
        if (!targetVal) return;

        serviceInputs.forEach((cb) => {
          if (cb.value === targetVal) {
            cb.checked = true;
          }
        });
        updateSummary();
      });
    });

    // Listeners para actualizar resumen en vivo
    form.addEventListener('change', updateSummary);
    ['clientName', 'clientCompany', 'clientEmail', 'clientPhone', 'clientRnc', 'clientNotes'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', updateSummary);
    });

    updateSummary();

    function showFeedback(type, messageHtml) {
      if (!feedback) return;
      feedback.className = `form-feedback visible ${type}`;
      feedback.innerHTML = messageHtml;
    }

    // Envío del formulario
    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      // Verificación antispam (honeypot)
      const hp = document.getElementById('hpWebsite');
      if (hp && hp.value.trim() !== '') {
        form.reset();
        updateSummary();
        return;
      }

      const data = collectData();
      const consent = document.getElementById('privacyConsent');

      // Validaciones claras
      if (!data.services.length) {
        showFeedback('err', 'Seleccione al menos un servicio de interés para preparar la evaluación.');
        return;
      }
      if (!data.name || !data.company || !data.email || !data.phone) {
        showFeedback('err', 'Complete los campos obligatorios: nombre, empresa, correo electrónico y teléfono.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        showFeedback('err', 'Ingrese una dirección de correo electrónico válida para poder responderle.');
        return;
      }
      if (!consent || !consent.checked) {
        showFeedback('err', 'Para enviar la solicitud debe confirmar que acepta nuestra Política de Privacidad (Ley 172-13).');
        return;
      }

      const originalBtnText = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Enviando solicitud...';
      }

      const waUrl = buildWhatsAppUrl(data);
      const mailUrl = buildMailtoUrl(data);

      // Parámetros compatibles con la plantilla existente de EmailJS + detalle extendido
      const templateParams = {
        service: `${data.services.join(', ')} | ${data.entity} | ${data.volume}`,
        name: `${data.name} (${data.company})`,
        phone: data.phone,
        email: data.email,
        company: data.company,
        rnc: data.rnc || 'No indicado',
        entity_type: data.entity,
        volume: data.volume,
        preference: data.preference,
        message: buildPlainMessage(data)
      };

      const canUseEmailJs = ensureEmailJSInit();

      if (canUseEmailJs) {
        try {
          await window.emailjs.send(
            CONFIG.emailjs.serviceId,
            CONFIG.emailjs.templateId,
            templateParams
          );

          showFeedback(
            'ok',
            `<strong>Solicitud recibida correctamente.</strong><br>
             Gracias, ${escapeHtml(data.name)}. Hemos registrado su consulta para <strong>${escapeHtml(data.company)}</strong> y le contactaremos en horario laboral (lunes a viernes, 8:30 a. m. a 5:30 p. m.) por el canal indicado (${escapeHtml(data.preference)}).
             <div class="form-feedback-actions">
               <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Enviar copia también por WhatsApp</a>
             </div>`
          );

          form.reset();
          updateSummary();
        } catch (err) {
          console.error('Error al remitir formulario mediante EmailJS:', err);
          showFeedback(
            'warn',
            `<strong>No pudimos completar el envío automático en este momento.</strong><br>
             Para evitar demoras, puede remitir de inmediato su resumen ya completado por correo electrónico o WhatsApp:
             <div class="form-feedback-actions">
               <a href="${mailUrl}" class="btn btn-primary btn-sm">Enviar por correo (${CONFIG.contactEmail})</a>
               <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Enviar por WhatsApp</a>
             </div>`
          );
        }
      } else {
        showFeedback(
          'warn',
          `<strong>El servicio de envío en línea no se encuentra disponible en este navegador.</strong><br>
           Puede enviarnos su resumen directamente con un clic por correo o WhatsApp:
           <div class="form-feedback-actions">
             <a href="${mailUrl}" class="btn btn-primary btn-sm">Enviar por correo (${CONFIG.contactEmail})</a>
             <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Enviar por WhatsApp</a>
           </div>`
        );
      }

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }
    });
  }

  /* --------------------------------------------------------------------------
     8. Gestión de aviso y preferencias de cookies (Ley 172-13)
     -------------------------------------------------------------------------- */
  function initCookiePreferences() {
    const banner = document.getElementById('cookieBanner');
    const modal = document.getElementById('cookieModal');
    const analyticsToggle = document.getElementById('cookieAnalyticsToggle');

    const acceptEssentialBtn = document.getElementById('cookieAcceptEssential');
    const openModalFromBannerBtn = document.getElementById('cookieOpenModal');
    const openModalTriggers = document.querySelectorAll('#openCookiePrefs');
    const closeModalBtn = document.getElementById('cookieModalClose');
    const saveEssentialBtn = document.getElementById('cookieSaveEssential');
    const savePrefsBtn = document.getElementById('cookieSavePrefs');

    function readPrefs() {
      try {
        const raw = localStorage.getItem(CONFIG.cookieStorageKey);
        return raw ? JSON.parse(raw) : null;
      } catch (_) {
        return null;
      }
    }

    function savePrefs(analyticsAllowed) {
      const prefs = {
        essential: true,
        analytics: Boolean(analyticsAllowed),
        updatedAt: new Date().toISOString()
      };
      try {
        localStorage.setItem(CONFIG.cookieStorageKey, JSON.stringify(prefs));
      } catch (_) {
        // Almacenamiento restringido por el navegador
      }
      window.ABVS_CONSENT = prefs;
      if (banner) banner.classList.remove('visible');
      closeModal();
    }

    function openModal() {
      if (!modal) return;
      const existing = readPrefs();
      if (analyticsToggle) {
        analyticsToggle.checked = Boolean(existing && existing.analytics);
      }
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
    }

    function closeModal() {
      if (!modal) return;
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
    }

    const saved = readPrefs();
    window.ABVS_CONSENT = saved || { essential: true, analytics: false };

    if (!saved && banner) {
      banner.classList.add('visible');
    }

    if (acceptEssentialBtn) {
      acceptEssentialBtn.addEventListener('click', () => savePrefs(false));
    }
    if (openModalFromBannerBtn) {
      openModalFromBannerBtn.addEventListener('click', openModal);
    }
    openModalTriggers.forEach((btn) => {
      btn.addEventListener('click', openModal);
    });
    if (closeModalBtn) {
      closeModalBtn.addEventListener('click', closeModal);
    }
    if (saveEssentialBtn) {
      saveEssentialBtn.addEventListener('click', () => savePrefs(false));
    }
    if (savePrefsBtn) {
      savePrefsBtn.addEventListener('click', () => {
        savePrefs(analyticsToggle ? analyticsToggle.checked : false);
      });
    }
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('open')) {
          closeModal();
        }
      });
    }
  }

  /* --------------------------------------------------------------------------
     Utilidades
     -------------------------------------------------------------------------- */
  function cleanText(val) {
    return typeof val === 'string' ? val.trim() : '';
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
})();
