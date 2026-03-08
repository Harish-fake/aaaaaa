import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../../config/supabase';
import { COLORS, LOAN_STATUS } from '../../utils/constants';

export default function UserDashboard({ navigation }) {
  const [user, setUser] = useState(null);
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      
      if (authUser) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authUser.id)
          .single();

        setUser(profile);

        const { data: loansData } = await supabase
          .from('loans')
          .select('*')
          .eq('user_id', authUser.id)
          .order('created_at', { ascending: false });

        setLoans(loansData || []);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchUserData();
  };

  const handleLogout = async () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          try {
            const { error } = await supabase.auth.signOut();
            if (error) throw error;
            
            // Clear any local storage
            await AsyncStorage.clear();
            
            // Reset navigation to login
            navigation.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            });
          } catch (error) {
            console.error('Logout error:', error);
            Alert.alert('Error', 'Failed to logout. Please try again.');
          }
        },
      },
    ]);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case LOAN_STATUS.APPROVED:
        return COLORS.success;
      case LOAN_STATUS.REJECTED:
        return COLORS.error;
      case LOAN_STATUS.VERIFIED:
        return COLORS.primary;
      default:
        return COLORS.warning;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case LOAN_STATUS.PENDING:
        return '⏳ Waiting for Admin Approval';
      case LOAN_STATUS.APPROVED:
        return '✅ Loan Sanctioned';
      case LOAN_STATUS.REJECTED:
        return '❌ Loan Rejected';
      case LOAN_STATUS.PROOF_PENDING:
        return '📤 Upload Asset Proof';
      case LOAN_STATUS.PROOF_SUBMITTED:
        return '🔍 Under Officer Review';
      case LOAN_STATUS.VERIFIED:
        return '✅ Completed';
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const activeLoan = loans[0];

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.userName}>{user?.full_name || 'User'} 👋</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {activeLoan && (
        <View style={styles.loanSummaryCard}>
          <Text style={styles.cardTitle}>📊 Loan Summary</Text>
          <View style={styles.loanDetails}>
            <View style={styles.loanRow}>
              <Text style={styles.loanLabel}>Loan ID:</Text>
              <Text style={styles.loanValue}>#{activeLoan.id.substring(0, 8)}</Text>
            </View>
            <View style={styles.loanRow}>
              <Text style={styles.loanLabel}>Amount:</Text>
              <Text style={styles.loanValue}>₹{activeLoan.loan_amount?.toLocaleString()}</Text>
            </View>
            <View style={styles.loanRow}>
              <Text style={styles.loanLabel}>Purpose:</Text>
              <Text style={styles.loanValue}>{activeLoan.loan_purpose}</Text>
            </View>
            <View style={styles.loanRow}>
              <Text style={styles.loanLabel}>Status:</Text>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(activeLoan.status) }]}>
                <Text style={styles.statusText}>{getStatusText(activeLoan.status)}</Text>
              </View>
            </View>
          </View>
        </View>
      )}

      <View style={styles.actionsGrid}>
        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => navigation.navigate('ApplyLoan')}
        >
          <Text style={styles.actionIcon}>📝</Text>
          <Text style={styles.actionTitle}>Apply for Loan</Text>
          <Text style={styles.actionDescription}>Submit new loan application</Text>
        </TouchableOpacity>

        {activeLoan && activeLoan.status === LOAN_STATUS.APPROVED && (
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('UploadProof', { loanId: activeLoan.id })}
          >
            <Text style={styles.actionIcon}>📤</Text>
            <Text style={styles.actionTitle}>Upload Proof</Text>
            <Text style={styles.actionDescription}>Upload asset purchase proof</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => navigation.navigate('TrackProgress')}
        >
          <Text style={styles.actionIcon}>📈</Text>
          <Text style={styles.actionTitle}>Track Progress</Text>
          <Text style={styles.actionDescription}>View loan application status</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => navigation.navigate('Notifications')}
        >
          <Text style={styles.actionIcon}>🔔</Text>
          <Text style={styles.actionTitle}>Notifications</Text>
          <Text style={styles.actionDescription}>View all notifications</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => navigation.navigate('Settings')}
        >
          <Text style={styles.actionIcon}>⚙️</Text>
          <Text style={styles.actionTitle}>Settings</Text>
          <Text style={styles.actionDescription}>Manage your profile</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => navigation.navigate('HelpSupport')}
        >
          <Text style={styles.actionIcon}>❓</Text>
          <Text style={styles.actionTitle}>Help & Support</Text>
          <Text style={styles.actionDescription}>FAQs and contact</Text>
        </TouchableOpacity>
      </View>

      {!activeLoan && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No active loans</Text>
          <Text style={styles.emptySubtext}>Apply for a loan to get started</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 50,
    backgroundColor: COLORS.primary,
  },
  greeting: {
    fontSize: 16,
    color: COLORS.white,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  logoutButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 8,
  },
  logoutText: {
    color: COLORS.white,
    fontWeight: '600',
  },
  loanSummaryCard: {
    backgroundColor: COLORS.white,
    margin: 20,
    padding: 20,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: COLORS.text,
  },
  loanDetails: {
    gap: 12,
  },
  loanRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  loanLabel: {
    fontSize: 14,
    color: COLORS.gray,
  },
  loanValue: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 10,
  },
  actionCard: {
    width: '47%',
    backgroundColor: COLORS.white,
    padding: 20,
    margin: '1.5%',
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  actionIcon: {
    fontSize: 36,
    marginBottom: 12,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  actionDescription: {
    fontSize: 12,
    color: COLORS.gray,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.gray,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.gray,
    marginTop: 8,
  },
});
