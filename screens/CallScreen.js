// screens/CallScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert,  Keyboard, TouchableWithoutFeedback  } from 'react-native';
import CountryPicker from 'react-native-country-picker-modal';
import { db, auth } from '../firebase';
import { doc, getDoc, collection, addDoc } from 'firebase/firestore';


export default function CallScreen() {
  const [countryCode, setCountryCode] = useState('AE'); // Default UAE
  const [callingCode, setCallingCode] = useState('971');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [userPhone, setUserPhone] = useState('');

  useEffect(() => {
    const fetchUserPhone = async () => {
      const uid = auth.currentUser?.uid;
      const docRef = doc(db, 'users', uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setUserPhone(docSnap.data().phone);
      } else {
        Alert.alert('Error', 'User phone not found in Firestore');
      }
    };
    fetchUserPhone();
  }, []);

  const handleCall = async () => {
    const uid = auth.currentUser?.uid;
    if (!uid) return Alert.alert('Not logged in');
    if (!phoneNumber || !callingCode) return Alert.alert('Enter a number');

    try {
      const callRef = collection(db, 'users', uid, 'calls');
      await addDoc(callRef, {
        from: userPhone,
        to: `+${callingCode}${phoneNumber}`,
        status: 'pending',
        duration:0,
        timestamp: new Date()
      });
      Alert.alert('Call saved as pending');
      setPhoneNumber('');
    } catch (err) {
      Alert.alert('Error saving call', err.message);
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
    <View style={styles.container}>
      <Text style={styles.title}>Make a Call</Text>

      <View style={styles.inputRow}>
        <CountryPicker
          withCallingCode
          withFilter
          countryCode={countryCode}
          withFlag
          onSelect={(country) => {
            setCountryCode(country.cca2);
            setCallingCode(country.callingCode[0]);
          }}
        />
        <Text style={styles.callingCode}>+{callingCode}</Text>
        <TextInput
          placeholder="Enter number"
          placeholderTextColor="#999"
          keyboardType="phone-pad"
          value={phoneNumber}
          onChangeText={setPhoneNumber}
          style={styles.input}
        />
      </View>

      <TouchableOpacity style={styles.button} onPress={handleCall}>
        <Text style={styles.buttonText}>Call</Text>
      </TouchableOpacity>
    </View>
    </TouchableWithoutFeedback>
  );
}

const PRIMARY_COLOR = '#9D6EFF';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 24,
    justifyContent: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1A1A1A',
    textAlign: 'center',
    marginBottom: 32,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F2F2',
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 24,
  },
  callingCode: {
    fontSize: 16,
    color: '#1A1A1A',
    marginHorizontal: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1A1A1A',
  },
  button: {
    backgroundColor: PRIMARY_COLOR,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
