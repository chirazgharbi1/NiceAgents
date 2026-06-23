/* ══════════════════════════════════════════════════════
   NiceAgents – app.js
   Handles: nav, login modal, audit form, voice, scroll, animations
   ══════════════════════════════════════════════════════ */

'use strict';

/* ─── Helpers ──────────────────────────────────────── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

function sanitize(str) {
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

function showEl(el) { el.hidden = false; }
function hideEl(el) { el.hidden = true; }

/* ─── Scroll-to-top ────────────────────────────────── */
const scrollTopBtn = $('#scrollTop');
window.addEventListener('scroll', () => {
  scrollTopBtn.hidden = window.scrollY < 400;
}, { passive: true });
scrollTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ─── Navbar burger (mobile) ───────────────────────── */
const burgerBtn  = $('#burgerBtn');
const mobileMenu = $('#mobileMenu');

burgerBtn.addEventListener('click', () => {
  const open = !mobileMenu.hidden;
  mobileMenu.hidden = open;
  burgerBtn.setAttribute('aria-expanded', String(!open));
});

// Close mobile menu when a link is clicked
$$('.mobile-link').forEach(link => {
  link.addEventListener('click', () => {
    mobileMenu.hidden = true;
    burgerBtn.setAttribute('aria-expanded', 'false');
  });
});

// Sticky navbar shadow
window.addEventListener('scroll', () => {
  document.querySelector('.navbar').style.boxShadow =
    window.scrollY > 10 ? '0 2px 16px rgba(0,0,0,.08)' : 'none';
}, { passive: true });

/* ─── Login modal ──────────────────────────────────── */
const loginModal   = $('#loginModal');
const modalBackdrop = $('#modalBackdrop');
const loginClose   = $('#loginClose');

function openLoginModal() {
  showEl(loginModal);
  showEl(modalBackdrop);
  document.body.style.overflow = 'hidden';
  setTimeout(() => $('#loginEmail').focus(), 60);
}
function closeLoginModal() {
  hideEl(loginModal);
  hideEl(modalBackdrop);
  document.body.style.overflow = '';
  clearLoginErrors();
}

$('#loginBtn').addEventListener('click', openLoginModal);
$('#loginBtnMobile')?.addEventListener('click', () => {
  mobileMenu.hidden = true;
  openLoginModal();
});
loginClose.addEventListener('click', closeLoginModal);
modalBackdrop.addEventListener('click', closeLoginModal);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (!loginModal.hidden) closeLoginModal();
    if (!$('#videoModal').hidden) closeVideoModal();
  }
});

/* Login form validation */
function clearLoginErrors() {
  $('#loginEmailError').textContent = '';
  $('#loginPasswordError').textContent = '';
  $('#loginEmail').classList.remove('error');
  $('#loginPassword').classList.remove('error');
}

$('#loginForm').addEventListener('submit', e => {
  e.preventDefault();
  clearLoginErrors();
  let valid = true;
  const email    = $('#loginEmail');
  const password = $('#loginPassword');

  if (!email.value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
    $('#loginEmailError').textContent = 'Veuillez saisir un email valide.';
    email.classList.add('error');
    valid = false;
  }
  if (!password.value || password.value.length < 8) {
    $('#loginPasswordError').textContent = 'Mot de passe requis (8 caractères minimum).';
    password.classList.add('error');
    valid = false;
  }
  if (!valid) return;

  /* Demo: simulate login success */
  const btn = e.target.querySelector('[type=submit]');
  btn.textContent = 'Connexion…';
  btn.disabled = true;
  setTimeout(() => {
    closeLoginModal();
    btn.textContent = 'Se connecter';
    btn.disabled = false;
    showToast('Bienvenue dans votre espace NiceAgents !');
  }, 1200);
});

/* Toggle password visibility */
const togglePwd = $('#togglePwd');
const pwdInput  = $('#loginPassword');
togglePwd.addEventListener('click', () => {
  const visible = pwdInput.type === 'text';
  pwdInput.type = visible ? 'password' : 'text';
  togglePwd.setAttribute('aria-label', visible ? 'Afficher le mot de passe' : 'Masquer le mot de passe');
});

/* ─── Audit form ───────────────────────────────────── */
const auditForm    = $('#auditForm');
const formSuccess  = $('#formSuccess');
const charCount    = $('#charCount');
const auditMessage = $('#auditMessage');

auditMessage.addEventListener('input', () => {
  const len = auditMessage.value.length;
  charCount.textContent = `${len} / 500`;
  charCount.style.color = len > 450 ? '#c62828' : '';
});

/* Inline validation on blur */
function validateField(input, errorEl, rules) {
  const val = input.value.trim();
  for (const [test, msg] of rules) {
    if (!test(val)) {
      errorEl.textContent = msg;
      input.classList.add('error');
      return false;
    }
  }
  errorEl.textContent = '';
  input.classList.remove('error');
  return true;
}

const auditName  = $('#auditName');
const auditEmail = $('#auditEmail');
const auditConsent = $('#auditConsent');

auditName.addEventListener('blur', () =>
  validateField(auditName, $('#auditNameError'), [
    [v => v.length >= 2, 'Veuillez saisir votre nom (2 caractères minimum).']
  ])
);
auditEmail.addEventListener('blur', () =>
  validateField(auditEmail, $('#auditEmailError'), [
    [v => !!v, 'L\'email est requis.'],
    [v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Format d\'email invalide.']
  ])
);

auditForm.addEventListener('submit', e => {
  e.preventDefault();
  let valid = true;

  valid = validateField(auditName, $('#auditNameError'), [
    [v => v.length >= 2, 'Veuillez saisir votre nom.']
  ]) && valid;

  valid = validateField(auditEmail, $('#auditEmailError'), [
    [v => !!v, 'L\'email est requis.'],
    [v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Format d\'email invalide.']
  ]) && valid;

  if (!auditConsent.checked) {
    $('#auditConsentError').textContent = 'Veuillez accepter la politique de confidentialité.';
    valid = false;
  } else {
    $('#auditConsentError').textContent = '';
  }

  if (!valid) return;

  const btn = $('#auditSubmit');
  btn.textContent = 'Envoi en cours…';
  btn.disabled = true;

  /* Simulate async submission */
  setTimeout(() => {
    auditForm.reset();
    charCount.textContent = '0 / 500';
    showEl(formSuccess);
    btn.textContent = 'Demander mon audit gratuit';
    btn.disabled = false;
    formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 1400);
});

/* ─── Video modal ──────────────────────────────────── */
const videoPlayBtn = $('#videoPlayBtn');
const videoModal   = $('#videoModal');
const videoClose   = $('#videoClose');

function openVideoModal() {
  showEl(videoModal);
  document.body.style.overflow = 'hidden';
  videoClose.focus();
}
function closeVideoModal() {
  hideEl(videoModal);
  document.body.style.overflow = '';
}
videoPlayBtn.addEventListener('click', openVideoModal);
videoPlayBtn.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') openVideoModal(); });
videoClose.addEventListener('click', closeVideoModal);
videoModal.addEventListener('click', e => { if (e.target === videoModal) closeVideoModal(); });

/* ─── Voice command ────────────────────────────────── */
const voiceBtn   = $('#voiceBtn');
const voiceToast = $('#voiceToast');
const voiceText  = $('#voiceToastText');

const VOICE_COMMANDS = {
  'audit':       () => scrollToId('audit'),
  'démo':        () => scrollToId('demo'),
  'demo':        () => scrollToId('demo'),
  'services':    () => scrollToId('services'),
  'connexion':   () => openLoginModal(),
  'haut':        () => window.scrollTo({ top: 0, behavior: 'smooth' }),
  'fondatrice':  () => scrollToId('fondatrice'),
};

function scrollToId(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

let recognizing = false;
let recognition = null;

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.lang = 'fr-FR';
  recognition.interimResults = false;
  recognition.maxAlternatives = 3;

  recognition.onstart = () => {
    recognizing = true;
    voiceBtn.classList.add('active');
    voiceText.textContent = 'En écoute…';
    showEl(voiceToast);
  };
  recognition.onend = () => {
    recognizing = false;
    voiceBtn.classList.remove('active');
    setTimeout(() => hideEl(voiceToast), 1800);
  };
  recognition.onresult = e => {
    const transcript = e.results[0][0].transcript.toLowerCase().trim();
    voiceText.textContent = `"${sanitize(transcript)}"`;
    for (const [key, action] of Object.entries(VOICE_COMMANDS)) {
      if (transcript.includes(key)) { action(); break; }
    }
  };
  recognition.onerror = e => {
    recognizing = false;
    voiceBtn.classList.remove('active');
    voiceText.textContent = e.error === 'not-allowed'
      ? 'Microphone non autorisé.'
      : 'Commande non reconnue.';
    setTimeout(() => hideEl(voiceToast), 2400);
  };

  voiceBtn.addEventListener('click', () => {
    if (recognizing) { recognition.stop(); return; }
    recognition.start();
  });
} else {
  /* Browser doesn't support speech — show tooltip */
  voiceBtn.addEventListener('click', () => {
    showToast('Commande vocale non supportée par ce navigateur.');
  });
}

/* ─── Generic toast ────────────────────────────────── */
function showToast(msg) {
  voiceToast.hidden = false;
  voiceToast.querySelector('.voice-mic-anim').style.display = 'none';
  voiceText.textContent = sanitize(msg);
  setTimeout(() => {
    voiceToast.hidden = true;
    voiceToast.querySelector('.voice-mic-anim').style.display = '';
  }, 2800);
}

/* ─── Intersection Observer – fade-in ─────────────── */
const observer = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) {
      en.target.classList.add('visible');
      observer.unobserve(en.target);
    }
  });
}, { threshold: 0.12 });

$$('.step-card, .service-card, .audit-card, .fondatrice-card').forEach(el => {
  el.classList.add('fade-in');
  observer.observe(el);
});

/* ─── Smooth anchor offset (fixed navbar) ──────────── */
$$('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href').slice(1);
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const offset = 80;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});
