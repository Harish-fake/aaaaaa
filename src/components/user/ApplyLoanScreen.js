import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { supabase } from '../../config/supabase';
import { COLORS, LOAN_STATUS } from '../../utils/constants';

export default function ApplyLoanScreen({ navigation }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    mobile_number: '',
    address: '',
    aadhaar_number: '',
    loan_amount: '',
    loan_purpose: '',
    bank_name: '',
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    const { full_name, mobile_number, address, aadhaar_number, loan_amount, loan_purpose, bank_name } = formData;
    
    if (!full_name || !mobile_number || !address || !aadhaar_number || !loan_amount || !loan_purpose || !bank_name) {
      Alert.alert('Error', 'Please fill all fields');
      return false;
    }

    if (!/^[6-9]\d{9}$/.test(mobile_number)) {
      Alert.alert('Error', 'Please enter a valid 10-digit mobile number');
      return false;
    }

    if (!/^\d{12}$/.test(aadhaar_number.replace(/\s/g, ''))) {
      Alert.alert('Error', 'Please enter a valid 12-digit Aadhaar number');
      return false;
    }

    if (isNaN(loan_amount) || parseFloat(loan_amount) <= 0) {
      Alert.alert('Error', 'Please enter a valid loan amount');
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        Alert.alert('Error', 'Please login to apply for loan');
        return;
      }

      const { data, error } = await supabase.from('loans').insert({
        user_id: user.id,
        full_name: formData.full_name,
        mobile_number: formData.mobile_number,
        address: formData.address,
        aadhaar_number: formData.aadhaar_number,
        loan_amount: parseFloat(formData.loan_amount),
        loan_purpose: formData.loan_purpose,
        bank_name: formData.bank_name,
        status: LOAN_STATUS.PENDING,
      });

      if (error) throw error;

      // Create notification
      await supabase.from('notifications').insert({
        user_id: user.id,
        title: 'Loan Application Submitted',
        message: `Your loan application for ₹${formData.loan_amount} has been submitted successfully.`,
        type: 'info',
      });

      Alert.alert(
        'Success',
        'Loan application submitted successfully! Waiting for admin approval.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      console.error('Error submitting loan:', error);
      Alert.alert('Error', 'Failed to submit loan application. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.form}>
        <Text style={styles.title}>Apply for Loan</Text>
        <Text style={styles.subtitle}>Fill in the details below</Text>

        <Text style={styles.label}>Full Name *</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your full name"
          value={formData.full_name}
          onChangeText={(value) => handleInputChange('full_name', value)}
        />

        <Text style={styles.label}>Mobile Number *</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter 10-digit mobile number"
          keyboardType="phone-pad"
          maxLength={10}
          value={formData.mobile_number}
          onChangeText={(value) => handleInputChange('mobile_number', value)}
        />

        <Text style={styles.label}>Address *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Enter your complete address"
          multiline
          numberOfLines={3}
          value={formData.address}
          onChangeText={(value) => handleInputChange('address', value)}
        />

        <Text style={styles.label}>Aadhaar Number *</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter 12-digit Aadhaar number"
          keyboardType="number-pad"
          maxLength={12}
          value={formData.aadhaar_number}
          onChangeText={(value) => handleInputChange('aadhaar_number', value)}
        />

        <Text style={styles.label}>Loan Amount (₹) *</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter loan amount"
          keyboardType="numeric"
          value={formData.loan_amount}
          onChangeText={(value) => handleInputChange('loan_amount', value)}
        />

        <Text style={styles.label}>Loan Purpose *</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., Tractor, Sewing Machine, etc."
          value={formData.loan_purpose}
          onChangeText={(value) => handleInputChange('loan_purpose', value)}
        />

        <Text style={styles.label}>Bank Name *</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your bank name"
          value={formData.bank_name}
          onChangeText={(value) => handleInputChange('bank_name', value)}
        />

        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.submitButtonText}>📩 Submit Application</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  form: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.gray,
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: COLORS.white,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 40,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
});
