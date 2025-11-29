// Firebase configuration - now using config.js
// Wait for CONFIG to be available
function initializeFirebase() {
  if (typeof CONFIG === 'undefined') {
    console.error('CONFIG not loaded yet, retrying...');
    setTimeout(initializeFirebase, 100);
    return;
  }
  
  try {
    // Initialize Firebase
    firebase.initializeApp(CONFIG.firebase);
    console.log('Firebase initialized successfully');
    
    // Make auth and db available globally
    window.auth = firebase.auth();
    window.db = firebase.firestore();
    
    console.log('Firebase services initialized');
  } catch (error) {
    console.error('Error initializing Firebase:', error);
  }
}

// Initialize Firebase when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeFirebase);
} else {
  initializeFirebase();
}
