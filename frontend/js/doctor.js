var app = angular.module('doctorApp', []);

app.controller('DoctorCtrl', function($scope) {
    // Wait for local storage service to be ready
    function waitForLocalStorage() {
        if (typeof window.localStorageService === 'undefined') {
            console.log('Doctor: Waiting for Local Storage Service...');
            setTimeout(waitForLocalStorage, 100);
            return;
        }
        console.log('Doctor: Local Storage Service is ready');
        initializeDoctor();
    }
    
    function initializeDoctor() {
        console.log('Doctor: Initializing doctor functionality');

        $scope.searchQuery = "";
        $scope.patientScans = [];
        $scope.patientName = "";
        $scope.searched = false;
        $scope.fromDate = null;
        $scope.toDate = null;

        // Custom date filter
        $scope.customDateFilter = function(scan) {
            if (!$scope.fromDate && !$scope.toDate) return true;
            var scanDate = new Date(scan.date);
            if ($scope.fromDate && scanDate < new Date($scope.fromDate)) return false;
            if ($scope.toDate && scanDate > new Date($scope.toDate)) return false;
            return true;
        };

        // Search patient scans using local storage only
        $scope.searchPatient = function() {
            if (!$scope.searchQuery) return;

            console.log("Doctor searching for patient:", $scope.searchQuery);

            // Reset
            $scope.patientScans = [];
            $scope.patientName = "";
            $scope.searched = false;

            try {
                // Search for user in local storage
                console.log("Searching local storage for user:", $scope.searchQuery);
                
                // Debug: Show all users in local storage
                const allUsers = window.localStorageService.getAllUsers();
                console.log("All users in local storage:", allUsers);
                
                // Debug: Show each user's email
                allUsers.forEach((user, index) => {
                    console.log(`User ${index}:`, {
                        email: user.email,
                        name: user.name,
                        role: user.role,
                        uid: user.uid
                    });
                });
                
                // Debug: Check scans data for this email
                const allScans = window.localStorageService.getAllScans();
                console.log("All scans:", allScans);
                const scansForEmail = allScans.filter(scan => scan.userEmail === $scope.searchQuery);
                console.log(`Scans for ${$scope.searchQuery}:`, scansForEmail);
                
                console.log("Searching for:", $scope.searchQuery);
                const user = window.localStorageService.searchUserByEmail($scope.searchQuery);
                console.log("Search result:", user);
                
                if (!user) {
                    console.log("User not found in local storage, checking scans data...");
                    
                    // If user not found, try to find them from scans data
                    const scansForEmail = allScans.filter(scan => scan.userEmail === $scope.searchQuery);
                    if (scansForEmail.length > 0) {
                        console.log("Found user in scans data, creating user record...");
                        
                        // Create a user record from scan data
                        const firstScan = scansForEmail[0];
                        const userFromScans = {
                            uid: firstScan.userId || 'generated_' + Date.now(),
                            email: firstScan.userEmail,
                            name: firstScan.userName || 'Patient',
                            role: 'patient'
                        };
                        
                        // Save this user to local storage
                        try {
                            window.localStorageService.saveUser(userFromScans);
                            console.log("User created from scans data:", userFromScans);
                            
                            // Now proceed with the search using the created user
                            $scope.patientName = userFromScans.name;
                            $scope.patientScans = scansForEmail.map(scan => ({
                                id: scan.id,
                                name: scan.fileName,
                                title: scan.title,
                                description: scan.description,
                                hospitalName: scan.hospitalName,
                                scanDate: scan.scanDate,
                                date: scan.uploadedAt,
                                localPath: scan.localPath
                            }));
                            
                            $scope.searched = true;
                            if (!$scope.$$phase) {
                                $scope.$apply();
                            }
                            return;
                        } catch (error) {
                            console.error("Error creating user from scans:", error);
                        }
                    }
                    
                    console.log("User not found in scans data either");
                    $scope.searched = true;
                    if (!$scope.$$phase) {
                        $scope.$apply();
                    }
                    return;
                }

                if (user.role !== 'patient') {
                    console.log("User found but not a patient:", user.role);
                    $scope.searched = true;
                    $scope.$apply();
                    return;
                }

                console.log("Patient found:", user.name);
                $scope.patientName = user.name || "Unknown Patient";
                
                // Get scans from local storage for this user
                console.log("Getting scans from local storage for user:", user.uid);
                const localScans = window.localStorageService.getScansByUserId(user.uid);
                console.log("Found local scans:", localScans.length);
                
                $scope.patientScans = [];
                
                // Process local storage data
                localScans.forEach(function(localScan) {
                    console.log("Processing scan:", localScan.title);
                    $scope.patientScans.push({
                        name: localScan.title || "Untitled Scan",
                        date: localScan.uploadedAt,
                        description: localScan.description,
                        hospitalName: localScan.hospitalName,
                        scanDate: localScan.scanDate,
                        localPath: localScan.localPath
                    });
                });
                
                // Sort by date
                $scope.patientScans.sort(function(a, b) {
                    return new Date(b.date) - new Date(a.date);
                });
                
                console.log("Final patient scans count:", $scope.patientScans.length);
                $scope.searched = true;
                $scope.$apply();
                
            } catch (error) {
                console.error("Error in search function: ", error);
                $scope.$apply(function() { 
                    $scope.searched = true; 
                    $scope.patientName = "";
                });
            }
        };

        // Download scan function
        $scope.downloadScan = function(scan) {
            console.log("Doctor downloading scan:", scan);
            try {
                if (!scan.localPath) {
                    console.error("No local path for scan:", scan);
                    alert('Scan file not found in local storage');
                    return;
                }
                
                console.log("Creating download link for:", scan.localPath);
                const fileLink = window.localStorageService.createDownloadLink(scan);
                console.log("Download link created:", fileLink);
                
                const link = document.createElement('a');
                link.href = fileLink.url;
                link.download = scan.name + '_scan';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                console.log("Download initiated");
            } catch (error) {
                console.error('Error downloading scan:', error);
                alert('Error downloading scan: ' + error.message);
            }
        };
    }
    
    // Global function for downloading all patient files
    window.downloadAllPatientFiles = function() {
        if (typeof $scope !== 'undefined' && $scope.searchQuery) {
            try {
                window.localStorageService.downloadPatientFiles($scope.searchQuery);
            } catch (error) {
                console.error('Error downloading all files:', error);
                alert('Error downloading files: ' + error.message);
            }
        }
    };
    
    // Global logout function
    window.logout = function() {
        if (window.auth) {
            window.auth.signOut().then(() => {
                console.log('Doctor logged out successfully');
                // Clear any local data if needed
                window.location.href = 'loginpage.html';
            }).catch((error) => {
                console.error('Error logging out:', error);
                alert('Error logging out: ' + error.message);
            });
        } else {
            console.log('No auth service available, redirecting to login');
            window.location.href = 'loginpage.html';
        }
    };
    
    // Start waiting for local storage service
    waitForLocalStorage();
});