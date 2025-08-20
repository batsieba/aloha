import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  getFirestore,
  collection,
  query,
  where,
  getDocs,
  updateDoc,
  doc,
} from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { app } from '../firebase';

const WaitingScreen = () => {
  const [calls, setCalls] = useState([]);

  useEffect(() => {
    fetchPendingCalls();
  }, []);

  const fetchPendingCalls = async () => {
    try {
      const db = getFirestore(app);
      const auth = getAuth(app);
      const user = auth.currentUser;

      if (!user) return;

      const callsRef = collection(db, 'users', user.uid, 'calls');
      const q = query(callsRef, where('status', '==', 'pending'));
      const querySnapshot = await getDocs(q);

      const data = [];
      querySnapshot.forEach((docSnap) => {
        const call = docSnap.data();
        data.push({
          id: docSnap.id,
          ...call,
        });
      });

      setCalls(data);
    } catch (error) {
      console.error('Error fetching pending calls:', error);
    }
  };

  const cancelCall = async (id) => {
    try {
      const db = getFirestore(app);
      const auth = getAuth(app);
      const user = auth.currentUser;

      if (!user) return;

      const callRef = doc(db, 'users', user.uid, 'calls', id);
      await updateDoc(callRef, { status: 'cancelled' });

      fetchPendingCalls(); // Refresh
    } catch (error) {
      console.error('Error cancelling call:', error);
    }
  };

  const formatDateTime = (item) => {
    if (item.date && item.time) {
      return `${item.date} • ${item.time}`;
    }

    // Fallback: use Firestore Timestamp if available
    if (item.timestamp && item.timestamp.toDate) {
      const date = item.timestamp.toDate();
      return `${date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      })} • ${date.toLocaleTimeString(undefined, {
        hour: '2-digit',
        minute: '2-digit',
      })}`;
    }

    return 'No timestamp';
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.label}>From:</Text>
        <Text style={styles.value}>{item.from}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>To:</Text>
        <Text style={styles.value}>{item.to}</Text>
      </View>
      <View style={styles.timestamp}>
        <Text style={styles.timestampText}>{formatDateTime(item)}</Text>
      </View>
      <View style={styles.cancelContainer}>
        <TouchableOpacity
          onPress={() => cancelCall(item.id)}
          style={styles.cancelButton}
        >
          <Ionicons name="close-circle" size={24} color="#FF4D4D" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {calls.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No pending calls</Text>
        </View>
      ) : (
        <FlatList
          data={calls}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
};

export default WaitingScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F3F3',
    padding: 16,
  },
  list: {
    paddingBottom: 16,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  label: {
    fontWeight: '600',
    color: '#444',
    width: 60,
  },
  value: {
    color: '#333',
    flex: 1,
  },
  timestamp: {
    marginTop: 4,
  },
  timestampText: {
    fontSize: 12,
    color: '#999',
  },
  cancelContainer: {
    marginTop: 12,
    alignItems: 'flex-end',
  },
  cancelButton: {
    padding: 6,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#aaa',
  },
});
