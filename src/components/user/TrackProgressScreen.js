import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { supabase } from '../../config/supabase';
import { COLORS, LOAN_STATUS } from '../../utils/constants';

export default function TrackProgressScreen() {
  const [loan, setLoan] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLoanProgress();
  }, []);

  const fetchLoanProgress = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { data } = await supabase
        .from('loans')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      setLoan(data);
    } catch (error) {
      console.error('Error fetching loan progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const getProgressSteps = () => {
    if (!loan) return [];

    const steps = [
      { label: 'Applied', status: 'completed', icon: '📝' },
      { label: 'Admin Review', status: loan.status === LOAN_STATUS.PENDING ? 'active' : 'completed', icon: '👑' },
      { label: 'Approved', status: [LOAN_STATUS.APPROVED, LOAN_STATUS.PROOF_PENDING, LOAN_STATUS.PROOF_SUBMITTED, LOAN_STATUS.VERIFIED].includes(loan.status) ? 'completed' : loan.status === LOAN_STATUS.REJECTED ? 'rejected' : 'pending', icon: '✅' },
      { label: 'Disbursed', status: [LOAN_STATUS.APPROVED, LOAN_STATUS.PROOF_PENDING, LOAN_STATUS.PROOF_SUBMITTED, LOAN_STATUS.VERIFIED].includes(loan.status) ? 'completed' : 'pending', icon: '💰' },
      { label: 'Proof Uploaded', status: [LOAN_STATUS.PROOF_SUBMITTED, LOAN_STATUS.VERIFIED].includes(loan.status) ? 'completed' : loan.status === LOAN_STATUS.APPROVED ? 'active' : 'pending', icon: '📤' },
      { label: 'Officer Verified', status: loan.status === LOAN_STATUS.VERIFIED ? 'completed' : [LOAN_STATUS.PROOF_SUBMITTED].includes(loan.status) ? 'active' : 'pending', icon: '🧑‍💼' },
      { label: 'Completed', status: loan.status === LOAN_STATUS.VERIFIED ? 'completed' : 'pending', icon: '🎉' },
    ];

    return steps;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return COLORS.success;
      case 'active':
        return COLORS.primary;
      case 'rejected':
        return COLORS.error;
      default:
        return COLORS.gray;
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!loan) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No loan applications found</Text>
      </View>
    );
  }

  const steps = getProgressSteps();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Track Your Loan Progress</Text>
        <View style={styles.loanCard}>
          <Text style={styles.loanId}>Loan ID: #{loan.id.substring(0, 8)}</Text>
          <Text style={styles.loanAmount}>₹{loan.loan_amount?.toLocaleString()}</Text>
          <Text style={styles.loanPurpose}>{loan.loan_purpose}</Text>
        </View>
      </View>

      <View style={styles.timeline}>
        {steps.map((step, index) => (
          <View key={index} style={styles.timelineItem}>
            <View style={styles.timelineIndicator}>
              <View
                style={[
                  styles.timelineDot,
                  { backgroundColor: getStatusColor(step.status) },
                ]}
              >
                <Text style={styles.timelineIcon}>{step.icon}</Text>
              </View>
              {index < steps.length - 1 && (
                <View
                  style={[
                    styles.timelineLine,
                    { backgroundColor: step.status === 'completed' ? COLORS.success : COLORS.border },
                  ]}
                />
              )}
            </View>
            <View style={styles.timelineContent}>
              <Text style={[styles.stepLabel, step.status === 'active' && styles.stepLabelActive]}>
                {step.label}
              </Text>
              <Text style={styles.stepStatus}>
                {step.status === 'completed' && '✓ Completed'}
                {step.status === 'active' && '⏳ In Progress'}
                {step.status === 'rejected' && '❌ Rejected'}
                {step.status === 'pending' && '○ Pending'}
              </Text>
            </View>
          </View>
        ))}
      </View>

      {loan.status === LOAN_STATUS.REJECTED && (
        <View style={styles.rejectionBox}>
          <Text style={styles.rejectionTitle}>❌ Loan Rejected</Text>
          <Text style={styles.rejectionText}>
            Your loan application was not approved. Please contact support for more details.
          </Text>
        </View>
      )}

      {loan.status === LOAN_STATUS.VERIFIED && (
        <View style={styles.successBox}>
          <Text style={styles.successTitle}>🎉 Congratulations!</Text>
          <Text style={styles.successText}>
            Your loan has been successfully verified and completed.
          </Text>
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.gray,
  },
  header: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16,
  },
  loanCard: {
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 12,
  },
  loanId: {
    color: COLORS.white,
    fontSize: 14,
    marginBottom: 4,
  },
  loanAmount: {
    color: COLORS.white,
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  loanPurpose: {
    color: COLORS.white,
    fontSize: 16,
  },
  timeline: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  timelineIndicator: {
    alignItems: 'center',
    marginRight: 16,
  },
  timelineDot: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timelineIcon: {
    fontSize: 24,
  },
  timelineLine: {
    width: 3,
    flex: 1,
    marginVertical: 4,
  },
  timelineContent: {
    flex: 1,
    paddingVertical: 8,
  },
  stepLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  stepLabelActive: {
    color: COLORS.primary,
  },
  stepStatus: {
    fontSize: 14,
    color: COLORS.gray,
  },
  rejectionBox: {
    backgroundColor: '#FFEBEE',
    padding: 16,
    margin: 20,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.error,
  },
  rejectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.error,
    marginBottom: 8,
  },
  rejectionText: {
    fontSize: 14,
    color: COLORS.text,
  },
  successBox: {
    backgroundColor: '#E8F5E9',
    padding: 16,
    margin: 20,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.success,
  },
  successTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.success,
    marginBottom: 8,
  },
  successText: {
    fontSize: 14,
    color: COLORS.text,
  },
});
