# 📱 Loan Utilization Tracking App

A comprehensive mobile application for tracking government loan utilization built with React Native (Expo) and Supabase.

## 🎯 Features

- **Phone OTP Authentication** with role-based access
- **Loan Application System** with comprehensive validation
- **Asset Proof Upload** with camera integration and geolocation
- **Admin Dashboard** for reviewing and managing applications  
- **Officer Verification System** for asset proof validation
- **Progress Tracking** with visual timeline
- **Offline Support** with automatic synchronization
- **Real-time Notifications**

## 🏗️ Project Structure

```
loan-tracker-app/
├── src/
│   ├── config/
│   │   └── supabase.js              # Supabase client configuration
│   ├── components/
│   │   ├── auth/                    # Authentication screens
│   │   │   ├── SplashScreen.js
│   │   │   ├── LoginScreen.js
│   │   │   └── OTPScreen.js
│   │   ├── user/                    # User/Beneficiary screens
│   │   │   ├── UserDashboard.js
│   │   │   ├── ApplyLoanScreen.js
│   │   │   ├── UploadProofScreen.js
│   │   │   ├── TrackProgressScreen.js
│   │   │   └── NotificationScreen.js
│   │   ├── admin/                   # Admin screens
│   │   │   ├── AdminDashboard.js
│   │   │   └── LoanApplicationsScreen.js
│   │   ├── officer/                 # Officer screens
│   │   │   ├── OfficerDashboard.js
│   │   │   └── VerifyProofScreen.js
│   │   └── common/                  # Shared screens
│   │       ├── SettingsScreen.js
│   │       └── HelpSupportScreen.js
│   ├── services/                    # Business logic
│   │   ├── authService.js
│   │   ├── loanService.js
│   │   ├── storageService.js
│   │   └── offlineService.js
│   └── utils/
│       └── constants.js             # App constants and colors
├── App.js                           # Main app entry point
├── package.json                     # Dependencies
└── app.json                         # Expo configuration
```

## 🚀 Quick Start

### 1. Install Dependencies

```powershell
cd d:\SIH\app\loan-tracker-app
npm install
```

### 2. Setup Supabase

1. Create a Supabase project at https://supabase.com
2. Run the SQL schema (see `SUPABASE_SCHEMA.sql` section below)
3. Enable Phone authentication in Supabase Dashboard
4. Create a storage bucket named `asset-proofs`

### 3. Configure Environment

Create `.env` file in the root directory:

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4. Copy Component Files

**Important:** All component code is provided in the `complete-implementation-step4.md` file. You need to:

1. Open `complete-implementation-step4.md`
2. Copy each component's code
3. Create the corresponding `.js` file in the correct directory
4. Paste the code

**Example:**
- Find "### src/components/auth/LoginScreen.js" in the markdown
- Copy the JavaScript code
- Create `src/components/auth/LoginScreen.js`
- Paste the code

Repeat for all components listed in the structure above.

### 5. Start Development Server

```powershell
npx expo start
```

Then:
- Press `a` for Android
- Press `i` for iOS  
- Press `w` for web
- Scan QR code with Expo Go app on your phone

## 📊 Database Schema

Run this SQL in your Supabase SQL Editor:

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table (user information)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  phone TEXT UNIQUE NOT NULL,
  full_name TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin', 'officer')),
  address TEXT,
  aadhaar TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Loans table
CREATE TABLE loans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT NOT NULL,
  aadhaar TEXT NOT NULL,
  loan_amount DECIMAL(12,2) NOT NULL CHECK (loan_amount > 0),
  loan_purpose TEXT NOT NULL,
  bank_name TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'proof_uploaded', 'completed')),
  admin_id UUID REFERENCES profiles(id),
  approved_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Asset proofs table
CREATE TABLE asset_proofs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  loan_id UUID REFERENCES loans(id) ON DELETE CASCADE NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT,
  latitude DECIMAL(10,8),
  longitude DECIMAL(11,8),
  address TEXT,
  ai_verification_status TEXT DEFAULT 'pending',
  officer_verification_status TEXT DEFAULT 'pending' CHECK (officer_verification_status IN ('pending', 'approved', 'rejected')),
  officer_id UUID REFERENCES profiles(id),
  officer_notes TEXT,
  verified_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Notifications table
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL,
  data JSONB,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for better performance
CREATE INDEX idx_loans_user_id ON loans(user_id);
CREATE INDEX idx_loans_status ON loans(status);
CREATE INDEX idx_asset_proofs_loan_id ON asset_proofs(loan_id);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(read);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE loans ENABLE ROW LEVEL SECURITY;
ALTER TABLE asset_proofs ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view own profile" 
  ON profiles FOR SELECT 
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" 
  ON profiles FOR UPDATE 
  USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" 
  ON profiles FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role IN ('admin', 'officer')
    )
  );

-- RLS Policies for loans
CREATE POLICY "Users can view own loans" 
  ON loans FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create loans" 
  ON loans FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins and officers can view all loans" 
  ON loans FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role IN ('admin', 'officer')
    )
  );

CREATE POLICY "Admins can update loans" 
  ON loans FOR UPDATE 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- RLS Policies for asset_proofs
CREATE POLICY "Users can view own asset proofs" 
  ON asset_proofs FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM loans 
      WHERE loans.id = asset_proofs.loan_id 
      AND loans.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create asset proofs" 
  ON asset_proofs FOR INSERT 
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM loans 
      WHERE loans.id = loan_id 
      AND loans.user_id = auth.uid()
    )
  );

CREATE POLICY "Officers can view all asset proofs" 
  ON asset_proofs FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role IN ('officer', 'admin')
    )
  );

CREATE POLICY "Officers can update asset proofs" 
  ON asset_proofs FOR UPDATE 
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role IN ('officer', 'admin')
    )
  );

-- RLS Policies for notifications
CREATE POLICY "Users can view own notifications" 
  ON notifications FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications" 
  ON notifications FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "System can create notifications" 
  ON notifications FOR INSERT 
  WITH CHECK (true);

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for auto-updating timestamps
CREATE TRIGGER update_profiles_updated_at 
  BEFORE UPDATE ON profiles 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_loans_updated_at 
  BEFORE UPDATE ON loans 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

## 🔐 Storage Setup

1. Go to Supabase Dashboard > Storage
2. Create new bucket: `asset-proofs`
3. Make it public
4. Set policies:

```sql
-- Storage policies
CREATE POLICY "Users can upload proofs" 
  ON storage.objects FOR INSERT 
  WITH CHECK (
    bucket_id = 'asset-proofs' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Anyone can view proofs" 
  ON storage.objects FOR SELECT 
  USING (bucket_id = 'asset-proofs');

CREATE POLICY "Users can delete own proofs" 
  ON storage.objects FOR DELETE 
  USING (
    bucket_id = 'asset-proofs' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );
```

## 🧪 Testing

### Test Accounts

Create test users with different roles:

1. **User/Beneficiary:**
   - Phone: +91 9876543210
   - Role: user

2. **Admin:**
   - Phone: +91 9876543211
   - Role: admin

3. **Officer:**
   - Phone: +91 9876543212
   - Role: officer

Update roles in Supabase:
```sql
UPDATE profiles SET role = 'admin' WHERE phone = '+919876543211';
UPDATE profiles SET role = 'officer' WHERE phone = '+919876543212';
```

### Test Flow

1. **User Journey:**
   - Register → Apply for Loan → Upload Asset Proof → Track Progress

2. **Admin Journey:**
   - Login → Review Applications → Approve/Reject Loans

3. **Officer Journey:**
   - Login → View Pending Proofs → Verify Asset Proofs

## 📱 Building for Production

### Android

```powershell
# Configure build
npx eas build:configure

# Build APK
npx eas build --platform android --profile preview

# Build AAB (for Play Store)
npx eas build --platform android --profile production
```

### iOS

```powershell
# Build for iOS
npx eas build --platform ios
```

## 🛠️ Troubleshooting

### Common Issues

1. **"Module not found" errors:**
   ```powershell
   rm -rf node_modules
   npm install
   npx expo start --clear
   ```

2. **Supabase connection issues:**
   - Check `.env` file exists and has correct values
   - Verify Supabase project is active
   - Check API keys are valid

3. **Camera/Location not working:**
   - Test on a real device (not simulator)
   - Grant permissions in device settings
   - Check expo permissions in app.json

4. **Build failures:**
   - Update all dependencies: `npm update`
   - Clear cache: `npx expo start --clear`
   - Check React Native version compatibility

## 📚 Tech Stack

- **Framework:** React Native (Expo)
- **Navigation:** React Navigation 6
- **Backend:** Supabase (PostgreSQL + Auth + Storage)
- **State Management:** React Hooks
- **Storage:** AsyncStorage (offline support)
- **Maps:** Expo Location
- **Camera:** Expo Image Picker
- **Icons:** Expo Vector Icons

## 🤝 Contributing

We welcome contributions from the community! Please read our [Contributing Guidelines](CONTRIBUTING.md) for details on:

- How to set up your development environment
- Our code style and conventions
- How to submit pull requests
- How to report issues

Quick steps:
1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

For detailed guidelines, see [CONTRIBUTING.md](CONTRIBUTING.md).

## 📄 License

This project is licensed under the MIT License.

## 👥 Authors

- Ministry of Rural Development
- Smart India Hackathon 2024 Team

## 🙏 Acknowledgments

- Expo team for the amazing framework
- Supabase for backend services
- React Native community

---

**Need help?** Check `IMPLEMENTATION_GUIDE.md` or create an issue in the repository.
