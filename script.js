(() => {
  'use strict';

  /* ---------------------------------------------------------
     Header / mobile menu
     --------------------------------------------------------- */
  const header = document.querySelector('[data-header]');
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const mobileMenu = document.getElementById('mobile-menu');

  const closeMenu = () => {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Открыть меню');
    mobileMenu.hidden = true;
    document.body.classList.remove('menu-open');
  };

  const openMenu = () => {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Закрыть меню');
    mobileMenu.hidden = false;
    document.body.classList.add('menu-open');
  };

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      isOpen ? closeMenu() : openMenu();
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });

    document.addEventListener('click', (event) => {
      if (mobileMenu.hidden) return;
      if (!header.contains(event.target)) closeMenu();
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 1080) closeMenu();
    });
  }

  if (header) {
    const updateHeader = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
  }

  /* ---------------------------------------------------------
     Scroll reveal
     --------------------------------------------------------- */
  const revealItems = Array.from(document.querySelectorAll('.reveal'));

  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-inview');
        revealObserver.unobserve(entry.target);
      });
    }, {
      threshold: 0.08,
      rootMargin: '0px 0px -5% 0px'
    });

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-inview'));
  }

  /* ---------------------------------------------------------
     Program filters
     --------------------------------------------------------- */
  const programsGrid = document.querySelector('[data-programs-grid]');
  const programCards = programsGrid
    ? Array.from(programsGrid.querySelectorAll('.program-card'))
    : [];
  const filterButtons = Array.from(document.querySelectorAll('[data-filter]'));
  const programsCount = document.querySelector('[data-programs-count]');
  const programsMore = document.querySelector('[data-programs-more]');
  const INITIAL_VISIBLE = 8;

  let activeFilter = 'all';
  let programsExpanded = false;

  const setMoreButton = (matchingCount, visibleCount) => {
    if (!programsMore) return;

    if (matchingCount <= INITIAL_VISIBLE) {
      programsMore.hidden = true;
      programsExpanded = false;
      return;
    }

    programsMore.hidden = false;
    programsMore.innerHTML = programsExpanded
      ? 'Свернуть список <svg class="icon"><use href="#i-arrow"/></svg>'
      : `Показать все ${matchingCount} программ <svg class="icon"><use href="#i-arrow"/></svg>`;

    if (visibleCount < matchingCount) {
      programsMore.setAttribute('aria-label', `Показать все ${matchingCount} программ`);
    } else {
      programsMore.setAttribute('aria-label', 'Свернуть список программ');
    }
  };

  const renderPrograms = () => {
    if (!programCards.length) return;

    const matching = programCards.filter((card) => {
      if (activeFilter === 'all') return true;
      return (card.dataset.tags || '').split(/\s+/).includes(activeFilter);
    });

    programCards.forEach((card) => {
      const index = matching.indexOf(card);
      if (index === -1) {
        card.hidden = true;
        return;
      }
      card.hidden = !programsExpanded && index >= INITIAL_VISIBLE;
    });

    const visibleCount = matching.filter((card, index) => programsExpanded || index < INITIAL_VISIBLE).length;

    if (programsCount) {
      programsCount.textContent = matching.length
        ? `Показано ${visibleCount} из ${matching.length}`
        : 'Ничего не найдено';
    }

    filterButtons.forEach((button) => {
      const isActive = button.dataset.filter === activeFilter;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    });

    setMoreButton(matching.length, visibleCount);
  };

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      activeFilter = button.dataset.filter || 'all';
      programsExpanded = false;
      renderPrograms();
    });
  });

  if (programsMore) {
    programsMore.addEventListener('click', () => {
      programsExpanded = !programsExpanded;
      renderPrograms();
    });
  }

  if (programCards.length) renderPrograms();

  /* ---------------------------------------------------------
     Choose program -> booking form
     --------------------------------------------------------- */
  const programSelect = document.querySelector('[data-program-select]');
  const bookingFormWrap = document.querySelector('.booking__form-wrap');
  const programButtons = Array.from(document.querySelectorAll('[data-program]'));

  programButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const programName = button.dataset.program || '';
      if (programSelect && programName) {
        const optionExists = Array.from(programSelect.options).some(
          (option) => option.value === programName
        );
        if (optionExists) programSelect.value = programName;
      }

      const booking = document.getElementById('booking');
      if (booking) {
        booking.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

      if (bookingFormWrap) {
        bookingFormWrap.classList.add('is-picked');
        window.setTimeout(() => bookingFormWrap.classList.remove('is-picked'), 1600);
      }

      window.setTimeout(() => {
        if (programSelect) programSelect.focus({ preventScroll: true });
      }, 550);
    });
  });

  /* ---------------------------------------------------------
     Booking form
     --------------------------------------------------------- */
  const bookingForm = document.querySelector('[data-booking-form]');
  const formStatus = document.querySelector('[data-form-status]');
  const summaryField = document.getElementById('summary');
  const FORM_ENDPOINT = ''; // Set a URL to enable real POST submissions.

  const dateField = document.getElementById('date');
  if (dateField) {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    const localDate = new Date(now.getTime() - offset).toISOString().slice(0, 10);
    dateField.min = localDate;
  }

  const setFieldError = (field, message) => {
    if (!field) return;
    const error = document.querySelector(`[data-error-for="${field.id}"]`);
    field.classList.toggle('is-invalid', Boolean(message));
    field.setAttribute('aria-invalid', String(Boolean(message)));
    if (error) error.textContent = message || '';
  };

  const validateForm = (form) => {
    const name = form.elements.name;
    const phone = form.elements.phone;
    let valid = true;

    setFieldError(name, '');
    setFieldError(phone, '');

    if (!name.value.trim() || name.value.trim().length < 2) {
      setFieldError(name, 'Укажите имя — так удобнее общаться.');
      valid = false;
    }

    const phoneDigits = phone.value.replace(/\D/g, '');
    if (phoneDigits.length < 10) {
      setFieldError(phone, 'Введите телефон, чтобы мы могли перезвонить.');
      valid = false;
    }

    if (!valid) {
      const firstInvalid = form.querySelector('.is-invalid');
      if (firstInvalid) firstInvalid.focus();
    }

    return valid;
  };

  const buildSummary = (form) => {
    const data = new FormData(form);
    const lines = [
      'Заявка с сайта «Футурамия»',
      `Имя: ${String(data.get('name') || '').trim()}`,
      `Телефон: ${String(data.get('phone') || '').trim()}`,
      `Возраст ребёнка: ${String(data.get('age') || 'не указан')}`,
      `Дата: ${String(data.get('date') || 'не выбрана')}`,
      `Программа: ${String(data.get('program') || 'помогите выбрать')}`,
      `Комментарий: ${String(data.get('comment') || '—').trim() || '—'}`
    ];
    return lines.join('\n');
  };

  const saveRequest = (summary) => {
    try {
      const key = 'futuramiya_requests';
      const current = JSON.parse(window.localStorage.getItem(key) || '[]');
      current.push({ summary, createdAt: new Date().toISOString() });
      window.localStorage.setItem(key, JSON.stringify(current.slice(-30)));
    } catch (error) {
      // Storage can be unavailable in private mode; the summary is still shown.
    }
  };

  const showFormStatus = (summary, copied) => {
    if (!formStatus) return;
    formStatus.hidden = false;

    const text = formStatus.querySelector('p');
    if (text) {
      text.textContent = copied
        ? 'Мы сохранили заявку в этом браузере и скопировали текст. Отправьте его в чат ВКонтакте или позвоните — подтвердим дату и стоимость.'
        : 'Мы сохранили заявку в этом браузере. Скопируйте текст ниже и отправьте его в чат ВКонтакте или позвоните — подтвердим дату и стоимость.';
    }

    if (summaryField) summaryField.value = summary;

    window.setTimeout(() => {
      formStatus.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 80);
  };

  if (bookingForm) {
    bookingForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      if (!validateForm(bookingForm)) return;

      const summary = buildSummary(bookingForm);
      saveRequest(summary);

      if (FORM_ENDPOINT) {
        const submitButton = bookingForm.querySelector('[type="submit"]');
        if (submitButton) submitButton.disabled = true;

        try {
          const response = await fetch(FORM_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(Object.fromEntries(new FormData(bookingForm)))
          });

          if (!response.ok) throw new Error('Request failed');
          showFormStatus(summary, false);
          const heading = formStatus && formStatus.querySelector('strong');
          const text = formStatus && formStatus.querySelector('p');
          if (heading) heading.textContent = 'Заявка отправлена!';
          if (text) text.textContent = 'Спасибо! Свяжемся в течение рабочего дня и поможем выбрать программу.';
        } catch (error) {
          showFormStatus(summary, false);
        } finally {
          if (submitButton) submitButton.disabled = false;
        }
        return;
      }

      let copied = false;
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(summary);
          copied = true;
        } catch (error) {
          copied = false;
        }
      }

      showFormStatus(summary, copied);
    });

    bookingForm.querySelectorAll('input, select, textarea').forEach((field) => {
      field.addEventListener('input', () => {
        if (field.classList.contains('is-invalid')) setFieldError(field, '');
      });
    });
  }

  if (summaryField) {
    summaryField.addEventListener('focus', () => summaryField.select());
    summaryField.addEventListener('click', () => summaryField.select());
  }
})();
