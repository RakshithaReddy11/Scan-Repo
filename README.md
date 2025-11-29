# Scan Repo

A medical scan management system designed for hospitals and patients to securely store, manage, and access medical scans.

## Features

- **User Authentication**: Secure login and registration system
- **Role-based Access**: Separate dashboards for patients and doctors
- **Local File Storage**: Files stored locally to avoid cloud storage costs
- **Scan Management**: Upload, view, and download medical scans
- **Search Functionality**: Doctors can search for patient scans by email
- **Responsive Design**: Works on desktop and mobile devices

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Authentication**: Firebase Authentication
- **Database**: Firebase Firestore
- **File Storage**: Local Storage (Browser-based)
- **Framework**: AngularJS 1.8.2
- **Styling**: Custom CSS with Google Fonts

## Setup Instructions

### Prerequisites

- A modern web browser (Chrome, Firefox, Safari, Edge)
- Python 3.x (for local development server)
- Firebase project with Authentication and Firestore enabled

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd scan-repo
   ```

2. **Configure Firebase**
   - Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
   - Enable Authentication and Firestore Database
   - Copy your Firebase configuration to `frontend/js/config.js`

3. **Start the development server**
   ```bash
   # Using Python
   cd frontend
   python -m http.server 8000
   
   # Or using Node.js (if you have it installed)
   npm start
   ```

4. **Access the application**
   - Open your browser and go to `http://localhost:8000`
   - Register a new account or login with existing credentials

## Configuration

### Firebase Setup

1. Create a new Firebase project
2. Enable Authentication (Email/Password)
3. Enable Firestore Database
4. Update `frontend/js/config.js` with your Firebase configuration:

```javascript
const CONFIG = {
  firebase: {
    apiKey: "your-api-key",
    authDomain: "your-project.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "your-sender-id",
    appId: "your-app-id"
  }
  // ... other configuration
};
```

### Local Storage Configuration

The application uses browser's localStorage for file storage. You can modify storage settings in `frontend/js/config.js`:

```javascript
localStorage: {
  scansKey: 'scanrepo_scans',
  usersKey: 'scanrepo_users',
  maxFileSize: 10 * 1024 * 1024, // 10MB
  allowedFileTypes: ['.jpg', '.jpeg', '.png', '.pdf']
}
```

## Usage

### For Patients

1. **Register/Login**: Create an account or login
2. **Upload Scans**: Use the dashboard to upload medical scans
3. **View History**: Access all your uploaded scans
4. **Profile Management**: View and update your profile information

### For Doctors

1. **Login**: Use your doctor account credentials
2. **Search Patients**: Enter patient email to search for their scans
3. **View Scans**: Browse through patient's medical scan history
4. **Download Files**: Download scans for offline viewing

## File Structure

```
scan-repo/
├── frontend/
│   ├── css/
│   │   ├── style.css          # Login/Registration styles
│   │   ├── dashboard.css      # Dashboard styles
│   │   └── doctor.css         # Doctor dashboard styles
│   ├── js/
│   │   ├── config.js          # Configuration file
│   │   ├── firebase-config.js # Firebase initialization
│   │   ├── local-storage-service.js # Local storage service
│   │   ├── auth.js            # Authentication logic
│   │   ├── dashboard.js       # Dashboard functionality
│   │   ├── doctor.js          # Doctor dashboard logic
│   │   └── profile.js         # Profile management
│   ├── *.html                 # HTML pages
│   └── background_image.png   # Background image
├── package.json               # Dependencies
├── .gitignore                # Git ignore rules
└── README.md                 # This file
```

## Security Considerations

- Firebase API keys are stored in `config.js` (should be moved to environment variables in production)
- Files are stored in browser's localStorage (limited by browser storage limits)
- User authentication is handled by Firebase
- All user data is encrypted in transit

## Browser Compatibility

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Limitations

- Files are stored locally in browser storage (limited capacity)
- No cloud backup of files
- Single-device access (files not synced across devices)
- No file sharing between users

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions, please open an issue in the GitHub repository.

## Changelog

### Version 1.0.0
- Initial release
- User authentication system
- Local file storage implementation
- Patient and doctor dashboards
- Scan upload and management
- Search functionality for doctors


