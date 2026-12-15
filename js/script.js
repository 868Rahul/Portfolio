// ============================================================================
// Rahul Kumar Singh — portfolio
// Static site (works on GitHub Pages). Content lives in assets/data/*.json,
// except experience, which is defined below.
// ============================================================================

// --- helpers ---------------------------------------------------------------

function escapeHtml(text) {
  if (text == null) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// Only allow http(s)/mailto/relative URLs into href attributes.
function safeUrl(url) {
  if (!url) return '';
  return /^(https?:|mailto:|assets\/|\/|#)/i.test(url) ? escapeHtml(url) : '';
}

// fetch() cannot read local JSON when the page is opened via file://
function showLocalServerWarning(container) {
  if (!container || location.protocol !== 'file:') return false;
  container.innerHTML = `
    <div class="empty-note">
      Data can't be loaded when the page is opened straight from disk. Serve the folder instead:
      <code>npm run serve</code> or <code>python -m http.server 8080</code>.
    </div>`;
  return true;
}

function showLoadError(container, what) {
  if (!container || showLocalServerWarning(container)) return;
  container.innerHTML = `<p class="empty-note">Couldn't load ${what}. Please refresh the page.</p>`;
}

async function fetchJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${path}`);
  const data = await response.json();
  if (!Array.isArray(data)) throw new Error(`${path} is not an array`);
  return data;
}

function openModal(modal) {
  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeModal(modal) {
  modal.classList.add('hidden');
  document.body.style.overflow = '';
}

// --- experience (hard-coded) ------------------------------------------------

const experiences = [
  {
    title: 'Machine Learning Intern',
    company: 'RVNS Solutions Private Limited',
    period: 'Feb 2026 to May 2026',
    description: [
      'Integrated a YOLOv8s model fine tuned from pretrained weights into an AI powered oral health screening application to detect and localize five oral conditions: cancer, calculus, caries, gingivitis, and ulcers.',
      'Developed backend integrations using React.js, Node.js, Express.js and Flask to connect AI inference with application functionality.',
      'Implemented authentication, confidence score tracking and prediction history management.',
      'Supported cloud deployment across Vercel, Render and Hugging Face Spaces for accessible AI inference and user testing.'
    ]
  },
  {
    title: 'Machine Learning Intern',
    company: 'CodeAlpha',
    period: 'Jan 2026 to Feb 2026',
    description: [
      'Developed predictive machine learning models for Credit Risk Prediction, Customer Churn Prediction and Breast Cancer Classification.',
      'Applied data preprocessing and feature engineering to prepare datasets and improve model performance.',
      'Trained and evaluated Logistic Regression, Random Forest and Support Vector Machine models.',
      'Evaluated performance using Accuracy, F1-score and ROC-AUC.'
    ]
  }
];

function loadExperience() {
  const container = document.getElementById('experience-container');
  if (!container) return;

  container.innerHTML = experiences.map(exp => `
    <article class="row row--two">
      <div class="row__meta">${escapeHtml(exp.period)}</div>
      <div>
        <h3 class="row__title">${escapeHtml(exp.title)}</h3>
        <p class="row__org">${escapeHtml(exp.company)}</p>
        <ul class="bullets">
          ${exp.description.map(point => `<li>${escapeHtml(point)}</li>`).join('')}
        </ul>
      </div>
    </article>
  `).join('');
}

// --- projects --------------------------------------------------------------

const FEATURED_COUNT = 5; // rest sit behind "Show all"

// "Read more" only appears when the text is really cut off by the 3 line clamp
function updateClampToggles() {
  document.querySelectorAll('.proj__toggle').forEach(toggle => {
    const desc = document.getElementById(toggle.getAttribute('aria-controls'));
    if (!desc || desc.offsetParent === null) return; // not laid out (hidden project)
    if (toggle.getAttribute('aria-expanded') === 'true') { toggle.hidden = false; return; }
    toggle.hidden = desc.scrollHeight <= desc.clientHeight + 1;
  });
}

function projectRow(project, index) {
  const title = project.title || '';
  const description = project.description || '';
  const tags = Array.isArray(project.tags) ? project.tags : [];
  const github = safeUrl(project.github);
  const demo = safeUrl(project.demo);
  const num = String(index + 1).padStart(2, '0');

  return `
    <article class="proj" ${index >= FEATURED_COUNT ? 'data-extra hidden' : ''}>
      <div>
        <div class="proj__num">${num}</div>
        <h3 class="proj__title">${escapeHtml(title)}</h3>
        <p class="proj__desc is-clamped" id="project-description-${index}">${escapeHtml(description)}</p>
        <button type="button" class="link proj__toggle" aria-expanded="false" aria-controls="project-description-${index}" hidden>Read more</button>
        ${project.result ? `<p class="row__text"><strong>Result:</strong> ${escapeHtml(project.result)}</p>` : ''}
        <div class="tags">${tags.map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>
        <div class="proj__links">
          ${demo ? `<a href="${demo}" target="_blank" rel="noopener noreferrer">Live demo ↗</a>` : ''}
          ${github ? `<a href="${github}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>` : ''}
        </div>
      </div>
      ${project.image ? `
        <div class="proj__thumb">
          <img src="${safeUrl(project.image)}" alt="${escapeHtml(project.imageAlt || title + ' preview')}" loading="lazy"
               onerror="this.closest('.proj__thumb').style.display='none'">
        </div>` : ''}
    </article>`;
}

async function loadProjects() {
  const container = document.getElementById('projects-container');
  const more = document.getElementById('projects-more');
  if (!container) return;

  try {
    const projects = await fetchJson('assets/data/projects.json');
    container.innerHTML = projects.map(projectRow).join('');

    container.querySelectorAll('.proj__toggle').forEach(toggle => {
      const desc = document.getElementById(toggle.getAttribute('aria-controls'));
      toggle.addEventListener('click', () => {
        const expanded = toggle.getAttribute('aria-expanded') === 'true';
        desc.classList.toggle('is-clamped', expanded);
        toggle.setAttribute('aria-expanded', String(!expanded));
        toggle.textContent = expanded ? 'Read more' : 'Show less';
      });
    });

    updateClampToggles();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(updateClampToggles);
    let clampTimer;
    window.addEventListener('resize', () => { clearTimeout(clampTimer); clampTimer = setTimeout(updateClampToggles, 150); });

    const extras = container.querySelectorAll('[data-extra]');
    if (more && extras.length) {
      more.innerHTML = `<button type="button" class="btn btn--ghost" aria-expanded="false">Show all ${projects.length} projects</button>`;
      const btn = more.querySelector('button');
      btn.addEventListener('click', () => {
        const open = btn.getAttribute('aria-expanded') === 'true';
        extras.forEach(el => { el.hidden = open; });
        btn.setAttribute('aria-expanded', String(!open));
        btn.textContent = open ? `Show all ${projects.length} projects` : 'Show fewer';
        updateClampToggles();
      });
    }
  } catch (error) {
    console.error('Error loading projects:', error);
    showLoadError(container, 'projects');
  }
}

// --- education -------------------------------------------------------------

async function loadEducation() {
  const container = document.getElementById('education-container');
  if (!container) return;

  try {
    const education = await fetchJson('assets/data/education.json');
    container.innerHTML = education.map(edu => `
      <article class="row">
        <div class="row__meta">${escapeHtml(edu.year)}</div>
        <div>
          <h4 class="row__title">${escapeHtml(edu.course)}</h4>
          <p class="row__org">${escapeHtml(edu.institution)}</p>
          ${edu.university ? `<p class="row__text">${escapeHtml(edu.university)}</p>` : ''}
        </div>
        <div class="row__aside">
          ${edu.score ? `<span>${escapeHtml(edu.score)}</span>` : ''}
          <span class="${(edu.status || '').toLowerCase() === 'current' ? 'pill-status' : ''}">${escapeHtml(edu.status)}</span>
        </div>
      </article>`).join('');
  } catch (error) {
    console.error('Error loading education:', error);
    showLoadError(container, 'education');
  }
}

// --- certifications --------------------------------------------------------

async function loadCertifications() {
  const container = document.getElementById('certifications-container');
  if (!container) return;

  try {
    const certs = await fetchJson('assets/data/certifications.json');
    container.innerHTML = certs.map(cert => {
      const verify = safeUrl(cert.verifyLink);
      const image = safeUrl(cert.image);
      return `
      <article class="row">
        <div class="row__meta">${escapeHtml(cert.date)}</div>
        <div>
          <h4 class="row__title">${escapeHtml(cert.title)}</h4>
          <p class="row__org">${escapeHtml(cert.issuer)}</p>
          ${cert.credentialId ? `<p class="row__id">ID: ${escapeHtml(cert.credentialId)}</p>` : ''}
        </div>
        <div class="row__aside">
          ${image ? `<button type="button" class="link cert-view" data-image="${image}" data-title="${escapeHtml(cert.title)}">View certificate</button>` : ''}
          ${verify && verify !== '#' ? `<a class="link" href="${verify}" target="_blank" rel="noopener noreferrer">Verify ↗</a>` : ''}
        </div>
      </article>`;
    }).join('');

    const modal = document.getElementById('certificate-modal');
    const modalImage = document.getElementById('certificate-modal-image');
    container.querySelectorAll('.cert-view').forEach(btn => {
      btn.addEventListener('click', () => {
        modalImage.src = btn.dataset.image;
        modalImage.alt = btn.dataset.title;
        openModal(modal);
      });
    });
  } catch (error) {
    console.error('Error loading certifications:', error);
    showLoadError(container, 'certifications');
  }
}

// --- achievements ----------------------------------------------------------

async function loadAchievements() {
  const container = document.getElementById('achievements-container');
  if (!container) return;

  try {
    const achievements = await fetchJson('assets/data/achievements.json');
    container.innerHTML = achievements.map(a => {
      const images = (Array.isArray(a.images) ? a.images : []).filter(Boolean);
      const tags = Array.isArray(a.tags) ? a.tags : [];
      return `
      <article class="row">
        <div class="row__meta">${escapeHtml(a.date)}${a.location ? `<br>${escapeHtml(a.location)}` : ''}</div>
        <div>
          <h4 class="row__title">${escapeHtml(a.title)}</h4>
          <p class="row__org">${escapeHtml(a.issuer)}</p>
          <p class="row__text">${escapeHtml(a.short)}</p>
          <div class="tags">${tags.map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>
        </div>
        <div class="row__aside">
          ${images.length ? `<button type="button" class="link ach-view" data-id="${escapeHtml(a.id)}">Photos</button>` : ''}
        </div>
      </article>`;
    }).join('');

    const modal = document.getElementById('achievement-modal');
    const content = document.getElementById('achievement-modal-content');
    container.querySelectorAll('.ach-view').forEach(btn => {
      btn.addEventListener('click', () => {
        const a = achievements.find(x => x.id === btn.dataset.id) || {};
        const images = (Array.isArray(a.images) ? a.images : []).filter(Boolean);
        content.innerHTML = `
          <h3>${escapeHtml(a.title)}</h3>
          <p>${escapeHtml(a.issuer)} · ${escapeHtml(a.date)} · ${escapeHtml(a.location || '')}</p>
          <p>${escapeHtml(a.short)}</p>
          <div class="gallery">
            ${images.map(img => `<img src="${safeUrl(img)}" alt="${escapeHtml(a.title)}" loading="lazy" onerror="this.style.display='none'">`).join('')}
          </div>`;
        openModal(modal);
      });
    });
  } catch (error) {
    console.error('Error loading achievements:', error);
    showLoadError(container, 'achievements');
  }
}

// --- navigation (top bar) --------------------------------------------------

function initNavigation() {
  const nav = document.getElementById('site-nav');
  const toggle = document.getElementById('nav-toggle');
  const links = document.querySelectorAll('.nav a[data-section]');

  const setOpen = open => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };

  toggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
  window.addEventListener('resize', () => { if (window.innerWidth > 960) setOpen(false); });

  // Highlight the link of the section currently in view
  const targets = [...links]
    .map(link => document.getElementById(link.dataset.section))
    .filter(Boolean);

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      links.forEach(link => {
        link.setAttribute('aria-current', String(link.dataset.section === entry.target.id));
      });
    });
  }, { rootMargin: '-20% 0px -65% 0px', threshold: 0 });

  targets.forEach(section => observer.observe(section));
}

// --- modals ----------------------------------------------------------------

function initModals() {
  ['certificate-modal', 'achievement-modal'].forEach(id => {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.querySelector('.modal__close').addEventListener('click', () => closeModal(modal));
    modal.addEventListener('click', e => { if (e.target === modal) closeModal(modal); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeModal(modal);
    });
  });
}

// --- motion ----------------------------------------------------------------

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Turn "A · B · C" in the stack rows into chips
function initChips() {
  document.querySelectorAll('.stack dd').forEach(dd => {
    const items = dd.textContent.split('·').map(s => s.trim()).filter(Boolean);
    dd.innerHTML = items.map((item, i) => `<span class="chip" style="--i:${i}">${escapeHtml(item)}</span>`).join('');
  });
}

// Fade-up on scroll. The class is removed once the transition is done so it
// never fights with hover transforms.
function initReveal() {
  if (reducedMotion || !('IntersectionObserver' in window)) return;

  const selector = [
    '.section__head', '.numbers', '.proj', '.rows', '.stack', '.sub__title',
    '.about__text > *', '.bring', '.resume', '.mail', '.contact-list'
  ].join(',');

  const items = [...document.querySelectorAll(selector)].filter(el => !el.closest('.hero'));
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      observer.unobserve(el);
      el.classList.add('in');
      setTimeout(() => {
        el.classList.remove('reveal', 'in');
        el.style.removeProperty('--rd');
      }, 1200);
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

  items.forEach((el, i) => {
    // light stagger between siblings of the same list
    const siblings = el.parentElement ? [...el.parentElement.children].filter(c => c.matches(selector)) : [];
    const idx = Math.max(0, siblings.indexOf(el));
    el.style.setProperty('--rd', `${Math.min(idx, 4) * 0.07}s`);
    el.classList.add('reveal');
    observer.observe(el);
  });
}

// Count the hero numbers up once, when they first scroll into view
function initCounters() {
  const els = document.querySelectorAll('[data-count]');
  if (!els.length) return;

  const format = (el, value) => {
    const decimals = Number(el.dataset.decimals || 0);
    const suffix = el.dataset.suffix || '';
    el.innerHTML = value.toFixed(decimals) + (suffix ? `<em>${escapeHtml(suffix)}</em>` : '');
  };

  if (reducedMotion || !('IntersectionObserver' in window)) {
    els.forEach(el => format(el, Number(el.dataset.count)));
    return;
  }

  const run = el => {
    const target = Number(el.dataset.count);
    const duration = 1300;
    const start = performance.now();
    const tick = () => {
      const t = Math.min(1, (performance.now() - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      format(el, target * eased);
      if (t < 1) setTimeout(tick, 30);
      else format(el, target);
    };
    tick();
    setTimeout(() => format(el, target), duration + 400); // always end on the real value
  };

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      setTimeout(() => run(entry.target), 700); // after the hero entrance
    });
  }, { threshold: 0.25 });

  els.forEach(el => { format(el, 0); observer.observe(el); });
}

// A soft orange glow follows the pointer across cards
function initSpotlight() {
  if (reducedMotion || !window.matchMedia('(hover: hover)').matches) return;
  document.addEventListener('pointermove', e => {
    const card = e.target.closest && e.target.closest('.proj, .rows > .row, .contact-list > div, .bring, .stack__row');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });
}

// The portrait leans very slightly towards the pointer
function initTilt() {
  const frame = document.querySelector('.portrait__frame');
  const hero = document.querySelector('.hero');
  if (!frame || !hero || reducedMotion || !window.matchMedia('(hover: hover)').matches) return;
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    frame.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 5}deg)`;
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { frame.style.transform = ''; });
}

// Thin orange bar at the top showing how far down the page you are
function initProgress() {
  const bar = document.getElementById('progress');
  if (!bar || reducedMotion) return;
  let ticking = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
}

document.addEventListener('DOMContentLoaded', async () => {
  initNavigation();
  initModals();
  initChips();
  initProgress();
  initCounters();
  initSpotlight();
  initTilt();

  loadExperience();
  await Promise.all([loadProjects(), loadEducation(), loadCertifications(), loadAchievements()]);
  initReveal(); // after dynamic content exists
});
