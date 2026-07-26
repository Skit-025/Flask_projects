/* ==========================================================================
   index.js — All interactivity for the Notes Vault landing page
   ========================================================================== */

/* --------------------------------------------------------------------------
   1. AMBIENT CANVAS MIST & FIREFLY PARTICLES
   Deferred entirely to idle time — zero cost on the critical rendering path.
   -------------------------------------------------------------------------- */
const initParticles = () => {
  const canvas = document.getElementById('mistCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width, height;

  function resizeCanvas() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas, { passive: true });

  const particleCount = 60;
  const particles = [];

  for (let i = 0; i < particleCount; i++) {
    const isFirefly = Math.random() > 0.6;
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: isFirefly ? (1.5 + Math.random() * 2.5) : (50 + Math.random() * 120),
      vx: (Math.random() - 0.5) * (isFirefly ? 0.4 : 0.15),
      vy: (Math.random() - 0.5) * (isFirefly ? 0.4 : 0.12),
      alpha: isFirefly ? (0.3 + Math.random() * 0.5) : (0.02 + Math.random() * 0.05),
      isFirefly: isFirefly,
      pulseSpeed: 0.01 + Math.random() * 0.02
    });
  }

  let mouseX = width / 2;
  let mouseY = height / 2;
  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  }, { passive: true });

  function renderScene() {
    ctx.clearRect(0, 0, width, height);

    const beamGrad = ctx.createLinearGradient(width * 0.3, 0, width * 0.7, height);
    beamGrad.addColorStop(0, 'rgba(78, 145, 105, 0.04)');
    beamGrad.addColorStop(0.5, 'rgba(201, 167, 104, 0.02)');
    beamGrad.addColorStop(1, 'rgba(6, 9, 7, 0)');
    ctx.fillStyle = beamGrad;
    ctx.fillRect(0, 0, width, height);

    particles.forEach(p => {
      p.x += p.vx + (mouseX - width / 2) * 0.00005;
      p.y += p.vy + (mouseY - height / 2) * 0.00005;

      if (p.x < -p.radius) p.x = width + p.radius;
      if (p.x > width + p.radius) p.x = -p.radius;
      if (p.y < -p.radius) p.y = height + p.radius;
      if (p.y > height + p.radius) p.y = -p.radius;

      if (p.isFirefly) {
        p.alpha += Math.sin(Date.now() * p.pulseSpeed) * 0.005;
        const a = Math.max(0.08, Math.min(0.9, p.alpha));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 3.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(237, 209, 152, ${a * 0.18})`;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(237, 209, 152, ${a})`;
        ctx.fill();
      } else {
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius);
        g.addColorStop(0, `rgba(62, 120, 85, ${p.alpha})`);
        g.addColorStop(1, 'rgba(20, 50, 34, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    requestAnimationFrame(renderScene);
  }
  renderScene();
};

/* --------------------------------------------------------------------------
   2. SCROLL & HEADER EFFECTS
   -------------------------------------------------------------------------- */
const header = document.getElementById('header');
if (header) {
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });
}

/* --------------------------------------------------------------------------
   3. INTERSECTION OBSERVER — deferred to idle time to unblock initial paint
   -------------------------------------------------------------------------- */
const setupObservers = () => {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.fade-scroll').forEach(el => observer.observe(el));
};

/* --------------------------------------------------------------------------
   4. MOBILE NAV TOGGLE
   -------------------------------------------------------------------------- */
const mobileToggle = document.getElementById('mobileToggle');
const navLinks = document.getElementById('navLinks');
if (mobileToggle && navLinks) {
  mobileToggle.addEventListener('click', () => {
    navLinks.classList.toggle('mobile-open');
  });
}

/* --------------------------------------------------------------------------
   5. 3D EMBLEM TILT
   Key fix: getBoundingClientRect() is deferred into a requestAnimationFrame
   so it runs AFTER the browser has completed layout and paint for the first
   frame. This eliminates the forced synchronous layout on script execution.
   -------------------------------------------------------------------------- */
const emblem = document.getElementById('treeEmblem');
if (emblem) {
  let tiltRAF = null;
  let targetRotX = 0, targetRotY = 0;
  let currentRotX = 0, currentRotY = 0;
  // Safe defaults — no forced layout on init
  let centerX = window.innerWidth / 2;
  let centerY = window.innerHeight / 2;

  // Read layout ONLY after the browser has painted the first frame
  requestAnimationFrame(() => {
    const rect = emblem.getBoundingClientRect();
    centerX = rect.left + rect.width / 2;
    centerY = rect.top + rect.height / 2;
  });

  function updateEmblemCenter() {
    // Batched: read inside rAF so no forced synchronous layout
    requestAnimationFrame(() => {
      const rect = emblem.getBoundingClientRect();
      centerX = rect.left + rect.width / 2;
      centerY = rect.top + rect.height / 2;
    });
  }

  window.addEventListener('resize', updateEmblemCenter, { passive: true });
  window.addEventListener('scroll', updateEmblemCenter, { passive: true });

  window.addEventListener('mousemove', (e) => {
    targetRotY = ((e.clientX - centerX) / (window.innerWidth / 2)) * 10;
    targetRotX = -((e.clientY - centerY) / (window.innerHeight / 2)) * 10;
    if (!tiltRAF) scheduleTilt();
  }, { passive: true });

  function scheduleTilt() {
    tiltRAF = requestAnimationFrame(() => {
      currentRotX += (targetRotX - currentRotX) * 0.1;
      currentRotY += (targetRotY - currentRotY) * 0.1;
      emblem.style.transform = `rotateY(${currentRotY.toFixed(3)}deg) rotateX(${currentRotX.toFixed(3)}deg)`;
      if (Math.abs(targetRotX - currentRotX) > 0.01 || Math.abs(targetRotY - currentRotY) > 0.01) {
        tiltRAF = requestAnimationFrame(scheduleTilt);
      } else {
        tiltRAF = null;
      }
    });
  }
}

/* --------------------------------------------------------------------------
   Defer ALL non-critical initialization (particles + observers) to idle time
   -------------------------------------------------------------------------- */
if ('requestIdleCallback' in window) {
  requestIdleCallback(initParticles);
  requestIdleCallback(setupObservers);
} else {
  setTimeout(initParticles, 200);
  setTimeout(setupObservers, 1);
}

/* --------------------------------------------------------------------------
   6. INTERACTIVE VAULT DEMO SIMULATOR
   -------------------------------------------------------------------------- */
function simulateVaultLock() {
  const title = document.getElementById('demoTitle').value || 'Untitled Note';
  const content = document.getElementById('demoContent').value || '';
  const output = document.getElementById('demoJsonOutput');

  const hash = Array.from({length: 24}, () => Math.floor(Math.random()*16).toString(16)).join('');

  output.textContent = JSON.stringify({
    status: "success",
    endpoint: "/notes",
    method: "POST",
    jwt_claims: {
      sub: "user_id_" + Math.floor(1000 + Math.random()*9000),
      role: "authenticated_user",
      exp: Math.floor(Date.now() / 1000) + 3600
    },
    payload: {
      id: Math.floor(100 + Math.random()*900),
      title: title,
      content_preview: content.substring(0, 30) + '...',
      content_encrypted_at_rest: hash + "==",
      isolation_status: "VERIFIED_ISOLATED"
    }
  }, null, 2);
}

/* --------------------------------------------------------------------------
   7. AUTHENTICATION MODAL & FLASK API INTEGRATION
   -------------------------------------------------------------------------- */
function openAuthModal(mode = 'login') {
  document.getElementById('authModal').classList.add('active');
  switchAuthTab(mode);
}

function closeAuthModal() {
  document.getElementById('authModal').classList.remove('active');
  clearFeedback();
}

function switchAuthTab(tab) {
  clearFeedback();
  const loginForm    = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const otpForm      = document.getElementById('otpForm');
  const tabLoginBtn  = document.getElementById('tabLoginBtn');
  const tabRegBtn    = document.getElementById('tabRegisterBtn');
  const tabOtpBtn    = document.getElementById('tabOtpBtn');

  tabLoginBtn.classList.remove('active');
  tabRegBtn.classList.remove('active');
  tabOtpBtn.classList.remove('active');

  loginForm.style.display    = 'none';
  registerForm.style.display = 'none';
  otpForm.style.display      = 'none';

  if (tab === 'login') {
    loginForm.style.display = 'block';
    tabLoginBtn.classList.add('active');
  } else if (tab === 'register') {
    registerForm.style.display = 'block';
    tabRegBtn.classList.add('active');
  } else if (tab === 'otp') {
    otpForm.style.display = 'block';
    tabOtpBtn.style.display = 'inline-block';
    tabOtpBtn.classList.add('active');
  }
}

function showFeedback(msg, isSuccess = false) {
  const fb = document.getElementById('authFeedback');
  fb.textContent = msg;
  fb.className = 'auth-feedback ' + (isSuccess ? 'success' : 'error');
}

function clearFeedback() {
  const fb = document.getElementById('authFeedback');
  fb.textContent = '';
  fb.className = 'auth-feedback';
}

async function handleLogin(e) {
  e.preventDefault();
  const email    = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;

  try {
    showFeedback('Authenticating credentials...', true);
    const res  = await fetch('/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();

    if (res.ok) {
      showFeedback('Login successful! Redirecting...', true);
      if (data.access_token) localStorage.setItem('access_token', data.access_token);
      setTimeout(() => { window.location.href = '/dashboard'; }, 1000);
    } else {
      showFeedback(data.error || 'Login failed. Please check credentials.');
      if (data.error && data.error.includes('verify your email')) {
        document.getElementById('otpEmail').value = email;
        setTimeout(() => switchAuthTab('otp'), 1200);
      }
    }
  } catch (err) {
    showFeedback('Server error connecting to authentication endpoint.');
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const email    = document.getElementById('regEmail').value;
  const password = document.getElementById('regPassword').value;

  try {
    showFeedback('Creating account & sending OTP...', true);
    const res  = await fetch('/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();

    if (res.ok) {
      showFeedback(data.message || 'OTP sent! Please check your email.', true);
      document.getElementById('otpEmail').value = email;
      setTimeout(() => switchAuthTab('otp'), 1500);
    } else {
      showFeedback(data.error || 'Registration failed.');
    }
  } catch (err) {
    showFeedback('Server error connecting to registration endpoint.');
  }
}

async function handleVerifyOtp(e) {
  e.preventDefault();
  const email = document.getElementById('otpEmail').value;
  const otp   = document.getElementById('otpCode').value;

  try {
    showFeedback('Verifying passcode...', true);
    const res  = await fetch('/verify-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp })
    });
    const data = await res.json();

    if (res.ok) {
      showFeedback('Email verified! You can now sign in.', true);
      setTimeout(() => switchAuthTab('login'), 1500);
    } else {
      showFeedback(data.error || 'OTP verification failed.');
    }
  } catch (err) {
    showFeedback('Server error connecting to verification endpoint.');
  }
}
