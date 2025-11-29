// Local Storage Service for Scan Repo
// This replaces Firebase Storage functionality

class LocalStorageService {
  constructor() {
    this.config = window.CONFIG?.localStorage || {
      scansKey: 'scanrepo_scans',
      usersKey: 'scanrepo_users',
      maxFileSize: 10 * 1024 * 1024, // 10MB
      allowedFileTypes: ['.jpg', '.jpeg', '.png', '.pdf']
    };
  }

  // Save scan data to localStorage
  async saveScan(scanData) {
    try {
      const scans = this.getAllScans();
      const newScan = {
        id: this.generateId(),
        ...scanData,
        uploadedAt: new Date().toISOString(),
        localPath: this.generateLocalPath(scanData.fileName, scanData.userEmail)
      };
      
      scans.push(newScan);
      localStorage.setItem(this.config.scansKey, JSON.stringify(scans));
      
      // Also save the file to local file system (simulated)
      await this.saveFileToLocal(newScan.localPath, scanData.file);
      
      console.log('Scan saved successfully:', newScan.id);
      return newScan;
    } catch (error) {
      console.error('Error saving scan to local storage:', error);
      throw new Error('Failed to save scan: ' + error.message);
    }
  }

  // Save user data to localStorage
  saveUser(userData) {
    try {
      const users = this.getAllUsers();
      const existingUserIndex = users.findIndex(user => user.uid === userData.uid);
      
      if (existingUserIndex >= 0) {
        users[existingUserIndex] = { ...users[existingUserIndex], ...userData };
      } else {
        users.push(userData);
      }
      
      localStorage.setItem(this.config.usersKey, JSON.stringify(users));
      console.log('User saved to local storage:', userData.email);
      return userData;
    } catch (error) {
      console.error('Error saving user to local storage:', error);
      throw new Error('Failed to save user: ' + error.message);
    }
  }

  // Get all users from localStorage
  getAllUsers() {
    try {
      const users = localStorage.getItem(this.config.usersKey);
      return users ? JSON.parse(users) : [];
    } catch (error) {
      console.error('Error getting users from local storage:', error);
      return [];
    }
  }

  // Search users by email
  searchUserByEmail(email) {
    const users = this.getAllUsers();
    console.log('Searching for email:', email);
    console.log('Available users:', users.map(u => u.email));
    
    const user = users.find(user => user.email === email);
    console.log('Found user:', user);
    return user;
  }

  // Get all scans
  getAllScans() {
    try {
      const scans = localStorage.getItem(this.config.scansKey);
      return scans ? JSON.parse(scans) : [];
    } catch (error) {
      console.error('Error getting scans from local storage:', error);
      return [];
    }
  }

  // Get scans by user ID
  getScansByUserId(userId) {
    const allScans = this.getAllScans();
    return allScans.filter(scan => scan.userId === userId);
  }

  // Search scans by patient email
  searchScansByEmail(email) {
    const allScans = this.getAllScans();
    return allScans.filter(scan => scan.userEmail === email);
  }

  // Delete scan
  deleteScan(scanId) {
    try {
      const scans = this.getAllScans();
      const filteredScans = scans.filter(scan => scan.id !== scanId);
      localStorage.setItem(this.config.scansKey, JSON.stringify(filteredScans));
      return true;
    } catch (error) {
      console.error('Error deleting scan:', error);
      return false;
    }
  }

  // Validate file
  validateFile(file) {
    const errors = [];
    
    console.log('Validating file:', {
      name: file.name,
      size: file.size,
      type: file.type
    });
    
    // Check file size
    if (file.size > this.config.maxFileSize) {
      errors.push(`File size must be less than ${this.config.maxFileSize / (1024 * 1024)}MB`);
    }
    
    // Check file type - more robust checking
    const fileName = file.name.toLowerCase();
    const fileExtension = '.' + fileName.split('.').pop();
    const mimeType = file.type.toLowerCase();
    
    console.log('File validation details:', {
      fileName: fileName,
      fileExtension: fileExtension,
      mimeType: mimeType,
      allowedTypes: this.config.allowedFileTypes
    });
    
    // Check both extension and MIME type for PDFs
    const isPdfByExtension = fileExtension === '.pdf';
    const isPdfByMime = mimeType === 'application/pdf';
    const isImageByExtension = ['.jpg', '.jpeg', '.png'].includes(fileExtension);
    const isImageByMime = mimeType.startsWith('image/');
    
    const isValidFile = isPdfByExtension || isPdfByMime || isImageByExtension || isImageByMime;
    
    if (!isValidFile) {
      errors.push(`File type not supported. Allowed types: ${this.config.allowedFileTypes.join(', ')}`);
      errors.push(`Detected: Extension=${fileExtension}, MIME=${mimeType}`);
    }
    
    console.log('File validation result:', {
      isValid: errors.length === 0,
      errors: errors
    });
    
    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }

  // Generate unique ID
  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // Generate local file path organized by patient email
  generateLocalPath(fileName, userEmail) {
    const timestamp = Date.now();
    const extension = fileName.split('.').pop();
    const emailFolder = userEmail.replace(/[^a-zA-Z0-9]/g, '_'); // Safe folder name
    return `patients/${emailFolder}/scan_${timestamp}.${extension}`;
  }

  // Simulate saving file to local file system
  saveFileToLocal(path, file) {
    return new Promise((resolve, reject) => {
      try {
        const reader = new FileReader();
        reader.onload = function(e) {
          try {
            const fileData = {
              path: path,
              data: e.target.result,
              name: file.name,
              type: file.type,
              size: file.size
            };
            
            // Store file data in localStorage (this is a simulation)
            const fileKey = `file_${path.replace(/[^a-zA-Z0-9]/g, '_')}`;
            localStorage.setItem(fileKey, JSON.stringify(fileData));
            console.log('File saved to local storage:', fileKey);
            resolve(fileData);
          } catch (error) {
            console.error('Error saving file data:', error);
            reject(error);
          }
        };
        reader.onerror = function(error) {
          console.error('Error reading file:', error);
          reject(error);
        };
        reader.readAsDataURL(file);
      } catch (error) {
        console.error('Error setting up file reader:', error);
        reject(error);
      }
    });
  }

  // Get file data from local storage
  getFileData(path) {
    const fileKey = `file_${path.replace(/[^a-zA-Z0-9]/g, '_')}`;
    const fileData = localStorage.getItem(fileKey);
    return fileData ? JSON.parse(fileData) : null;
  }

  // Create download link for file
  createDownloadLink(scan) {
    const fileData = this.getFileData(scan.localPath);
    if (!fileData) {
      throw new Error('File not found in local storage');
    }
    
    console.log('Creating download link for:', {
      scanId: scan.id,
      fileName: fileData.name,
      fileType: fileData.type,
      fileSize: fileData.size
    });
    
    const blob = this.dataURLToBlob(fileData.data);
    const url = URL.createObjectURL(blob);
    
    return {
      url: url,
      filename: fileData.name,
      type: fileData.type
    };
  }

  // Convert data URL to blob
  dataURLToBlob(dataURL) {
    const arr = dataURL.split(',');
    const mime = arr[0].match(/:(.*?);/)[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
  }

  // Get storage usage statistics
  getStorageStats() {
    const scans = this.getAllScans();
    const totalSize = scans.reduce((total, scan) => {
      const fileData = this.getFileData(scan.localPath);
      return total + (fileData ? fileData.size : 0);
    }, 0);
    
    return {
      totalScans: scans.length,
      totalSize: totalSize,
      totalSizeMB: (totalSize / (1024 * 1024)).toFixed(2)
    };
  }

  // Get scans organized by patient email
  getScansByPatient() {
    const scans = this.getAllScans();
    const patients = {};
    
    scans.forEach(scan => {
      const email = scan.userEmail;
      if (!patients[email]) {
        patients[email] = {
          email: email,
          name: scan.userName || 'Unknown',
          scans: []
        };
      }
      patients[email].scans.push(scan);
    });
    
    return patients;
  }

  // Export all files for a patient as a ZIP-like structure
  exportPatientFiles(patientEmail) {
    const scans = this.getScansByUserId(this.getUserIdByEmail(patientEmail));
    const files = [];
    
    scans.forEach(scan => {
      const fileData = this.getFileData(scan.localPath);
      if (fileData) {
        files.push({
          name: scan.fileName,
          data: fileData.data,
          type: fileData.type,
          size: fileData.size,
          scanInfo: {
            title: scan.title,
            description: scan.description,
            hospitalName: scan.hospitalName,
            scanDate: scan.scanDate,
            uploadedAt: scan.uploadedAt
          }
        });
      }
    });
    
    return files;
  }

  // Get user ID by email
  getUserIdByEmail(email) {
    const user = this.searchUserByEmail(email);
    return user ? user.uid : null;
  }

  // Download all files for a patient
  downloadPatientFiles(patientEmail) {
    const files = this.exportPatientFiles(patientEmail);
    
    files.forEach((file, index) => {
      setTimeout(() => {
        const blob = this.dataURLToBlob(file.data);
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${patientEmail}_${file.name}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }, index * 500); // Stagger downloads
    });
  }

  // Get folder structure (simulated)
  getFolderStructure() {
    const patients = this.getScansByPatient();
    const structure = {};
    
    Object.keys(patients).forEach(email => {
      const safeEmail = email.replace(/[^a-zA-Z0-9]/g, '_');
      structure[safeEmail] = {
        email: email,
        name: patients[email].name,
        fileCount: patients[email].scans.length,
        files: patients[email].scans.map(scan => ({
          name: scan.fileName,
          title: scan.title,
          uploadedAt: scan.uploadedAt,
          size: this.getFileData(scan.localPath)?.size || 0
        }))
      };
    });
    
    return structure;
  }
}

// Create global instance
window.localStorageService = new LocalStorageService();
