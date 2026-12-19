/**
 * Schdent - Comprehensive Scholarship Management Website JavaScript (script.js)
 * Clean vanilla JS handling category navigation, live search, filters,
 * interactive modals, form validation, and responsive mobile navigation.
 */

// Global Application State
const SchdentApp = {
  currentCategory: 'all',
  searchQuery: '',
  appliedScholarship: null
};

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide icons if available
  if (typeof lucide !== 'undefined' && lucide.createIcons) {
    lucide.createIcons();
  }

  initMobileNav();
  initScholarshipSearch();
  initModals();
  initNewsletterForm();
  initCategoryCardLinks();
});

/* ==========================================================================
   1. MOBILE NAVIGATION & DRAWER
   ========================================================================== */
function initMobileNav() {
  const toggleBtn = document.getElementById('mobileMenuToggle');
  const drawer = document.getElementById('mobileNavDrawer');

  if (toggleBtn && drawer) {
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isActive = drawer.classList.contains('active');
      if (isActive) {
        drawer.classList.remove('active');
        toggleBtn.setAttribute('aria-expanded', 'false');
      } else {
        drawer.classList.add('active');
        toggleBtn.setAttribute('aria-expanded', 'true');
      }
    });

    // Close when clicking outside drawer
    document.addEventListener('click', (e) => {
      if (drawer.classList.contains('active') && !drawer.contains(e.target) && e.target !== toggleBtn) {
        drawer.classList.remove('active');
      }
    });

    // Close on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('active')) {
        drawer.classList.remove('active');
      }
    });
  }
}

/* ==========================================================================
   2. CATEGORY CARD LINKS & NAVIGATION
   ========================================================================== */
function initCategoryCardLinks() {
  // Ensure all category cards point to the corresponding pages
  const categoryRoutes = {
    'private': 'private.html',
    'international': 'international.html',
    'organisational': 'organisational.html',
    'aid': 'aid.html',
    'research': 'research.html',
    'official-bond': 'official-bond.html'
  };

  document.querySelectorAll('[data-category-route]').forEach(el => {
    el.addEventListener('click', (e) => {
      const routeKey = el.getAttribute('data-category-route');
      if (routeKey && categoryRoutes[routeKey]) {
        window.location.href = categoryRoutes[routeKey];
      }
    });
  });
}

/**
 * Programmatic category navigation helper
 */
function navigateToCategory(categoryKey) {
  const map = {
    'private': 'private.html',
    'international': 'international.html',
    'organisational': 'organisational.html',
    'aid': 'aid.html',
    'research': 'research.html',
    'official-bond': 'official-bond.html'
  };
  if (map[categoryKey]) {
    window.location.href = map[categoryKey];
  } else {
    window.location.href = 'index.html#categories';
  }
}

/* ==========================================================================
   3. SCHOLARSHIP SEARCH & FILTER ENGINE
   ========================================================================== */
function initScholarshipSearch() {
  const searchInput = document.getElementById('scholarshipSearchInput');
  const filterPills = document.querySelectorAll('.filter-pill-btn');

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      SchdentApp.searchQuery = e.target.value.toLowerCase().trim();
      executeFilter();
    });
  }

  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      filterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      SchdentApp.currentCategory = pill.getAttribute('data-filter') || 'all';
      executeFilter();
    });
  });
}

function executeFilter() {
  const cards = document.querySelectorAll('.scholarship-card-item');
  const emptyState = document.getElementById('noResultsFoundState');
  let matchCount = 0;

  cards.forEach(card => {
    const cardText = card.innerText.toLowerCase();
    const cardTag = (card.getAttribute('data-tag') || '').toLowerCase();

    const matchesSearch = !SchdentApp.searchQuery || cardText.includes(SchdentApp.searchQuery);
    const matchesTag = SchdentApp.currentCategory === 'all' || cardTag === SchdentApp.currentCategory.toLowerCase();

    if (matchesSearch && matchesTag) {
      card.style.display = 'flex';
      matchCount++;
    } else {
      card.style.display = 'none';
    }
  });

  if (emptyState) {
    if (matchCount === 0) {
      emptyState.classList.remove('hidden');
      emptyState.style.display = 'block';
    } else {
      emptyState.classList.add('hidden');
      emptyState.style.display = 'none';
    }
  }

  // Update counter pill if exists
  const countBadge = document.getElementById('activeResultsCount');
  if (countBadge) {
    countBadge.innerText = matchCount;
  }
}

/* ==========================================================================
   4. APPLY NOW FUNCTIONALITY & APPLICATION MODAL
   ========================================================================== */
/**
 * Handles clicks on "Apply Now" buttons across all pages
 * @param {string} schemeName - Name of the scholarship
 * @param {string} [portalUrl] - Official application URL if verified
 * @param {string} [provider] - Sponsor or Trust name
 */
function handleApplyNow(schemeName, portalUrl, provider) {
  SchdentApp.appliedScholarship = schemeName || 'Scholarship Scheme';

  // Check if genuine verified link exists
  if (portalUrl && portalUrl !== '#' && portalUrl.startsWith('http')) {
    // Open verified official portal in a new tab
    const confirmRedirect = confirm(
      `You are being directed to the official portal for "${schemeName}":\n\n${portalUrl}\n\nClick OK to continue.`
    );
    if (confirmRedirect) {
      window.open(portalUrl, '_blank', 'noopener,noreferrer');
      return;
    }
  }

  // If no external URL or sample data, open interactive application modal
  openApplicationModal(schemeName, provider);
}

function openApplicationModal(schemeName, provider) {
  const modal = document.getElementById('applicationModal');
  const titleEl = document.getElementById('appModalSchemeTitle');
  const providerEl = document.getElementById('appModalProvider');

  if (titleEl) {
    titleEl.innerText = schemeName || 'Scholarship Application';
  }
  if (providerEl) {
    providerEl.innerText = provider ? `Offered by: ${provider}` : 'Verified Scholarship Partner';
  }

  if (modal) {
    modal.classList.add('active');
  } else {
    // Fallback toast message
    showToast(`Application link for "${schemeName}" will be available soon!`);
  }
}

function closeApplicationModal() {
  const modal = document.getElementById('applicationModal');
  if (modal) {
    modal.classList.remove('active');
  }
}

function submitScholarshipApplication(e) {
  if (e) e.preventDefault();

  const nameInput = document.getElementById('applicantName');
  const emailInput = document.getElementById('applicantEmail');
  const phoneInput = document.getElementById('applicantPhone');

  if (!nameInput || !nameInput.value.trim()) {
    alert('Please enter your full name.');
    return false;
  }
  if (!emailInput || !emailInput.value.trim() || !emailInput.value.includes('@')) {
    alert('Please enter a valid email address.');
    return false;
  }

  // Close modal and show success toast
  closeApplicationModal();
  showToast(`Application submitted successfully for ${SchdentApp.appliedScholarship || 'the scholarship'}! Check your email for status.`);

  // Reset form
  const form = document.getElementById('scholarshipAppForm');
  if (form) form.reset();

  return false;
}

/* ==========================================================================
   5. AUTH & GUIDE MODALS
   ========================================================================== */
function initModals() {
  // Close modals on clicking overlay background
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        overlay.classList.remove('active');
      }
    });
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-overlay.active').forEach(modal => {
        modal.classList.remove('active');
      });
    }
  });
}

function openAuthModal(type) {
  if (window.SchdentAuth && window.SchdentAuth.signInWithGoogle) {
    window.SchdentAuth.signInWithGoogle().catch(() => {});
  } else {
    const modal = document.getElementById('authModal');
    if (modal) modal.classList.add('active');
  }
}

function closeAuthModal() {
  const modal = document.getElementById('authModal');
  if (modal) modal.classList.remove('active');
}

function handleAuthSubmit(e) {
  if (e) e.preventDefault();
  closeAuthModal();
  if (window.SchdentAuth && window.SchdentAuth.signInWithGoogle) {
    window.SchdentAuth.signInWithGoogle().catch(() => {});
  }
  return false;
}

/* ==========================================================================
   5B. CONTACT FORM SUBMISSION & ADMIN EMAIL DISPATCH
   ========================================================================== */
async function handleContactSubmit(e) {
  if (e) e.preventDefault();

  const nameInput = document.getElementById('contactName');
  const emailInput = document.getElementById('contactEmail');
  const phoneInput = document.getElementById('contactPhone');
  const categoryInput = document.getElementById('contactCategory');
  const messageInput = document.getElementById('contactMessage');
  const submitBtn = document.getElementById('contactSubmitBtn');
  const statusMsg = document.getElementById('contactStatusMessage');

  const name = nameInput ? nameInput.value.trim() : '';
  let email = emailInput ? emailInput.value.trim() : '';
  const phone = phoneInput ? phoneInput.value.trim() : '';
  const category = categoryInput ? categoryInput.value.trim() : 'General Inquiry';
  const message = messageInput ? messageInput.value.trim() : '';

  if (!name) {
    alert('Please enter your full name.');
    if (nameInput) nameInput.focus();
    return;
  }
  if (!message) {
    alert('Please write your message or question.');
    if (messageInput) messageInput.focus();
    return;
  }

  // Check Firebase authentication state
  let currentUser = window.SchdentAuth ? window.SchdentAuth.currentUser : null;

  if (!currentUser) {
    // User is currently in Guest Mode - prompt Google OAuth
    showToast('Please sign in with Google to verify and dispatch your message.');
    try {
      if (window.SchdentAuth && window.SchdentAuth.signInWithGoogle) {
        currentUser = await window.SchdentAuth.signInWithGoogle();
      } else {
        alert('Authentication service is initializing. Please try again.');
        return;
      }
    } catch (err) {
      console.warn('Sign-in cancelled or failed:', err);
      return;
    }
  }

  // Retrieve verified email from Google user
  if (currentUser) {
    email = currentUser.email || email;
    if (emailInput) {
      emailInput.value = email;
    }
  }

  if (!email || !email.includes('@')) {
    alert('A valid email address is required.');
    return;
  }

  // Button loading state
  const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = `
      <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      <span>Sending to Admin Desk...</span>
    `;
  }

  if (statusMsg) {
    statusMsg.classList.remove('hidden');
    statusMsg.className = 'text-center text-xs font-semibold py-2 text-slate-500';
    statusMsg.innerText = 'Connecting to mail server...';
  }

  try {
    const payload = {
      name: name,
      email: email,
      phone: phone || 'Not provided',
      category: category,
      message: message,
      authMode: currentUser ? `Google Verified (${currentUser.displayName || currentUser.email})` : 'Guest'
    };

    // Determine target API URL
    const apiUrl = window.location.origin.includes('localhost:5000') 
      ? '/api/send-contact' 
      : (window.location.protocol.startsWith('http') ? '/api/send-contact' : 'http://localhost:5000/api/send-contact');

    let response;
    try {
      response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (fetchErr) {
      // Fallback try localhost:5000
      response = await fetch('http://localhost:5000/api/send-contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    }

    const data = await response.json();

    if (data.success) {
      if (statusMsg) {
        statusMsg.className = 'text-center text-xs font-bold py-2 text-emerald-600 bg-emerald-50 rounded-xl p-3 mt-2';
        statusMsg.innerHTML = `✓ Inquiry successfully delivered to Admin (arpitha2664@gmail.com)! We will contact you at ${email}.`;
      }
      showToast(`Inquiry sent to Admin! Check ${email} for updates.`);
      
      // Reset message field
      if (messageInput) messageInput.value = '';
      if (phoneInput) phoneInput.value = '';
    } else {
      throw new Error(data.error || 'Failed to dispatch email.');
    }
  } catch (err) {
    console.error('Contact Submission Error:', err);
    if (statusMsg) {
      statusMsg.className = 'text-center text-xs font-bold py-2 text-rose-600 bg-rose-50 rounded-xl p-3 mt-2';
      statusMsg.innerHTML = `⚠️ Error sending email: ${err.message || 'Server unreachable'}. Make sure the Python mail server is running on port 5000.`;
    }
    showToast('Failed to send inquiry. Please check the backend server.');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnHtml;
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }
    }
  }
}

window.handleContactSubmit = handleContactSubmit;
window.showToast = showToast;

/* ==========================================================================
   6. NEWSLETTER VALIDATION & TOAST NOTIFICATION
   ========================================================================== */
function initNewsletterForm() {
  const form = document.getElementById('newsletterForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailInput = document.getElementById('newsletterEmail');
      if (emailInput && emailInput.value.trim()) {
        const successMsg = document.getElementById('newsletterSuccess');
        if (successMsg) {
          successMsg.classList.remove('hidden');
          successMsg.style.display = 'block';
        }
        showToast('Subscribed! We will alert you when new scholarships open.');
        emailInput.value = '';
      }
    });
  }
}

/**
 * Temporary floating toast notification
 */
function showToast(message) {
  let toast = document.getElementById('schdentGlobalToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'schdentGlobalToast';
    toast.className = 'schdent-toast';
    document.body.appendChild(toast);
  }

  toast.innerHTML = `
    <span style="color:#10b981;">✓</span>
    <span>${message}</span>
  `;
  toast.classList.add('active');

  setTimeout(() => {
    toast.classList.remove('active');
  }, 4500);
}
