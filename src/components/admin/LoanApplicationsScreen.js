import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
  TextInput,
} from 'react-native';
import { supabase } from '../../config/supabase';
import { COLORS, LOAN_STATUS } from '../../utils/constants';

export default function LoanApplicationsScreen({ route }) {
  const filter = route?.params?.filter || 'all';
  const [loans, setLoans] = useState([]);
  const [filteredLoans, setFilteredLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState(filter);

  useEffect(() => {
    fetchLoans();
  }, []);

  useEffect(() => {
    filterLoans();
  }, [selectedFilter, searchQuery, loans]);

  const fetchLoans = async () => {
    try {
      const { data, error } = await supabase
        .from('loans')
        .select('*, profiles!loans_user_id_fkey(full_name, phone)')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setLoans(data || []);
    } catch (error) {
      console.error('Error fetching loans:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const filterLoans = () => {
    let filtered = [...loans];

    if (selectedFilter === 'pending') {
      filtered = filtered.filter(l => l.status === LOAN_STATUS.PENDING);
    } else if (selectedFilter === 'approved') {
      filtered = filtered.filter(l => [LOAN_STATUS.APPROVED, LOAN_STATUS.PROOF_PENDING, LOAN_STATUS.PROOF_SUBMITTED, LOAN_STATUS.VERIFIED].includes(l.status));
    } else if (selectedFilter === 'rejected') {
      filtered = filtered.filter(l => l.status === LOAN_STATUS.REJECTED);
    }

    if (searchQuery) {
      filtered = filtered.filter(l =>
        l.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.loan_purpose?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.id?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredLoans(filtered);
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchLoans();
  };

  const handleApprove = async (loan) => {
    Alert.alert(
      'Approve Loan',
      `Are you sure you want to approve loan for ${loan.full_name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Approve',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('loans')
                .update({ status: LOAN_STATUS.APPROVED })
                .eq('id', loan.id);

              if (error) throw error;

              // Create notification
              await supabase.from('notifications').insert({
                user_id: loan.user_id,
                title: 'Loan Approved! ✅',
                message: `Your loan application for ₹${loan.loan_amount} has been approved. You can now upload asset proof.`,
                type: 'success',
              });

              Alert.alert('Success', 'Loan approved successfully!');
              fetchLoans();
            } catch (error) {
              console.error('Error approving loan:', error);
              Alert.alert('Error', 'Failed to approve loan');
            }
          },
        },
      ]
    );
  };

  const handleReject = async (loan) => {
    Alert.alert(
      'Reject Loan',
      `Are you sure you want to reject loan for ${loan.full_name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('loans')
                .update({ status: LOAN_STATUS.REJECTED })
                .eq('id', loan.id);

              if (error) throw error;

              // Create notification
              await supabase.from('notifications').insert({
                user_id: loan.user_id,
                title: 'Loan Rejected',
                message: `Your loan application for ₹${loan.loan_amount} has been rejected.`,
                type: 'error',
              });

              Alert.alert('Success', 'Loan rejected');
              fetchLoans();
            } catch (error) {
              console.error('Error rejecting loan:', error);
              Alert.alert('Error', 'Failed to reject loan');
            }
          },
        },
      ]
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case LOAN_STATUS.APPROVED:
      case LOAN_STATUS.VERIFIED:
        return COLORS.success;
      case LOAN_STATUS.REJECTED:
        return COLORS.error;
      case LOAN_STATUS.PROOF_SUBMITTED:
        return COLORS.primary;
      default:
        return COLORS.warning;
    }
  };

  const renderLoan = ({ item }) => (
    <View style={styles.loanCard}>
      <View style={styles.loanHeader}>
        <View style={styles.loanInfo}>
          <Text style={styles.loanName}>{item.full_name}</Text>
          <Text style={styles.loanId}>ID: #{item.id.substring(0, 8)}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>

      <View style={styles.loanDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Amount:</Text>
          <Text style={styles.detailValue}>₹{item.loan_amount?.toLocaleString()}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Purpose:</Text>
          <Text style={styles.detailValue}>{item.loan_purpose}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Bank:</Text>
          <Text style={styles.detailValue}>{item.bank_name}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Applied:</Text>
          <Text style={styles.detailValue}>
            {new Date(item.created_at).toLocaleDateString()}
          </Text>
        </View>
      </View>

      {item.status === LOAN_STATUS.PENDING && (
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.button, styles.approveButton]}
            onPress={() => handleApprove(item)}
          >
            <Text style={styles.buttonText}>✅ Approve</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.rejectButton]}
            onPress={() => handleReject(item)}
          >
            <Text style={styles.buttonText}>❌ Reject</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name, purpose, or ID..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, selectedFilter === 'all' && styles.filterButtonActive]}
          onPress={() => setSelectedFilter('all')}
        >
          <Text style={[styles.filterText, selectedFilter === 'all' && styles.filterTextActive]}>
            All
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, selectedFilter === 'pending' && styles.filterButtonActive]}
          onPress={() => setSelectedFilter('pending')}
        >
          <Text style={[styles.filterText, selectedFilter === 'pending' && styles.filterTextActive]}>
            Pending
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, selectedFilter === 'approved' && styles.filterButtonActive]}
          onPress={() => setSelectedFilter('approved')}
        >
          <Text style={[styles.filterText, selectedFilter === 'approved' && styles.filterTextActive]}>
            Approved
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, selectedFilter === 'rejected' && styles.filterButtonActive]}
          onPress={() => setSelectedFilter('rejected')}
        >
          <Text style={[styles.filterText, selectedFilter === 'rejected' && styles.filterTextActive]}>
            Rejected
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredLoans}
        renderItem={renderLoan}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No loan applications found</Text>
          </View>
        }
      />
    </View>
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
  },
  searchContainer: {
    padding: 16,
    backgroundColor: COLORS.white,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  filterContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: COLORS.white,
    gap: 8,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  filterTextActive: {
    color: COLORS.white,
  },
  list: {
    padding: 16,
  },
  loanCard: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  loanHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  loanInfo: {
    flex: 1,
  },
  loanName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  loanId: {
    fontSize: 12,
    color: COLORS.gray,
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
    textTransform: 'capitalize',
  },
  loanDetails: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: COLORS.gray,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  approveButton: {
    backgroundColor: COLORS.success,
  },
  rejectButton: {
    backgroundColor: COLORS.error,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.gray,
  },
});
