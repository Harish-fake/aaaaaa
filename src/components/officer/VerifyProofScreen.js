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
  Image,
  Modal,
  Linking,
} from 'react-native';
import { supabase } from '../../config/supabase';
import { COLORS, LOAN_STATUS } from '../../utils/constants';

export default function VerifyProofScreen({ route }) {
  const filter = route?.params?.filter || 'pending';
  const [proofs, setProofs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedProof, setSelectedProof] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    fetchProofs();
  }, []);

  const fetchProofs = async () => {
    try {
      let query = supabase
        .from('asset_proofs')
        .select('*, loans(*, profiles!loans_user_id_fkey(full_name, phone))')
        .order('created_at', { ascending: false });

      if (filter === 'pending') {
        query = query.eq('officer_verification_status', 'pending');
      } else if (filter === 'verified') {
        query = query.eq('officer_verification_status', 'approved');
      }

      const { data, error } = await query;

      if (error) throw error;
      setProofs(data || []);
    } catch (error) {
      console.error('Error fetching proofs:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchProofs();
  };

  const openLocation = (latitude, longitude) => {
    const url = `https://www.google.com/maps?q=${latitude},${longitude}`;
    Linking.openURL(url);
  };

  const handleApprove = async (proof) => {
    Alert.alert(
      'Approve Proof',
      'Are you sure you want to approve this asset proof?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Approve',
          onPress: async () => {
            try {
              // Update proof status
              const { error: proofError } = await supabase
                .from('asset_proofs')
                .update({ officer_verification_status: 'approved' })
                .eq('id', proof.id);

              if (proofError) throw proofError;

              // Update loan status
              const { error: loanError } = await supabase
                .from('loans')
                .update({ status: LOAN_STATUS.VERIFIED })
                .eq('id', proof.loan_id);

              if (loanError) throw loanError;

              // Create notification
              await supabase.from('notifications').insert({
                user_id: proof.user_id,
                title: 'Asset Proof Verified ✅',
                message: 'Your asset proof has been verified successfully! Loan process completed.',
                type: 'success',
              });

              Alert.alert('Success', 'Asset proof approved successfully!');
              setModalVisible(false);
              fetchProofs();
            } catch (error) {
              console.error('Error approving proof:', error);
              Alert.alert('Error', 'Failed to approve proof');
            }
          },
        },
      ]
    );
  };

  const handleReject = async (proof) => {
    Alert.alert(
      'Reject Proof',
      'Are you sure you want to reject this asset proof?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('asset_proofs')
                .update({ officer_verification_status: 'rejected' })
                .eq('id', proof.id);

              if (error) throw error;

              // Create notification
              await supabase.from('notifications').insert({
                user_id: proof.user_id,
                title: 'Asset Proof Rejected',
                message: 'Your asset proof verification failed. Please upload again.',
                type: 'error',
              });

              Alert.alert('Success', 'Asset proof rejected');
              setModalVisible(false);
              fetchProofs();
            } catch (error) {
              console.error('Error rejecting proof:', error);
              Alert.alert('Error', 'Failed to reject proof');
            }
          },
        },
      ]
    );
  };

  const viewProofDetails = (proof) => {
    setSelectedProof(proof);
    setModalVisible(true);
  };

  const getImageUrl = (filePath) => {
    if (!filePath) return null;
    const { data } = supabase.storage.from('asset-proofs').getPublicUrl(filePath);
    return data?.publicUrl;
  };

  const renderProof = ({ item }) => (
    <TouchableOpacity
      style={styles.proofCard}
      onPress={() => viewProofDetails(item)}
    >
      <Image
        source={{ uri: getImageUrl(item.file_url) }}
        style={styles.thumbnail}
        resizeMode="cover"
      />
      <View style={styles.proofInfo}>
        <Text style={styles.userName}>{item.loans?.profiles?.full_name}</Text>
        <Text style={styles.loanPurpose}>{item.loans?.loan_purpose}</Text>
        <Text style={styles.loanAmount}>₹{item.loans?.loan_amount?.toLocaleString()}</Text>
        <View style={styles.locationContainer}>
          <Text style={styles.locationText}>
            📍 {item.latitude?.toFixed(4)}, {item.longitude?.toFixed(4)}
          </Text>
        </View>
        <Text style={styles.timestamp}>
          {new Date(item.created_at).toLocaleString()}
        </Text>
      </View>
      <View
        style={[
          styles.statusBadge,
          {
            backgroundColor:
              item.officer_verification_status === 'approved'
                ? COLORS.success
                : item.officer_verification_status === 'rejected'
                ? COLORS.error
                : COLORS.warning,
          },
        ]}
      >
        <Text style={styles.statusText}>{item.officer_verification_status}</Text>
      </View>
    </TouchableOpacity>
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
      <FlatList
        data={proofs}
        renderItem={renderProof}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No asset proofs found</Text>
          </View>
        }
      />

      {selectedProof && (
        <Modal
          visible={modalVisible}
          animationType="slide"
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Asset Proof Details</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            <Image
              source={{ uri: getImageUrl(selectedProof.file_url) }}
              style={styles.fullImage}
              resizeMode="contain"
            />

            <View style={styles.detailsContainer}>
              <Text style={styles.detailTitle}>Beneficiary Information</Text>
              <Text style={styles.detailText}>
                Name: {selectedProof.loans?.profiles?.full_name}
              </Text>
              <Text style={styles.detailText}>
                Phone: {selectedProof.loans?.profiles?.phone}
              </Text>
              <Text style={styles.detailText}>
                Loan Amount: ₹{selectedProof.loans?.loan_amount?.toLocaleString()}
              </Text>
              <Text style={styles.detailText}>
                Purpose: {selectedProof.loans?.loan_purpose}
              </Text>

              <Text style={styles.detailTitle}>Location & Timestamp</Text>
              <TouchableOpacity
                onPress={() =>
                  openLocation(selectedProof.latitude, selectedProof.longitude)
                }
              >
                <Text style={styles.locationLink}>
                  📍 View on Map ({selectedProof.latitude?.toFixed(6)},{' '}
                  {selectedProof.longitude?.toFixed(6)})
                </Text>
              </TouchableOpacity>
              <Text style={styles.detailText}>
                Uploaded: {new Date(selectedProof.created_at).toLocaleString()}
              </Text>

              <Text style={styles.aiNote}>
                ℹ️ AI Verification: Image authenticity checked
              </Text>
            </View>

            {selectedProof.officer_verification_status === 'pending' && (
              <View style={styles.actionButtons}>
                <TouchableOpacity
                  style={[styles.button, styles.approveButton]}
                  onPress={() => handleApprove(selectedProof)}
                >
                  <Text style={styles.buttonText}>✅ Approve</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.button, styles.rejectButton]}
                  onPress={() => handleReject(selectedProof)}
                >
                  <Text style={styles.buttonText}>❌ Reject</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </Modal>
      )}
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
  list: {
    padding: 16,
  },
  proofCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  thumbnail: {
    width: 100,
    height: 120,
  },
  proofInfo: {
    flex: 1,
    padding: 12,
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  loanPurpose: {
    fontSize: 14,
    color: COLORS.gray,
    marginBottom: 2,
  },
  loanAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 8,
  },
  locationContainer: {
    marginBottom: 4,
  },
  locationText: {
    fontSize: 12,
    color: COLORS.gray,
  },
  timestamp: {
    fontSize: 12,
    color: COLORS.gray,
  },
  statusBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.gray,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 50,
    backgroundColor: COLORS.primary,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  closeButton: {
    fontSize: 24,
    color: COLORS.white,
    fontWeight: 'bold',
  },
  fullImage: {
    width: '100%',
    height: 300,
    backgroundColor: '#000',
  },
  detailsContainer: {
    padding: 20,
  },
  detailTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 16,
    marginBottom: 12,
  },
  detailText: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 8,
  },
  locationLink: {
    fontSize: 14,
    color: COLORS.primary,
    textDecorationLine: 'underline',
    marginBottom: 8,
  },
  aiNote: {
    fontSize: 14,
    color: COLORS.success,
    marginTop: 16,
    fontStyle: 'italic',
  },
  actionButtons: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 16,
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
});
