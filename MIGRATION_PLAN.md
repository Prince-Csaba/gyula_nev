# 🔥 Central User Management Migration Plan

## **🎯 Overview**
Moving from app-specific user management to a centralized cross-app user system.

## **📋 Migration Steps**

### **Step 1: Create Central User Firebase Project**
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create new project: `csaba-bolyai-users`
3. Enable **Authentication** > Sign-in method > Google
4. Enable **Firestore Database**
5. Set Firestore rules:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own profile
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Super admins can read all users (for admin panel)
    match /users/{userId} {
      allow read: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'super_admin';
    }
  }
}
```

### **Step 2: Update Environment Variables**
Copy from `.env.local.example` and add the central user Firebase config:
```env
# Central User Firebase Project (NEW)
NEXT_PUBLIC_CENTRAL_USER_API_KEY=...
NEXT_PUBLIC_CENTRAL_USER_AUTH_DOMAIN=csaba-bolyai-users.firebaseapp.com  
NEXT_PUBLIC_CENTRAL_USER_PROJECT_ID=csaba-bolyai-users
# ... etc

# Keep existing app-specific variables (tatai-patara-2026)  
NEXT_PUBLIC_FIREBASE_PROJECT_ID=tatai-patara-2026
# ... etc
```

### **Step 3: Update Import Statements**
Replace in your components:
```javascript
// OLD
import { useAuth } from '../contexts/AuthContext';
import { db } from '../lib/firebase';

// NEW 
import { useAuth } from '../contexts/CentralAuthContext';
import { appDB, centralDB } from '../lib/firebase-config';
```

### **Step 4: Database Structure**

#### **Central User Database** (`csaba-bolyai-users`)
```
📁 users/
  📄 {userId}/
    - uid: string
    - email: string  
    - displayName: string
    - photoURL: string
    - role: 'user' | 'admin' | 'super_admin'
    - createdAt: timestamp
    - lastLoginAt: timestamp
    - appPermissions: {
        'tatai-patara-2026': {
          hasAccess: boolean
          isAdmin: boolean  
          grantedAt: timestamp
          appName: string
        },
        'future-app-2': { ... }
      }
    - preferences: {
        language: string
        theme: string  
        difficulty: string
      }
```

#### **App-Specific Database** (`tatai-patara-2026`)
```
📁 app_users/ (synced from central)
  📄 {userId}/
    - uid: string
    - email: string
    - displayName: string  
    - hasAccess: boolean
    - isAdmin: boolean
    - difficulty: string
    - lastSyncAt: timestamp

📁 programs/ (existing)
📁 locations/ (existing)
```

### **Step 5: User Roles & Permissions**

#### **Role Hierarchy:**
- **`user`**: Basic access to apps they're granted
- **`admin`**: Admin access to specific apps  
- **`super_admin`**: Admin access to ALL apps + user management

#### **App Permissions:**
Each user has `appPermissions` object:
```javascript
appPermissions: {
  'tatai-patara-2026': {
    hasAccess: true,     // Can use the app
    isAdmin: false,      // Admin privileges in this app
    grantedAt: timestamp,
    appName: 'Tatai Patara 2026'
  }
}
```

### **Step 6: Migration Script** (Optional)
If you have existing users to migrate:
```javascript
// Run this once to migrate existing users
const migrateExistingUsers = async () => {
  // 1. Export users from tatai-patara-2026  
  // 2. Import to central csaba-bolyai-users
  // 3. Add appPermissions for tatai-patara-2026
};
```

## **🔧 Usage in Future Apps**

For each new app:

1. **Import central auth:**
```javascript
import { useAuth } from '@shared/contexts/CentralAuthContext';
```

2. **Set APP_ID in AuthContext:**
```javascript
const APP_ID = 'my-new-app-2026';
const APP_NAME = 'My New App 2026';
```

3. **Check permissions:**
```javascript  
const { hasAppAccess, isAdmin } = useAuth();
if (!hasAppAccess()) return <NoAccessPage />;
```

## **✅ Benefits**
- ✅ **Single Sign-On** across all your apps
- ✅ **Centralized user management**  
- ✅ **Granular app permissions**
- ✅ **Consistent user experience**
- ✅ **Easy to add new apps**
- ✅ **Admin can manage user access**

## **🚀 Next Steps**
1. Create central Firebase project
2. Update `.env.local` with new config
3. Test authentication with new system
4. Update admin pages to use `CentralAuthContext`
5. Deploy and test across environments