// ========= PROFILE.JS =========
console.log("Profile.js file loaded successfully!");

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', function() {
  console.log("DOM loaded in profile page");
  
  // Check if Firebase is available
  if (typeof firebase === 'undefined') {
    console.error('Firebase is not loaded!');
    return;
  }

  // Wait for Firebase to be ready
  function waitForFirebase() {
    if (typeof window.auth === 'undefined' || typeof window.db === 'undefined') {
      console.log('Profile: Waiting for Firebase initialization...');
      setTimeout(waitForFirebase, 100);
      return;
    }
    console.log('Profile: Firebase is ready');
    setupProfile();
  }
  
  function setupProfile() {
    const auth = window.auth;
    const db = window.db;
  
    console.log("Firebase initialized successfully in profile page");

    // Load user profile data
    loadUserProfile(auth, db);

    // ======= Dashboard Button =======
    const dashboardBtn = document.getElementById("dashboardBtn");
    if (dashboardBtn) {
      console.log("Dashboard button found, adding event listener");
      dashboardBtn.addEventListener("click", (e) => {
        e.preventDefault();
        console.log("Dashboard button clicked");
        
        // Get user role and redirect accordingly
        auth.onAuthStateChanged(async (user) => {
          if (user) {
            try {
              const userDoc = await db.collection("users").doc(user.uid).get();
              if (userDoc.exists) {
                const userData = userDoc.data();
                const role = userData.role;
                
                if (role === "doctor") {
                  console.log("Redirecting doctor to doctor dashboard");
                  window.location.href = "doctor.html";
                } else {
                  console.log("Redirecting patient to patient dashboard");
                  window.location.href = "dashboard.html";
                }
              } else {
                // Default to patient dashboard if role not found
                window.location.href = "dashboard.html";
              }
            } catch (error) {
              console.error("Error getting user role:", error);
              // Default to patient dashboard on error
              window.location.href = "dashboard.html";
            }
          }
        });
      });
    } else {
      console.error("Dashboard button not found!");
    }

    // ======= Back to Dashboard Button =======
    const backToDashboardBtn = document.getElementById("backToDashboardBtn");
    if (backToDashboardBtn) {
      console.log("Back to Dashboard button found, adding event listener");
      backToDashboardBtn.addEventListener("click", (e) => {
        e.preventDefault();
        console.log("Back to Dashboard button clicked");
        
        // Get user role and redirect accordingly
        auth.onAuthStateChanged(async (user) => {
          if (user) {
            try {
              const userDoc = await db.collection("users").doc(user.uid).get();
              if (userDoc.exists) {
                const userData = userDoc.data();
                const role = userData.role;
                
                if (role === "doctor") {
                  console.log("Redirecting doctor to doctor dashboard");
                  window.location.href = "doctor.html";
                } else {
                  console.log("Redirecting patient to patient dashboard");
                  window.location.href = "dashboard.html";
                }
              } else {
                // Default to patient dashboard if role not found
                window.location.href = "dashboard.html";
              }
            } catch (error) {
              console.error("Error getting user role:", error);
              // Default to patient dashboard on error
              window.location.href = "dashboard.html";
            }
          }
        });
      });
    } else {
      console.error("Back to Dashboard button not found!");
    }

    // ======= Logout =======
    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
      console.log("Logout button found, adding event listener");
      logoutBtn.addEventListener("click", (e) => {
        e.preventDefault();
        console.log("Logout button clicked");
        
        auth.signOut().then(() => {
          console.log("User signed out successfully");
          window.location.href = "loginpage.html";
        }).catch((error) => {
          console.error("Error signing out:", error);
          alert("Error signing out. Please try again.");
        });
      });
    } else {
      console.error("Logout button not found!");
    }
  }
  
  // Start waiting for Firebase
  waitForFirebase();
});

// ======= Load User Profile =======
async function loadUserProfile(auth, db) {
  // Wait for auth state to be determined
  return new Promise((resolve) => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      unsubscribe(); // Unsubscribe after first call
      
      if (!user) {
        console.log("No user logged in, redirecting to login");
        window.location.href = "loginpage.html";
        return;
      }

      console.log("Loading profile for user:", user.email);

      // Update basic user info
      document.getElementById("userEmail").textContent = user.email || "Not available";
      document.getElementById("accountCreated").textContent = user.metadata?.creationTime ? 
        new Date(user.metadata.creationTime).toLocaleDateString() : "Not available";

      // Get user's first letter for avatar
      const firstLetter = user.email ? user.email.charAt(0).toUpperCase() : "U";
      document.getElementById("profileAvatar").textContent = firstLetter;

      try {
        // Get additional user data from Firestore
        const userDoc = await db.collection("users").doc(user.uid).get();
        
        if (userDoc.exists) {
          const userData = userDoc.data();
          document.getElementById("userName").textContent = userData.name || "Not provided";
          document.getElementById("userRole").textContent = userData.role || "Not specified";
          
          // Update navigation text based on role
          const dashboardBtn = document.getElementById("dashboardBtn");
          if (dashboardBtn && userData.role === "doctor") {
            dashboardBtn.textContent = "Patient Search";
          }
        } else {
          document.getElementById("userName").textContent = "Not provided";
          document.getElementById("userRole").textContent = "Not specified";
        }

        // Total scans removed as requested
        resolve();

      } catch (error) {
        console.error("Error loading user profile:", error);
        document.getElementById("userName").textContent = "Error loading";
        document.getElementById("userRole").textContent = "Error loading";
        document.getElementById("totalScans").textContent = "Error loading";
        resolve();
      }
    });
  });
}
