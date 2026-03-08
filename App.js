import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './src/config/supabase';

// Import screens
import SplashScreen from './src/components/auth/SplashScreen';
import LoginScreen from './src/components/auth/LoginScreen';
import OTPScreen from './src/components/auth/OTPScreen';
import UserDashboard from './src/components/user/UserDashboard';
import AdminDashboard from './src/components/admin/AdminDashboard';
import OfficerDashboard from './src/components/officer/OfficerDashboard';
import ApplyLoanScreen from './src/components/user/ApplyLoanScreen';
import UploadProofScreen from './src/components/user/UploadProofScreen';
import TrackProgressScreen from './src/components/user/TrackProgressScreen';
import NotificationScreen from './src/components/user/NotificationScreen';
import LoanApplicationsScreen from './src/components/admin/LoanApplicationsScreen';
import VerifyProofScreen from './src/components/officer/VerifyProofScreen';
import SettingsScreen from './src/components/common/SettingsScreen';
import HelpSupportScreen from './src/components/common/HelpSupportScreen';

const Stack = createStackNavigator();

export default function App() {
  const [isReady, setIsReady] = useState(false);
  const [initialRoute, setInitialRoute] = useState('Splash');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    initializeApp();
    
    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
      }
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  const initializeApp = async () => {
    try {
      // Add a small delay for splash screen
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Check for existing authentication session
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error('Session check error:', error);
        setInitialRoute('Login');
        setIsReady(true);
        return;
      }
      
      if (session && session.user) {
        console.log('User session found, auto-logging in...');
        
        // Verify profile exists
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('role, full_name')
          .eq('id', session.user.id)
          .single();
        
        if (profile) {
          console.log('Profile found:', profile.role);
          setIsAuthenticated(true);
          setInitialRoute('Main');
        } else {
          console.log('No profile found, redirecting to login');
          setInitialRoute('Login');
        }
      } else {
        console.log('No session found, showing login');
        setInitialRoute('Login');
      }
      
      setIsReady(true);
    } catch (error) {
      console.error('App initialization failed:', error);
      setInitialRoute('Login');
      setIsReady(true);
    }
  };

  if (!isReady) {
    return <SplashScreen />;
  }

  return (
    <>
      <StatusBar style="auto" />
      <NavigationContainer>
        <Stack.Navigator 
          initialRouteName={initialRoute}
          screenOptions={{ 
            headerShown: false,
            gestureEnabled: false, // Disable back gesture to prevent going back to login
          }}
        >
          <Stack.Screen 
            name="Splash" 
            component={SplashScreen}
            options={{ gestureEnabled: false }}
          />
          <Stack.Screen 
            name="Login" 
            component={LoginScreen}
            options={{ gestureEnabled: false }}
          />
          <Stack.Screen 
            name="OTP" 
            component={OTPScreen}
            options={{ gestureEnabled: false }}
          />
          <Stack.Screen name="Main" component={MainNavigator} />
          <Stack.Screen 
            name="ApplyLoan" 
            component={ApplyLoanScreen}
            options={{ headerShown: true, title: 'Apply for Loan' }}
          />
          <Stack.Screen 
            name="UploadProof" 
            component={UploadProofScreen}
            options={{ headerShown: true, title: 'Upload Asset Proof' }}
          />
          <Stack.Screen 
            name="TrackProgress" 
            component={TrackProgressScreen}
            options={{ headerShown: true, title: 'Track Progress' }}
          />
          <Stack.Screen 
            name="Notifications" 
            component={NotificationScreen}
            options={{ headerShown: true, title: 'Notifications' }}
          />
          <Stack.Screen 
            name="LoanApplications" 
            component={LoanApplicationsScreen}
            options={{ headerShown: true, title: 'Loan Applications' }}
          />
          <Stack.Screen 
            name="VerifyProof" 
            component={VerifyProofScreen}
            options={{ headerShown: true, title: 'Verify Asset Proof' }}
          />
          <Stack.Screen 
            name="Settings" 
            component={SettingsScreen}
            options={{ headerShown: true, title: 'Settings' }}
          />
          <Stack.Screen 
            name="HelpSupport" 
            component={HelpSupportScreen}
            options={{ headerShown: true, title: 'Help & Support' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
}

// Main navigator based on user role
function MainNavigator({ route, navigation }) {
  const [userRole, setUserRole] = useState('user');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUserRole();
  }, []);

  const getUserRole = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single();
        
        setUserRole(profile?.role || 'user');
      }
    } catch (error) {
      console.error('Failed to get user role:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <SplashScreen />;
  }

  switch (userRole) {
    case 'admin':
      return <AdminDashboard navigation={navigation} />;
    case 'officer':
      return <OfficerDashboard navigation={navigation} />;
    default:
      return <UserDashboard navigation={navigation} />;
  }
}
