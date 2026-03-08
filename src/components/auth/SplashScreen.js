import React from 'react';
import { View, Text, StyleSheet, Image, ActivityIndicator } from 'react-native';
import { COLORS } from '../../utils/constants';

export default function SplashScreen() {
  // Navigation is handled by App.js, not here
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Image 
          source={require('../../../assets/icon.png')} 
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.title}>Loan Utilization</Text>
        <Text style={styles.title}>Tracking System</Text>
        <Text style={styles.subtitle}>Ministry of Finance</Text>
        <Text style={styles.tagline}>Empowering Transparent Loan Management</Text>
      </View>
      <ActivityIndicator size="large" color={COLORS.primary} style={styles.loader} />
      <Text style={styles.version}>Version 1.0.0</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    marginBottom: 50,
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.white,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: COLORS.white,
    marginTop: 12,
    opacity: 0.9,
  },
  tagline: {
    fontSize: 14,
    color: COLORS.white,
    marginTop: 8,
    opacity: 0.7,
    fontStyle: 'italic',
  },
  loader: {
    marginTop: 20,
  },
  version: {
    position: 'absolute',
    bottom: 30,
    color: COLORS.white,
    fontSize: 12,
    opacity: 0.7,
  },
});
