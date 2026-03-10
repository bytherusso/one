import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function LogicGate({ type, condition }) {
  return (
    <View style={styles.gateWrapper}>
      <View style={styles.gateWireIn} />
      <View style={styles.gateBody}>
        <Text style={styles.gateType}>{type}</Text>
        <Text style={styles.gateCond}>{condition}</Text>
      </View>
      <View style={styles.gateWireOut} />
    </View>
  );
}

const styles = StyleSheet.create({
  gateWrapper: { alignItems: 'center', justifyContent: 'center', marginRight: 30, flexDirection: 'row' },
  gateBody: { backgroundColor: '#1e293b', borderWidth: 2, borderColor: '#64748b', borderRadius: 8, padding: 10, alignItems: 'center', justifyContent: 'center' },
  gateType: { color: '#f8fafc', fontWeight: '900', fontSize: 12 },
  gateCond: { color: '#fbbf24', fontSize: 9, marginTop: 5, fontWeight: 'bold' },
  gateWireIn: { width: 20, height: 2, backgroundColor: '#ef4444' },
  gateWireOut: { width: 20, height: 2, backgroundColor: '#3b82f6' }
});