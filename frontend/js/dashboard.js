// ========= DASHBOARD.JS =========
console.log("Dashboard.js file loaded successfully!");

// Firebase variables will be available as window.auth and window.db
// Local storage service is available as window.localStorageService

// Simple test function to verify buttons work
function testButtons() {
  console.log("Testing button functionality...");
  
  const logoutBtn = document.getElementById("logoutBtn");
  const profileBtn = document.getElementById("profileBtn");
  
  console.log("Logout button:", logoutBtn);
  console.log("Profile button:", profileBtn);
  
  if (logoutBtn) {
    console.log("Logout button found and ready");
  }
  
  if (profileBtn) {
    console.log("Profile button found and ready");
  }
}

// ======= Test Firestore Connection =======
async function testFirestoreConnection() {
  try {
    console.log("Testing Firestore connection...");
    // Just test if db is available, don't actually query
    if (window.db) {
      console.log("Firestore connection test successful");
    } else {
      console.error("Firestore not available");
    }
  } catch (error) {
    console.error("Firestore connection test failed:", error);
  }
}

// ======= Test Local Storage Connection =======
async function testLocalStorageConnection() {
  try {
    console.log("Testing Local Storage connection...");
    
    if (!window.localStorageService) {
      console.error("Local Storage Service not available");
      return;
    }
    
    const stats = window.localStorageService.getStorageStats();
    console.log("Local Storage connection test successful. Stats:", stats);
  } catch (error) {
    console.error("Local Storage connection test failed:", error);
    console.error("This might be why uploads are not working");
  }
}

// ======= Load Scans Function =======
async function loadScans(userId) {
  const scansList = document.getElementById("scansList");
  if (!scansList) {
    console.error("Scans list element not found!");
    return;
  }
  
  console.log("Loading scans for user:", userId);
  scansList.innerHTML = "<p>Loading scans...</p>";

  try {
    // Check if local storage service is available
    if (!window.localStorageService) {
      console.error("Local storage service not loaded");
      scansList.innerHTML = `
        <div class="error-message" style="text-align: center; padding: 40px; color: #e74c3c;">
          <h3>⚠️ Service Not Available</h3>
          <p>Local storage service not loaded. Please refresh the page.</p>
        </div>
      `;
      return;
    }

    console.log("Querying local storage for scans...");
    const scans = window.localStorageService.getScansByUserId(userId);
    
    console.log("Local storage query completed. Found", scans.length, "scans");

    if (scans.length === 0) {
      scansList.innerHTML = `
        <div class="no-scans-message" style="text-align: center; padding: 40px; color: #666;">
          <h3>No scans uploaded</h3>
          <p>Upload your first medical scan using the form above.</p>
        </div>
      `;
      return;
    }

    // Sort by uploadedAt in descending order (newest first)
    scans.sort((a, b) => {
      const dateA = new Date(a.uploadedAt);
      const dateB = new Date(b.uploadedAt);
      return dateB - dateA; // Descending order
    });

    scansList.innerHTML = "";

    let index = 0;
    scans.forEach(scan => {
      const scanCard = document.createElement("div");
      scanCard.className = "scan-card";
      scanCard.style.animation = `popIn 0.6s ease forwards ${0.1 * index}s`;

      // Create download link for local file
      let downloadLink = "#";
      try {
        const fileLink = window.localStorageService.createDownloadLink(scan);
        downloadLink = fileLink.url;
      } catch (error) {
        console.error("Error creating download link:", error);
      }

      // Get file type for display
      const fileExtension = scan.fileName ? scan.fileName.split('.').pop().toUpperCase() : 'Unknown';
      const fileTypeIcon = fileExtension === 'PDF' ? '📄' : '🖼️';
      
      scanCard.innerHTML = `
        <h4>${fileTypeIcon} ${scan.title}</h4>
        <p><strong>File:</strong> ${scan.fileName || "Unknown"} (${fileExtension})</p>
        <p><strong>Description:</strong> ${scan.description || "No description"}</p>
        <p><strong>Hospital:</strong> ${scan.hospitalName || "Not specified"}</p>
        <p><strong>Scan Date:</strong> ${scan.scanDate || "Not specified"}</p>
        <a href="${downloadLink}" target="_blank" class="view-download-btn" download="${scan.fileName}">View / Download ${fileExtension}</a>
        <p><small>Uploaded: ${new Date(scan.uploadedAt).toLocaleString()}</small></p>
      `;

      scansList.appendChild(scanCard);
      index++;
    });

  } catch (error) {
    console.error("Error loading scans:", error);
    
    scansList.innerHTML = `
      <div class="error-message" style="text-align: center; padding: 40px; color: #e74c3c;">
        <h3>⚠️ Error Loading Scans</h3>
        <p>There was an error loading your scans from local storage.</p>
        <p><small>Error: ${error.message}</small></p>
        <button onclick="location.reload()" style="margin-top: 10px; padding: 8px 16px; background: #e74c3c; color: white; border: none; border-radius: 4px; cursor: pointer;">Refresh Page</button>
      </div>
    `;
  }
}

// ======= Wait for DOM to load =======
document.addEventListener('DOMContentLoaded', function() {
  console.log("DOM loaded, setting up event listeners");
  
  // Test buttons first
  testButtons();
  
  // Check if Firebase is available
  if (typeof firebase === 'undefined') {
    console.error('Firebase is not loaded!');
    return;
  }

  // Wait for Firebase to be initialized
  function waitForFirebase() {
    if (typeof window.auth === 'undefined' || typeof window.db === 'undefined') {
      console.log('Waiting for Firebase initialization...');
      setTimeout(waitForFirebase, 100);
      return;
    }
    
    console.log('Firebase is ready, continuing with setup...');
    setupDashboard();
  }
  
  function setupDashboard() {
    // Firebase references are now available
    const auth = window.auth;
    const db = window.db;
  
    console.log("Firebase initialized successfully");
    console.log("Auth available:", !!auth);
    console.log("DB available:", !!db);
    console.log("Local Storage Service available:", !!window.localStorageService);

    // Test Firestore connection
    testFirestoreConnection();
    
    // Test Local Storage connection
    testLocalStorageConnection();

    // ======= Upload Form =======
    const uploadForm = document.getElementById("uploadForm");
    if (uploadForm) {
      console.log("Upload form found, adding event listener");
      
      // Set default date to today
      const dateInput = document.getElementById("scanDate");
      if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.value = today;
      }
      
      uploadForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        console.log("Upload form submitted");

        const user = auth.currentUser;
        if (!user) {
          console.error("No user logged in");
          return alert("You must be logged in");
        }

        const file = document.getElementById("scanFile").files[0];
        const title = document.getElementById("scanTitle").value;
        const description = document.getElementById("scanDescription").value;
        const scanDate = document.getElementById("scanDate").value;
        const hospitalName = document.getElementById("hospitalName").value;
        const date = new Date().toISOString();

        console.log("Form data:", {
          file: file ? file.name : "No file",
          title: title,
          description: description,
          scanDate: scanDate,
          hospitalName: hospitalName,
          user: user.email
        });

        if (!file) {
          console.error("No file selected");
          return alert("Please select a file");
        }

        // Check if local storage service is available
        if (!window.localStorageService) {
          console.error("Local storage service not loaded");
          return alert("Local storage service not available. Please refresh the page.");
        }

        // Validate file first
        const fileValidation = window.localStorageService.validateFile(file);
        if (!fileValidation.isValid) {
          console.error("File validation failed:", fileValidation.errors);
          return alert("File validation failed:\n" + fileValidation.errors.join("\n"));
        }

        // Validate required fields
        if (!title.trim()) {
          console.error("Title is required");
          return alert("Please enter a scan title");
        }
        
        if (!scanDate) {
          console.error("Scan date is required");
          return alert("Please select a scan date");
        }
        
        if (!hospitalName.trim()) {
          console.error("Hospital name is required");
          return alert("Please enter a hospital name");
        }

        try {
          console.log("Starting upload process...");
          
          // Progress bar elements
          const progressContainer = document.querySelector(".progress-container");
          const progressBar = document.getElementById("uploadProgress");
          
          if (!progressContainer || !progressBar) {
            console.error("Progress bar elements not found");
            return alert("Upload UI error. Please refresh the page.");
          }
          
          progressContainer.style.display = "block";
          progressBar.style.width = "0%";

          // Simulate upload progress
          let progress = 0;
          const progressInterval = setInterval(() => {
            progress += Math.random() * 20;
            if (progress > 100) progress = 100;
            progressBar.style.width = progress + "%";
            console.log("Upload progress:", progress.toFixed(2) + "%");
            
            if (progress >= 100) {
              clearInterval(progressInterval);
            }
          }, 100);

          // Prepare scan data
          const scanData = {
            userId: user.uid,
            userEmail: user.email,
            title: title,
            description: description,
            scanDate: scanDate,
            hospitalName: hospitalName,
            fileName: file.name,
            file: file
          };
          
          console.log("Saving scan to local storage...");
          
          // Save to local storage
          const savedScan = await window.localStorageService.saveScan(scanData);
          console.log("Scan saved to local storage with ID:", savedScan.id);

          // Note: We're using local storage only, no Firestore needed for file storage

          // Complete progress
          clearInterval(progressInterval);
          progressBar.style.width = "100%";

          alert("✅ Scan uploaded successfully!");
          uploadForm.reset();

          // Hide progress after short delay
          setTimeout(() => {
            progressContainer.style.display = "none";
          }, 1000);

          console.log("Reloading scans...");
          loadScans(user.uid);
          
        } catch (error) {
          console.error("Error uploading scan:", error);
          alert("Failed to upload scan: " + error.message);
          
          // Hide progress on error
          const progressContainer = document.querySelector(".progress-container");
          if (progressContainer) {
            progressContainer.style.display = "none";
          }
        }
      });
    } else {
      console.error("Upload form not found!");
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

    // Profile button is now a direct link to profile.html

    // ======= Check if user is logged in =======
    auth.onAuthStateChanged(user => {
      console.log("Auth state changed:", user ? `User: ${user.email}` : "No user");
      
      if (!user) {
        // Redirect back to login page if not authenticated
        console.log("No user logged in, redirecting to login");
        window.location.href = "loginpage.html";
      } else {
        console.log("Logged in as:", user.email, "UID:", user.uid);
        loadScans(user.uid);
      }
    });
  }
  
  // Start waiting for Firebase
  waitForFirebase();
});