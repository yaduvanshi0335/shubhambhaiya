// ==================== BACKEND CONFIGURATION ====================
// After deploying backend to Render, update this URL to your Render service URL
// Format: https://YOUR-SERVICE-NAME.onrender.com
const BACKEND_URL = 'https://myeduvidya-backend.onrender.com';

// ==================== PRELOADER ====================
window.addEventListener('load', () => {
  const preloader = document.getElementById('preloader');
  setTimeout(() => {
    preloader.classList.add('hidden');
  }, 1500);
});

// ==================== NAVBAR ====================
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
const navLinkItems = document.querySelectorAll('.nav-link');

// Scroll effect
window.addEventListener('scroll', () => {
  if (window.scrollY > 100) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

// Mobile menu toggle
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  navLinks.classList.toggle('active');
});

// Close mobile menu on link click
navLinkItems.forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('active');
    navLinks.classList.remove('active');
  });
});

// Active link on scroll
const sections = document.querySelectorAll('section[id]');

window.addEventListener('scroll', () => {
  const scrollY = window.pageYOffset;

  sections.forEach(section => {
    const sectionHeight = section.offsetHeight;
    const sectionTop = section.offsetTop - 100;
    const sectionId = section.getAttribute('id');

    if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
      document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${sectionId}`) {
          link.classList.add('active');
        }
      });
    }
  });
});

// ==================== SMOOTH SCROLL ====================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));

    if (target) {
      const offsetTop = target.offsetTop - 80;
      window.scrollTo({
        top: offsetTop,
        behavior: 'smooth'
      });
    }
  });
});

// ==================== CHATBOT WIDGET ====================
const chatbotToggle = document.getElementById('chatbotToggle');
const chatbotWindow = document.getElementById('chatbotWindow');
const chatbotClose = document.getElementById('chatbotClose');
const chatbotForm = document.getElementById('chatbotForm');
const chatbotInput = document.getElementById('chatbotInput');
const chatbotBody = document.getElementById('chatbotBody');

function openChat() {
  if (!chatbotWindow) return;
  chatbotWindow.style.display = 'flex';
  chatbotWindow.setAttribute('aria-hidden', 'false');
  setTimeout(() => chatbotInput.focus(), 50);
}

function closeChat() {
  if (!chatbotWindow) return;
  chatbotWindow.style.display = 'none';
  chatbotWindow.setAttribute('aria-hidden', 'true');
}

if (chatbotToggle) {
  chatbotToggle.addEventListener('click', () => {
    if (chatbotWindow && chatbotWindow.style.display === 'flex') closeChat(); else openChat();
  });
}

if (chatbotClose) chatbotClose.addEventListener('click', closeChat);

function appendMessage(text, sender = 'bot') {
  if (!chatbotBody) return;
  const el = document.createElement('div');
  el.className = sender === 'bot' ? 'bot-message' : 'user-message';
  el.textContent = text;
  chatbotBody.appendChild(el);
  chatbotBody.scrollTop = chatbotBody.scrollHeight;
}

function botReply(userText) {
  const msg = (userText || '').toLowerCase();

  if (/(office|address|visit|where|kaha|office)/i.test(msg)) {
    return 'Our office is at E-2/244 Arera Colony, Bhopal, Madhya Pradesh 462016.';
  }

  if (/(time|timing|timings|hours|kab|samay|open)/i.test(msg)) {
    return 'Office hours: Mon–Fri 10:00–18:00, Sat 10:00–14:00. Counselors generally available Mon–Fri 10:00–18:00.';
  }

  if (/(counselor|counsellor|counselors|availability|kab bat|bat kr)/i.test(msg)) {
    return 'Our counselors are available Mon–Fri 10:00–18:00. For more detailed help, call/WhatsApp: +91 97131 74229.';
  }

  if (/(number|phone|call|whatsapp|9713|9713174229)/i.test(msg)) {
    return 'You can reach our counselor at +91 97131 74229 (9713174229).';
  }

  if (/(hello|hi|namaste|hey)/i.test(msg)) {
    return 'Hello! How can I assist you today? ';
  }

  return 'For more details call/WhatsApp: +91 97131 74229.';
}

if (chatbotForm) {
  chatbotForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = chatbotInput.value.trim();
    if (!text) return;
    appendMessage(text, 'user');
    chatbotInput.value = '';
    setTimeout(() => {
      const reply = botReply(text);
      appendMessage(reply, 'bot');
    }, 600);
  });
}

// Close chat on Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeChat();
});

// Close chat when clicking outside the chat window
document.addEventListener('click', (e) => {
  if (!chatbotWindow || !chatbotToggle) return;
  if (chatbotWindow.style.display !== 'flex') return;
  if (!chatbotWindow.contains(e.target) && !chatbotToggle.contains(e.target)) closeChat();
});

// ==================== AOS (Animate On Scroll) ====================
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('aos-animate');
    }
  });
}, observerOptions);

document.querySelectorAll('[data-aos]').forEach(element => {
  observer.observe(element);
});

// ==================== CONTACT FORM ====================
const contactForm = document.getElementById('contactForm');

contactForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const submitBtn = contactForm.querySelector('button[type="submit"]');
  const originalBtnHTML = submitBtn.innerHTML;

  // Show loading state
  submitBtn.disabled = true;
  submitBtn.innerHTML = `<span>Sending...</span><i class="fas fa-spinner fa-spin"></i>`;

  // Collect form data
  const formData = new FormData(contactForm);
  const data = Object.fromEntries(formData);

  try {
    const response = await fetch(`${BACKEND_URL}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    const result = await response.json();

    if (result.success) {
      showNotification('Thank you! Your message has been received. We will contact you soon.', 'success');
      contactForm.reset();
    } else {
      const errorMsg = result.errors
        ? result.errors.join(', ')
        : (result.message || 'Something went wrong. Please try again.');
      showNotification(errorMsg, 'error');
    }
  } catch (err) {
    // Network error or server not running — fallback to Supabase directly
    console.warn('Backend unreachable, saving directly to Supabase...', err);
    await saveToSupabaseDirect(data);
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalBtnHTML;
  }
});

// ==================== SUPABASE DIRECT FALLBACK ====================
// Used when the Node.js server is not running (e.g., static hosting)
async function saveToSupabaseDirect(data) {
  const SUPABASE_URL = 'https://juyknqnmndurkrxsvvdq.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_M7oAwxJeGXjmzwkOfC_VUQ_ebxoe1fr';

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/contact_submissions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({
        name: data.name,
        email: data.email,
        phone: data.phone,
        service: data.service,
        message: data.message
      })
    });

    if (res.ok) {
      showNotification('Thank you! Your message has been received. We will contact you soon.', 'success');
      document.getElementById('contactForm').reset();
    } else {
      const errBody = await res.json().catch(() => ({}));
      console.error('Supabase direct error:', errBody);
      showNotification('Something went wrong. Please call us directly at +91 73899 62193.', 'error');
    }
  } catch (err2) {
    console.error('Supabase direct failed:', err2);
    showNotification('Unable to send message. Please call us at +91 73899 62193.', 'error');
  }
}


// ==================== NOTIFICATION SYSTEM ====================
function showNotification(message, type = 'success') {
  // Create notification element
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.innerHTML = `
    <div class="notification-content">
      <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
      <span>${message}</span>
    </div>
  `;

  // Add styles dynamically
  if (!document.getElementById('notification-styles')) {
    const style = document.createElement('style');
    style.id = 'notification-styles';
    style.innerHTML = `
      .notification {
        position: fixed;
        top: 100px;
        right: 2rem;
        padding: 1.25rem 1.75rem;
        background: white;
        border-radius: 12px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.16);
        z-index: 9999;
        animation: slideIn 0.3s ease;
        max-width: 400px;
      }
      
      .notification-content {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        font-weight: 600;
      }
      
      .notification-success {
        border-left: 4px solid #10b981;
        color: #065f46;
      }
      
      .notification-success i {
        color: #10b981;
        font-size: 1.5rem;
      }
      
      .notification-error {
        border-left: 4px solid #ef4444;
        color: #991b1b;
      }
      
      .notification-error i {
        color: #ef4444;
        font-size: 1.5rem;
      }
      
      @keyframes slideIn {
        from {
          transform: translateX(400px);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }
      
      @keyframes slideOut {
        from {
          transform: translateX(0);
          opacity: 1;
        }
        to {
          transform: translateX(400px);
          opacity: 0;
        }
      }
      
      @media (max-width: 768px) {
        .notification {
          right: 1rem;
          left: 1rem;
          max-width: calc(100% - 2rem);
        }
      }
    `;
    document.head.appendChild(style);
  }

  // Add to body
  document.body.appendChild(notification);

  // Remove after 4 seconds
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => {
      notification.remove();
    }, 300);
  }, 4000);
}

// ==================== PARALLAX EFFECT ====================
window.addEventListener('scroll', () => {
  const scrolled = window.pageYOffset;
  const parallaxElements = document.querySelectorAll('.gradient-orb');

  parallaxElements.forEach((element, index) => {
    const speed = (index + 1) * 0.3;
    element.style.transform = `translateY(${scrolled * speed}px)`;
  });
});

// ==================== NUMBER COUNTER ANIMATION ====================
const counters = document.querySelectorAll('.stat-number');
const counterSection = document.querySelector('.hero-stats');

let counterAnimated = false;

const animateCounters = () => {
  counters.forEach(counter => {
    const target = counter.innerText;
    const value = parseInt(target.replace(/\D/g, ''));
    const suffix = target.replace(/[0-9]/g, '');
    const duration = 2000;
    const increment = value / (duration / 16);
    let current = 0;

    const updateCounter = () => {
      current += increment;
      if (current < value) {
        counter.innerText = Math.floor(current) + suffix;
        requestAnimationFrame(updateCounter);
      } else {
        counter.innerText = target;
      }
    };

    updateCounter();
  });
};

// Trigger counter animation when section is in view
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !counterAnimated) {
      animateCounters();
      counterAnimated = true;
    }
  });
}, { threshold: 0.5 });

if (counterSection) {
  counterObserver.observe(counterSection);
}

// ==================== TYPING EFFECT ====================
const heroTitle = document.querySelector('.hero-title');
if (heroTitle) {
  const text = heroTitle.innerHTML;
  heroTitle.innerHTML = '';
  heroTitle.style.opacity = '1';

  let charIndex = 0;
  let isTag = false;
  let tagBuffer = '';

  const typeWriter = () => {
    if (charIndex < text.length) {
      const char = text[charIndex];

      if (char === '<') {
        isTag = true;
        tagBuffer = char;
      } else if (char === '>') {
        isTag = false;
        tagBuffer += char;
        heroTitle.innerHTML += tagBuffer;
        tagBuffer = '';
      } else if (isTag) {
        tagBuffer += char;
      } else {
        heroTitle.innerHTML += char;
      }

      charIndex++;
      setTimeout(typeWriter, isTag ? 0 : 50);
    }
  };

  setTimeout(typeWriter, 500);
}

// ==================== FLOATING ELEMENTS ====================
const floatingElements = document.querySelectorAll('.floating-element');

floatingElements.forEach((element, index) => {
  let posX = 0;
  let posY = 0;
  let directionX = 1;
  let directionY = 1;

  setInterval(() => {
    posX += directionX * 0.5;
    posY += directionY * 0.3;

    if (Math.abs(posX) > 20) directionX *= -1;
    if (Math.abs(posY) > 20) directionY *= -1;

    element.style.transform = `translate(${posX}px, ${posY}px) rotate(${posX * 2}deg)`;
  }, 50);
});

// ==================== SERVICE CARDS HOVER ====================
const serviceCards = document.querySelectorAll('.service-card');

serviceCards.forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = (y - centerY) / 20;
    const rotateY = (centerX - x) / 20;

    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-10px)`;
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
  });
});

// ==================== CURSOR EFFECT (OPTIONAL) ====================
const cursor = document.createElement('div');
cursor.className = 'custom-cursor';
cursor.innerHTML = '<div class="cursor-dot"></div>';

const cursorStyles = document.createElement('style');
cursorStyles.innerHTML = `
  .custom-cursor {
    position: fixed;
    width: 40px;
    height: 40px;
    border: 2px solid var(--secondary);
    border-radius: 50%;
    pointer-events: none;
    z-index: 9999;
    transition: transform 0.15s ease, opacity 0.3s ease;
    display: none;
  }
  
  .cursor-dot {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 8px;
    height: 8px;
    background: var(--primary);
    border-radius: 50%;
  }
  
  .custom-cursor.hover {
    transform: scale(1.5);
    border-color: var(--primary);
  }
  
  @media (min-width: 1024px) {
    .custom-cursor {
      display: block;
    }
  }
`;

document.head.appendChild(cursorStyles);
document.body.appendChild(cursor);

document.addEventListener('mousemove', (e) => {
  cursor.style.left = e.clientX + 'px';
  cursor.style.top = e.clientY + 'px';
});

// Cursor hover effect on interactive elements
const interactiveElements = document.querySelectorAll('a, button, .service-card, .product-card');

interactiveElements.forEach(element => {
  element.addEventListener('mouseenter', () => {
    cursor.classList.add('hover');
  });

  element.addEventListener('mouseleave', () => {
    cursor.classList.remove('hover');
  });
});

// ==================== LAZY LOADING IMAGES ====================
const images = document.querySelectorAll('img[src]');

const imageObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const img = entry.target;
      img.style.opacity = '0';
      img.style.transition = 'opacity 0.5s ease';

      img.onload = () => {
        img.style.opacity = '1';
      };

      imageObserver.unobserve(img);
    }
  });
}, { rootMargin: '50px' });

images.forEach(img => imageObserver.observe(img));

// ==================== SCROLL REVEAL ANIMATION ====================
const revealElements = document.querySelectorAll('.service-card, .product-card, .counselor-card, .feature-item');

revealElements.forEach((element, index) => {
  element.style.opacity = '0';
  element.style.transform = 'translateY(30px)';
  element.style.transition = `opacity 0.6s ease ${index * 0.1}s, transform 0.6s ease ${index * 0.1}s`;
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

revealElements.forEach(element => revealObserver.observe(element));

// ==================== FORM VALIDATION ====================
const formInputs = document.querySelectorAll('.form-group input, .form-group select, .form-group textarea');

formInputs.forEach(input => {
  input.addEventListener('blur', () => {
    if (input.value.trim() === '' && input.hasAttribute('required')) {
      input.style.borderColor = '#ef4444';
    } else {
      input.style.borderColor = '#e0e0e0';
    }
  });

  input.addEventListener('focus', () => {
    input.style.borderColor = 'var(--secondary)';
  });
});

// ==================== PAGE LOAD PERFORMANCE ====================
console.log('%c🎓 Welcome to My Eduविद्या', 'color: #541720; font-size: 24px; font-weight: bold;');
console.log('%cNavigating Your Career Journey', 'color: #D4AC0D; font-size: 16px;');
console.log('%c23 Years of Excellence | 24,000+ Students Guided', 'color: #6c757d; font-size: 14px;');

// Track page load time
window.addEventListener('load', () => {
  const loadTime = performance.now();
  console.log(`%cPage loaded in ${Math.round(loadTime)}ms`, 'color: #10b981; font-weight: bold;');
});

// ==================== MOBILE MENU CLOSE ON OUTSIDE CLICK ====================
document.addEventListener('click', (e) => {
  if (!navLinks.contains(e.target) && !hamburger.contains(e.target) && navLinks.classList.contains('active')) {
    hamburger.classList.remove('active');
    navLinks.classList.remove('active');
  }
});

// ==================== PREVENT CONTEXT MENU (OPTIONAL) ====================
// Uncomment if you want to disable right-click
// document.addEventListener('contextmenu', (e) => e.preventDefault());

// ==================== CONSOLE EASTER EGG ====================
setTimeout(() => {
  console.log('%c💡 Looking for career guidance?', 'color: #D4AC0D; font-size: 14px;');
  console.log('%cCall us at +91 73899 62193 or visit www.myeduvidya.in', 'color: #541720; font-size: 12px;');
}, 3000);
