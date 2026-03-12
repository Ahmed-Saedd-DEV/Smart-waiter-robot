document.addEventListener('DOMContentLoaded', () => {
  // 1. Update Footer Year
  document.getElementById('year').textContent = new Date().getFullYear();

  // 2. Navbar Scroll Effect & Active Highlight
  const navbar = document.getElementById('navbar');
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a:not(.btn)');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (window.scrollY >= (sectionTop - 150)) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  });

  // 3. Mobile Menu Toggle
  const navToggle = document.querySelector('.nav-toggle');
  const body = document.body;

  if (navToggle) {
    navToggle.addEventListener('click', () => {
      body.classList.toggle('nav-open');
      const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', !isExpanded);
    });
  }

  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
      body.classList.remove('nav-open');
      if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  // 4. Scroll Reveal Animations
  const observerOptions = { threshold: 0.1, rootMargin: "0px 0px -50px 0px" };
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('.animate-up').forEach(el => observer.observe(el));

  // 5. Lightbox functionality
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.querySelector('.lightbox-img');
  const closeBtn = document.querySelector('.close-lightbox');
  
  document.querySelectorAll('.gallery-item').forEach(item => {
    item.addEventListener('click', (e) => {
      lightboxImg.src = e.target.src;
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
      closeBtn.focus();
    });
  });

  const closeLightbox = () => {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    setTimeout(() => { lightboxImg.src = ''; }, 300);
  };

  closeBtn.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

  // 6. Reviews Carousel
  const slidesWrap = document.querySelector('.slides');
  const slides = document.querySelectorAll('.slide');
  let currentIndex = 0;
  let carouselInterval;

  const showSlide = (index) => {
    if (!slidesWrap) return;
    currentIndex = (index + slides.length) % slides.length;
    slidesWrap.style.transform = `translateX(-${currentIndex * 100}%)`;
  };

  const nextSlide = () => showSlide(currentIndex + 1);
  const prevSlide = () => showSlide(currentIndex - 1);

  document.querySelector('.next')?.addEventListener('click', () => { nextSlide(); resetInterval(); });
  document.querySelector('.prev')?.addEventListener('click', () => { prevSlide(); resetInterval(); });

  const startInterval = () => { carouselInterval = setInterval(nextSlide, 5000); };
  const resetInterval = () => { clearInterval(carouselInterval); startInterval(); };

  startInterval();

  // 7. ORDERING SYSTEM: use a single capturing handler to ensure only one handler runs
  // This prevents duplicate behavior when multiple JS files (api.js) are present.

  // Map dish title -> backend enum
  const dishMap = {
    "Atlantic Salmon": "card_1",
    "Black Truffle Tagliatelle": "card_2",
    "Heritage Lamb Rack": "card_3",
    "Valrhona Dark Tart": "card_4"
  };

  // Helper to create the table prompt in a card footer (keeps UI identical)
  const createTablePrompt = (cardFooter) => {
    cardFooter.innerHTML = `
      <div class="table-prompt">
        <label for="tableNum" style="font-size: 0.7rem; color: var(--text-muted)">TABLE #</label>
        <input type="number" class="table-input" min="1" max="99" placeholder="--" required>
        <button class="btn-confirm" type="button">OK</button>
      </div>
    `;
    const input = cardFooter.querySelector('.table-input');
    input.focus();
    return { input, confirmBtn: cardFooter.querySelector('.btn-confirm') };
  };

  // Centralized order processing: preserves current UI then sends background POST
  const finalizeOrder = (cardFooter, tableValue) => {
    // Show the same immediate success message
    cardFooter.innerHTML = `
      <div class="order-success">
        Ordered ✓ <span style="font-size: 0.7rem; opacity: 0.8">(Table ${tableValue})</span>
      </div>
    `;

    const card = cardFooter.closest('.card');
    card.style.borderColor = "var(--accent)";
    setTimeout(() => { card.style.borderColor = "var(--border-light)"; }, 2000);

    // Build payload: prefer mapping by dish title (robust if order changes)
    const titleEl = card.querySelector('h4');
    const dishName = titleEl ? titleEl.innerText.trim() : null;
    // Prefer sending the enum value (dish title) which Pydantic expects.
    // If we can't find the title, fall back to the card_x name.
    const orderKey = dishMap[dishName] || (() => {
      const cards = Array.from(document.querySelectorAll('.menu-grid .card'));
      const idx = cards.indexOf(card);
      return `card_${idx + 1}`;
    })();

    const orderValue = dishName || orderKey;

    const payload = { Order: orderValue, table_number: parseInt(tableValue, 10) };

    // Send POST in background; on failure show unobtrusive error
    fetch('http://127.0.0.1:8000/order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).then(res => {
      if (!res.ok) {
        cardFooter.innerHTML = `<div class="order-error">Server connection failed</div>`;
        card.style.borderColor = 'red';
        setTimeout(() => { card.style.borderColor = 'var(--border-light)'; }, 2000);
      }
      // on success, UI already shows success
    }).catch(() => {
      cardFooter.innerHTML = `<div class="order-error">Server connection failed</div>`;
      card.style.borderColor = 'red';
      setTimeout(() => { card.style.borderColor = 'var(--border-light)'; }, 2000);
    });
  };

  // Use capture-phase click listener to intercept order button clicks before other scripts
  document.addEventListener('click', (ev) => {
    const btn = ev.target.closest && ev.target.closest('.btn-order-trigger');
    if (!btn) return;

    // intercept and prevent other handlers (api.js) from also processing
    ev.preventDefault();
    ev.stopPropagation();

    const cardFooter = btn.closest('.order-management');
    if (!cardFooter) return;

    const { input, confirmBtn } = createTablePrompt(cardFooter);

    const process = () => {
      const tableValue = input.value.trim();
      if (tableValue === "") {
        input.style.borderColor = 'red';
        return;
      }
      finalizeOrder(cardFooter, tableValue);
    };

    confirmBtn.addEventListener('click', process, { once: true });
    input.addEventListener('keypress', (e) => { if (e.key === 'Enter') process(); });

  }, true); // capturing

  // 8. Contact Form: capture submit and handle before other scripts (prevents duplicate handlers)
  document.addEventListener('submit', (ev) => {
    const form = ev.target && ev.target.id === 'contactForm' ? ev.target : null;
    if (!form) return;

    // Prevent other submit listeners from running (api.js) and keep UI intact
    ev.preventDefault();
    ev.stopPropagation();

    const btn = form.querySelector('button');
    btn.textContent = 'Message Sent ✓';
    btn.style.backgroundColor = '#28a745';

    const name = (form.querySelector('#name') || {}).value || '';
    const email = (form.querySelector('#email') || {}).value || '';
    const message = (form.querySelector('#message') || {}).value || '';

    const payload = { client_name: name, client_email: email, client_message: message };

    fetch('http://127.0.0.1:8000/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).then(res => {
      if (!res.ok) {
        btn.textContent = 'Server connection failed';
        btn.style.backgroundColor = 'red';
        setTimeout(() => { btn.textContent = 'Send Message'; btn.style = ''; }, 3000);
      } else {
        setTimeout(() => { btn.textContent = 'Send Message'; btn.style = ''; form.reset(); }, 3000);
      }
    }).catch(() => {
      btn.textContent = 'Server connection failed';
      btn.style.backgroundColor = 'red';
      setTimeout(() => { btn.textContent = 'Send Message'; btn.style = ''; }, 3000);
    });

  }, true);

});