import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { getFirestore, collection, query, where, getDocs } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { app } from '../firebase'; // adjust path based on your setup

const HistoryScreen = () => {
  const [callHistory, setCallHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCallHistory = async () => {
    try {
      const db = getFirestore(app);
      const auth = getAuth(app);
      const user = auth.currentUser;

      if (!user) return;

      const callsRef = collection(db, 'users', user.uid, 'calls');
      const q = query(callsRef, where('status', 'in', ['completed', 'cancelled']));


      const querySnapshot = await getDocs(q);
      const calls = querySnapshot.docs.map(doc => {
        const data = doc.data();
        const timestamp = data.timestamp?.toDate();
        const date = timestamp?.toLocaleDateString();
        const time = timestamp?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        return {
          id: doc.id,
          from: data.from,
          to: data.to,
          duration: data.duration,
          date,
          time,
        };
      });

      setCallHistory(calls);
    } catch (error) {
      console.error('Error fetching call history:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCallHistory();
  }, []);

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

      {item.status === 'completed' ? (
      <View style={styles.row}>
        <Text style={styles.label}>Duration:</Text>
        <Text style={styles.value}>{item.duration} sec</Text>
      </View>
    ) : (
      <View style={styles.row}>
        <Text style={styles.label}>Status:</Text>
        <Text style={[styles.value, { color: '#FF4D4D' }]}>Cancelled</Text>
      </View>
    )}

      <View style={styles.timestamp}>
        <Text style={styles.timestampText}>{item.date} • {item.time}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {loading ? (
        <Text style={styles.loadingText}>Loading...</Text>
      ) : callHistory.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No calls yet</Text>
        </View>
      ) : (
        <FlatList
          data={callHistory}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
};

export default HistoryScreen;

// ──────────────── STYLES ────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f4f7',
    padding: 16,
  },
  loadingText: {
    marginTop: 20,
    textAlign: 'center',
    color: '#999',
  },
  emptyContainer: {
    marginTop: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: '#aaa',
    fontSize: 16,
  },
  list: {
    paddingBottom: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  label: {
    fontWeight: '600',
    width: 70,
    color: '#333',
  },
  value: {
    color: '#555',
  },
  timestamp: {
    marginTop: 8,
  },
  timestampText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'right',
  },
});
