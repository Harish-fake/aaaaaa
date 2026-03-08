import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  ScrollView,
  BackHandler,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { supabase } from '../../config/supabase';
import { COLORS, LOAN_STATUS } from '../../utils/constants';

export default function UploadProofScreen({ route, navigation }) {
  const { loanId } = route.params;
  const [loading, setLoading] = useState(false);
  const [asset, setAsset] = useState(null);
  const [location, setLocation] = useState(null);
  const [loan, setLoan] = useState(null);

  useEffect(() => {
    requestPermissions();
    fetchLoanDetails();
    
    // Prevent back navigation during upload
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (loading) {
        Alert.alert('Upload in Progress', 'Please wait for the upload to complete');
        return true; // Prevent back
      }
      return false; // Allow back
    });

    return () => backHandler.remove();
  }, [loading]);

  const requestPermissions = async () => {
    const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
    const { status: locationStatus } = await Location.requestForegroundPermissionsAsync();
    
    if (cameraStatus !== 'granted' || locationStatus !== 'granted') {
      Alert.alert('Permission Required', 'Please grant camera and location permissions');
    }
  };

  const fetchLoanDetails = async () => {
    try {
      const { data } = await supabase
        .from('loans')
        .select('*')
        .eq('id', loanId)
        .single();
      
      setLoan(data);
    } catch (error) {
      console.error('Error fetching loan:', error);
    }
  };

  const getCurrentLocation = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
    } catch (error) {
      console.error('Error getting location:', error);
      return null;
    }
  };

  const handlePickImage = async (useCamera = false) => {
    try {
      let result;
      
      if (useCamera) {
        // Get location before opening camera to avoid issues
        const locationData = await getCurrentLocation();
        
        result = await ImagePicker.launchCameraAsync({
          mediaTypes: ['images'],
          allowsEditing: false, // Disable editing to prevent memory issues
          quality: 0.5, // Reduce quality to prevent app crash/restart
          exif: false, // Don't include EXIF data
        });
        
        if (!result.canceled && result.assets && result.assets.length > 0) {
          console.log('Photo captured successfully');
          setAsset(result.assets[0]);
          setLocation(locationData);
        }
      } else {
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: false,
          quality: 0.6,
          exif: false,
        });
        
        if (!result.canceled && result.assets && result.assets.length > 0) {
          const locationData = await getCurrentLocation();
          setAsset(result.assets[0]);
          setLocation(locationData);
        }
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  const handleUpload = async () => {
    if (!asset) {
      Alert.alert('Error', 'Please select an image or video first');
      return;
    }

    if (!location) {
      Alert.alert('Error', 'Location data not available. Please enable location services.');
      return;
    }

    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        Alert.alert('Error', 'User not authenticated');
        return;
      }

      console.log('Starting upload for user:', user.id);
      
      // Prepare file upload
      const fileExt = asset.uri.split('.').pop();
      const fileName = `${user.id}_${Date.now()}.${fileExt}`;
      const filePath = `${user.id}/${fileName}`;

      console.log('File path:', filePath);

      // For React Native, we need to use ArrayBuffer approach
      console.log('Fetching file from:', asset.uri);
      const response = await fetch(asset.uri);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch file: ${response.status}`);
      }

      const arrayBuffer = await response.arrayBuffer();
      const fileData = new Uint8Array(arrayBuffer);

      console.log('File size:', fileData.length, 'bytes');

      // Upload file to Supabase Storage
      console.log('Uploading to Supabase Storage...');
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('asset-proofs')
        .upload(filePath, fileData, {
          contentType: asset.mimeType || asset.type || 'image/jpeg',
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        Alert.alert('Upload Error', uploadError.message || 'Storage bucket may not exist. Check Supabase dashboard.');
        return;
      }

      console.log('File uploaded successfully:', uploadData);

      // Save proof details to database
      console.log('Saving proof to database...');
      const { error: proofError } = await supabase.from('asset_proofs').insert({
        loan_id: loanId,
        file_url: filePath,
        latitude: location.latitude,
        longitude: location.longitude,
        ai_verification_status: 'pending',
        officer_verification_status: 'pending',
      });

      if (proofError) {
        console.error('Database error:', proofError);
        console.error('Error details:', JSON.stringify(proofError, null, 2));
        
        let errorMsg = 'Failed to save proof details.\n\n';
        errorMsg += `Code: ${proofError.code}\n`;
        errorMsg += `Message: ${proofError.message}\n`;
        if (proofError.hint) errorMsg += `Hint: ${proofError.hint}\n`;
        if (proofError.details) errorMsg += `Details: ${proofError.details}`;
        
        Alert.alert('Database Error', errorMsg);
        return;
      }

      console.log('Proof saved to database');

      // Update loan status
      console.log('Updating loan status...');
      const { error: loanError } = await supabase
        .from('loans')
        .update({ status: LOAN_STATUS.PROOF_SUBMITTED })
        .eq('id', loanId);

      if (loanError) {
        console.error('Loan update error:', loanError);
      }

      // Create notification
      console.log('Creating notification...');
      await supabase.from('notifications').insert({
        user_id: user.id,
        title: 'Asset Proof Uploaded',
        message: 'Your asset proof has been uploaded successfully and is under officer review.',
        type: 'success',
      });

      Alert.alert(
        'Success',
        'Asset proof uploaded successfully! Your proof is now under officer review.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      console.error('Error uploading proof:', error);
      
      // Show more detailed error
      let errorMessage = 'Failed to upload proof. ';
      if (error.message) {
        errorMessage += error.message;
      }
      if (error.message?.includes('Network request failed')) {
        errorMessage += '\n\nThe storage bucket "asset-proofs" may not exist. Please create it in Supabase dashboard.';
      }
      
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Upload Asset Proof</Text>
        <Text style={styles.subtitle}>
          Upload a photo or video of the purchased asset
        </Text>

        {loan && (
          <View style={styles.loanInfo}>
            <Text style={styles.loanInfoText}>Loan ID: #{loan.id.substring(0, 8)}</Text>
            <Text style={styles.loanInfoText}>Amount: ₹{loan.loan_amount?.toLocaleString()}</Text>
            <Text style={styles.loanInfoText}>Purpose: {loan.loan_purpose}</Text>
          </View>
        )}

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.imageButton}
            onPress={() => handlePickImage(true)}
          >
            <Text style={styles.imageButtonText}>📷 Take Photo</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.imageButton}
            onPress={() => handlePickImage(false)}
          >
            <Text style={styles.imageButtonText}>🖼️ Choose from Gallery</Text>
          </TouchableOpacity>
        </View>

        {asset && (
          <View style={styles.previewContainer}>
            <Text style={styles.previewTitle}>Preview:</Text>
            <Image source={{ uri: asset.uri }} style={styles.previewImage} />
            
            {location && (
              <View style={styles.locationInfo}>
                <Text style={styles.locationText}>📍 Location captured</Text>
                <Text style={styles.locationCoords}>
                  Lat: {location.latitude.toFixed(6)}, Long: {location.longitude.toFixed(6)}
                </Text>
              </View>
            )}
          </View>
        )}

        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>ℹ️ Important Information</Text>
          <Text style={styles.infoText}>• Photo will be geo-tagged automatically</Text>
          <Text style={styles.infoText}>• Timestamp will be added</Text>
          <Text style={styles.infoText}>• AI will verify authenticity</Text>
          <Text style={styles.infoText}>• Works offline (auto-syncs later)</Text>
        </View>

        <TouchableOpacity
          style={[styles.uploadButton, (!asset || loading) && styles.uploadButtonDisabled]}
          onPress={handleUpload}
          disabled={!asset || loading}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.uploadButtonText}>📤 Upload Proof</Text>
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
  content: {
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
  loanInfo: {
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 8,
    marginBottom: 24,
  },
  loanInfoText: {
    color: COLORS.white,
    fontSize: 14,
    marginBottom: 4,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  imageButton: {
    flex: 1,
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.primary,
    alignItems: 'center',
  },
  imageButtonText: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  previewContainer: {
    marginBottom: 24,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  previewImage: {
    width: '100%',
    height: 300,
    borderRadius: 8,
    marginBottom: 12,
  },
  locationInfo: {
    backgroundColor: COLORS.success,
    padding: 12,
    borderRadius: 8,
  },
  locationText: {
    color: COLORS.white,
    fontWeight: '600',
    marginBottom: 4,
  },
  locationCoords: {
    color: COLORS.white,
    fontSize: 12,
  },
  infoBox: {
    backgroundColor: '#E3F2FD',
    padding: 16,
    borderRadius: 8,
    marginBottom: 24,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    color: COLORS.text,
  },
  infoText: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 6,
  },
  uploadButton: {
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  uploadButtonDisabled: {
    opacity: 0.6,
  },
  uploadButtonText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
});
