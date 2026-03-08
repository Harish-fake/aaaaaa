import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { COLORS } from '../../utils/constants';

export default function HelpSupportScreen() {
  const openEmail = () => {
    Linking.openURL('mailto:support@loantracker.gov.in');
  };

  const openPhone = () => {
    Linking.openURL('tel:1800-XXX-XXXX');
  };

  const faqs = [
    {
      question: 'How do I apply for a loan?',
      answer:
        'Go to the dashboard and click on "Apply for Loan". Fill in all required details including your personal information, loan amount, and purpose. Submit the form and wait for admin approval.',
    },
    {
      question: 'How long does loan approval take?',
      answer:
        'Loan approval typically takes 2-3 business days. You will receive a notification once your loan is approved or if any additional information is required.',
    },
    {
      question: 'What documents do I need?',
      answer:
        'You need a valid Aadhaar card, mobile number, and bank account details. After loan approval, you\'ll need to upload a photo/video of the purchased asset.',
    },
    {
      question: 'How do I upload asset proof?',
      answer:
        'Once your loan is approved, go to "Upload Proof" from the dashboard. Take a photo or video of the purchased asset. The app will automatically capture location and timestamp.',
    },
    {
      question: 'What if my asset proof is rejected?',
      answer:
        'If rejected, you\'ll receive a notification with the reason. You can upload a new proof with clearer images and proper documentation.',
    },
    {
      question: 'Can I track my loan status?',
      answer:
        'Yes! Use the "Track Progress" feature to see your loan status at each step: Applied → Admin Approval → Disbursed → Proof Uploaded → Officer Verified → Completed.',
    },
    {
      question: 'How does geo-tagging work?',
      answer:
        'When you upload an asset photo, the app automatically captures your GPS location and timestamp. This ensures the authenticity of the asset purchase.',
    },
    {
      question: 'Does the app work offline?',
      answer:
        'Yes! You can upload asset proofs even when offline. The data will automatically sync when you\'re back online.',
    },
    {
      question: 'How do I change my profile information?',
      answer:
        'Go to Settings from the dashboard. You can update your name and other allowed details. Phone number cannot be changed as it\'s your login credential.',
    },
    {
      question: 'Who can I contact for support?',
      answer:
        'You can reach our support team via email at support@loantracker.gov.in or call our helpline at 1800-XXX-XXXX (Mon-Fri, 9 AM - 6 PM).',
    },
  ];

  const adminFaqs = [
    {
      question: 'How do I approve/reject loans?',
      answer:
        'Go to "View Loan Applications" from your dashboard. Review each application details and tap "Approve" or "Reject" button.',
    },
    {
      question: 'Can I view beneficiary details?',
      answer:
        'Yes, all beneficiary details including name, Aadhaar, address, and contact information are available in the loan application view.',
    },
  ];

  const officerFaqs = [
    {
      question: 'How do I verify asset proofs?',
      answer:
        'Go to "Verify Asset Proofs" from your dashboard. View the uploaded photo/video, check location data, and tap "Approve" or "Reject".',
    },
    {
      question: 'How can I verify location authenticity?',
      answer:
        'Each asset proof includes GPS coordinates. Tap on the location link to view it on Google Maps and verify if it matches the beneficiary\'s area.',
    },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Help & Support</Text>
        <Text style={styles.headerSubtitle}>
          Find answers to common questions
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📞 Contact Us</Text>
        
        <TouchableOpacity style={styles.contactCard} onPress={openEmail}>
          <View style={styles.contactIcon}>
            <Text style={styles.iconText}>📧</Text>
          </View>
          <View style={styles.contactInfo}>
            <Text style={styles.contactLabel}>Email Support</Text>
            <Text style={styles.contactValue}>support@loantracker.gov.in</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.contactCard} onPress={openPhone}>
          <View style={styles.contactIcon}>
            <Text style={styles.iconText}>📱</Text>
          </View>
          <View style={styles.contactInfo}>
            <Text style={styles.contactLabel}>Phone Support</Text>
            <Text style={styles.contactValue}>1800-XXX-XXXX</Text>
            <Text style={styles.contactTiming}>(Mon-Fri, 9 AM - 6 PM)</Text>
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>❓ Frequently Asked Questions</Text>
        
        {faqs.map((faq, index) => (
          <View key={index} style={styles.faqItem}>
            <Text style={styles.faqQuestion}>{faq.question}</Text>
            <Text style={styles.faqAnswer}>{faq.answer}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>👑 Admin FAQs</Text>
        
        {adminFaqs.map((faq, index) => (
          <View key={index} style={styles.faqItem}>
            <Text style={styles.faqQuestion}>{faq.question}</Text>
            <Text style={styles.faqAnswer}>{faq.answer}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🧑‍💼 Officer FAQs</Text>
        
        {officerFaqs.map((faq, index) => (
          <View key={index} style={styles.faqItem}>
            <Text style={styles.faqQuestion}>{faq.question}</Text>
            <Text style={styles.faqAnswer}>{faq.answer}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ℹ️ About the App</Text>
        <Text style={styles.aboutText}>
          The Loan Utilization Tracking App is developed by the Ministry of Finance to ensure transparent and efficient management of loans provided to beneficiaries.
        </Text>
        <Text style={styles.aboutText}>
          The app features geo-tagged photo uploads, AI-based verification, and real-time tracking to prevent misuse and ensure proper utilization of funds.
        </Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Version 1.0.0</Text>
        <Text style={styles.footerText}>
          © 2025 Ministry of Finance, Government of India
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.primary,
    padding: 20,
    paddingTop: 40,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: COLORS.white,
    opacity: 0.9,
  },
  section: {
    backgroundColor: COLORS.white,
    padding: 20,
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16,
  },
  contactCard: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: COLORS.background,
    borderRadius: 12,
    marginBottom: 12,
  },
  contactIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  iconText: {
    fontSize: 24,
  },
  contactInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  contactLabel: {
    fontSize: 14,
    color: COLORS.gray,
    marginBottom: 4,
  },
  contactValue: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 2,
  },
  contactTiming: {
    fontSize: 12,
    color: COLORS.gray,
  },
  faqItem: {
    marginBottom: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  faqQuestion: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  faqAnswer: {
    fontSize: 14,
    color: COLORS.gray,
    lineHeight: 20,
  },
  aboutText: {
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 22,
    marginBottom: 12,
  },
  footer: {
    padding: 20,
    alignItems: 'center',
    marginTop: 20,
  },
  footerText: {
    fontSize: 12,
    color: COLORS.gray,
    textAlign: 'center',
    marginBottom: 4,
  },
});
