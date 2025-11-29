var app = angular.module("scanVaultApp", []);

app.controller("AuthController", function($scope) {
  $scope.user = {};
  $scope.newUser = {};
  $scope.errorMessage = "";
  $scope.successMessage = "";

  // Wait for Firebase to be ready
  function waitForFirebase() {
    if (typeof window.auth === 'undefined' || typeof window.db === 'undefined') {
      console.log('Auth: Waiting for Firebase initialization...');
      setTimeout(waitForFirebase, 100);
      return;
    }
    console.log('Auth: Firebase is ready');
  }

  // Login
  $scope.login = function() {
    if (typeof window.auth === 'undefined') {
      $scope.errorMessage = "Authentication service not ready. Please refresh the page.";
      $scope.$apply();
      return;
    }
    
    window.auth.signInWithEmailAndPassword($scope.user.email, $scope.user.password)
      .then((userCredential) => {
        const user = userCredential.user;
        // Fetch role from Firestore
        window.db.collection("users").doc(user.uid).get().then((doc) => {
          if (doc.exists) {
            const role = doc.data().role;
            if (role === "patient") {
              window.location.href = "dashboard.html";  // Will work when Member 2 adds it
            } else if (role === "doctor") {
              window.location.href = "doctor.html";     // Will work when Member 3 adds it
            }
          }
        });
      })
      .catch((error) => {
        $scope.errorMessage = error.message;
        $scope.$apply();
      });
  };

  // Register
  $scope.register = function() {
    if (typeof window.auth === 'undefined') {
      $scope.errorMessage = "Authentication service not ready. Please refresh the page.";
      $scope.$apply();
      return;
    }
    
    window.auth.createUserWithEmailAndPassword($scope.newUser.email, $scope.newUser.password)
      .then((userCredential) => {
        const user = userCredential.user;
        
        // Save to Firestore (for authentication)
        return window.db.collection("users").doc(user.uid).set({
          name: $scope.newUser.name,
          email: $scope.newUser.email,
          role: $scope.newUser.role
        }).then(() => {
          // Also save to local storage for offline access
          console.log("Saving user to local storage:", $scope.newUser.email);
          if (window.localStorageService) {
            try {
              window.localStorageService.saveUser({
                uid: user.uid,
                name: $scope.newUser.name,
                email: $scope.newUser.email,
                role: $scope.newUser.role
              });
              console.log("User saved to local storage successfully");
            } catch (error) {
              console.error("Error saving user to local storage:", error);
            }
          } else {
            console.error("Local storage service not available");
          }
          return user;
        });
      })
      .then(() => {
        window.location.href = "loginpage.html"; // ✅ Updated for your setup
      })
      .catch((error) => {
        $scope.errorMessage = error.message;
        $scope.$apply();
      });
  };

  // Forgot Password
  $scope.forgotPassword = function() {
    if (!$scope.user.email) {
      $scope.errorMessage = "Please enter your email address first.";
      $scope.$apply();
      return;
    }

    if (typeof window.auth === 'undefined') {
      $scope.errorMessage = "Authentication service not ready. Please refresh the page.";
      $scope.$apply();
      return;
    }

    window.auth.sendPasswordResetEmail($scope.user.email)
      .then(() => {
        $scope.successMessage = "Password reset email sent! Check your inbox.";
        $scope.errorMessage = "";
        $scope.$apply();
      })
      .catch((error) => {
        $scope.errorMessage = error.message;
        $scope.successMessage = "";
        $scope.$apply();
      });
  };
});
