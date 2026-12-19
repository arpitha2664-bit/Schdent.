/**
 * Schdent - Firebase Authentication & Guest Mode Controller
 * Handles Google OAuth Sign-In, Guest Session, and UI State Synchronization
 */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

// Firebase configuration provided by admin
const firebaseConfig = {
  apiKey: "AIzaSyAl00luHlqwsq2xuMFaLPPFvIEK3d-RnlQ",
  authDomain: "community-program-53408.firebaseapp.com",
  projectId: "community-program-53408",
  storageBucket: "community-program-53408.firebasestorage.app",
  messagingSenderId: "409986196718",
  appId: "1:409986196718:web:2b924f76a6401b81b6bfff"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Global Auth State
window.SchdentAuth = {
  currentUser: null,
  isGuest: true,

  /**
   * Triggers Firebase Google Popup Sign-in
   * @returns {Promise<User>}
   */
  async signInWithGoogle() {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      window.SchdentAuth.currentUser = result.user;
      window.SchdentAuth.isGuest = false;
      window.SchdentAuth.syncUI(result.user);
      if (typeof window.showToast === 'function') {
        window.showToast(`Signed in as ${result.user.displayName || result.user.email}`);
      }
      return result.user;
    } catch (error) {
      console.error("Google Sign-In Error:", error);
      if (error.code === 'auth/popup-closed-by-user') {
        if (typeof window.showToast === 'function') {
          window.showToast("Sign-in cancelled. You are still in guest mode.");
        }
      } else {
        alert("Authentication failed: " + (error.message || error.code));
      }
      throw error;
    }
  },

  /**
   * Signs the user out back into Guest Mode
   */
  async signOutUser() {
    try {
      await signOut(auth);
      window.SchdentAuth.currentUser = null;
      window.SchdentAuth.isGuest = true;
      window.SchdentAuth.syncUI(null);
      if (typeof window.showToast === 'function') {
        window.showToast("Logged out. You are now browsing as Guest.");
      }
    } catch (error) {
      console.error("Sign out error:", error);
    }
  },

  /**
   * Synchronizes the UI across header, badges, and contact forms
   */
  syncUI(user) {
    // 1. Header Desktop Auth Container
    const desktopAuth = document.getElementById('headerAuthContainer');
    if (desktopAuth) {
      if (user) {
        desktopAuth.innerHTML = `
          <div class="flex items-center gap-3 bg-white border border-slate-200/80 rounded-2xl p-1.5 pr-4 shadow-sm">
            <img 
              src="${user.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'}" 
              alt="${user.displayName || 'User'}" 
              class="w-8 h-8 rounded-xl object-cover border border-slate-100"
              referrerpolicy="no-referrer"
            />
            <div class="text-left leading-tight hidden lg:block">
              <div class="text-xs font-bold text-slate-800 truncate max-w-[120px]">${user.displayName || 'Google Scholar'}</div>
              <div class="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Verified
              </div>
            </div>
            <button 
              onclick="window.SchdentAuth.signOutUser()" 
              class="ml-1 text-xs font-bold text-slate-500 hover:text-rose-600 transition px-2 py-1 rounded-lg hover:bg-slate-50"
              title="Sign Out to Guest Mode"
            >
              Sign Out
            </button>
          </div>
        `;
      } else {
        desktopAuth.innerHTML = `
          <div class="flex items-center gap-2">
            <span class="text-xs bg-slate-100 text-slate-600 font-semibold px-2.5 py-1 rounded-full border border-slate-200/60 hidden sm:inline-flex items-center gap-1.5">
              <span class="w-1.5 h-1.5 rounded-full bg-slate-400"></span> Guest
            </span>
            <button 
              onclick="window.SchdentAuth.signInWithGoogle()" 
              class="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl transition shadow-sm"
            >
              <svg class="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
              </svg>
              <span>Login with Google</span>
            </button>
          </div>
        `;
      }
    }

    // 2. Mobile Nav Auth Container
    const mobileAuth = document.getElementById('mobileAuthContainer');
    if (mobileAuth) {
      if (user) {
        mobileAuth.innerHTML = `
          <div class="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center space-y-2">
            <div class="text-xs font-bold text-slate-800">${user.displayName || user.email}</div>
            <div class="text-[11px] text-emerald-600 font-semibold">Google Verified Scholar</div>
            <button onclick="window.SchdentAuth.signOutUser()" class="w-full text-center py-2 rounded-lg bg-rose-50 text-rose-600 font-bold text-xs hover:bg-rose-100 transition">
              Sign Out (Return to Guest)
            </button>
          </div>
        `;
      } else {
        mobileAuth.innerHTML = `
          <button onclick="window.SchdentAuth.signInWithGoogle()" class="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-slate-200 font-bold text-sm bg-white text-slate-700 hover:bg-slate-50 transition">
            <svg class="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
            </svg>
            <span>Login with Google</span>
          </button>
        `;
      }
    }

    // 3. Contact Form Auth Pill & Inputs
    const contactAuthBadge = document.getElementById('contactAuthBadge');
    const contactEmailInput = document.getElementById('contactEmail');
    const contactNameInput = document.getElementById('contactName');
    const contactSubmitBtn = document.getElementById('contactSubmitBtn');

    if (contactAuthBadge) {
      if (user) {
        contactAuthBadge.innerHTML = `
          <div class="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-3 py-1.5 rounded-full font-medium">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Verified as <strong>${user.displayName || user.email}</strong></span>
          </div>
        `;
      } else {
        contactAuthBadge.innerHTML = `
          <div class="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-800 text-xs px-3 py-1.5 rounded-full font-medium">
            <span class="w-2 h-2 rounded-full bg-amber-500"></span>
            <span>Guest Mode &bull; Google Sign-in prompted on sending</span>
          </div>
        `;
      }
    }

    if (user) {
      if (contactEmailInput) {
        contactEmailInput.value = user.email || '';
        contactEmailInput.setAttribute('readonly', 'true');
        contactEmailInput.classList.add('bg-slate-50', 'text-slate-600');
      }
      if (contactNameInput && !contactNameInput.value) {
        contactNameInput.value = user.displayName || '';
      }
      if (contactSubmitBtn) {
        contactSubmitBtn.innerHTML = `
          <span>Send Inquiry to Admin</span>
          <i data-lucide="send" class="w-4 h-4 ml-1"></i>
        `;
      }
    } else {
      if (contactEmailInput) {
        contactEmailInput.removeAttribute('readonly');
        contactEmailInput.classList.remove('bg-slate-50', 'text-slate-600');
      }
      if (contactSubmitBtn) {
        contactSubmitBtn.innerHTML = `
          <svg class="w-4 h-4 mr-1.5 inline" viewBox="0 0 24 24">
            <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
            <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
          </svg>
          <span>Sign In with Google & Send</span>
        `;
      }
    }

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }
};

// Listen to Firebase Auth state
onAuthStateChanged(auth, (user) => {
  if (user) {
    window.SchdentAuth.currentUser = user;
    window.SchdentAuth.isGuest = false;
    window.SchdentAuth.syncUI(user);
  } else {
    window.SchdentAuth.currentUser = null;
    window.SchdentAuth.isGuest = true;
    window.SchdentAuth.syncUI(null);
  }
});
