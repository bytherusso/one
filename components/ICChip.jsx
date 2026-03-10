import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';

export default function ICChip({ 
  model, label, topPins = [], bottomPins = [], rightPins = [], 
  color = '#38bdf8', note, 
  topWireColors = [], bottomWireColors = [], rightWireColors = [],
  topWireInfos = [], bottomWireInfos = [], rightWireInfos = [],
  showBridge = false, bridgeInfo = "Puente Q0 a CK1"
}) {

  // Alerta compatible web/móvil. Si no hay info, muestra un texto por defecto.
  const showWireInfo = (info) => {
    const msg = info || "Pin apagado / Sin conexión en este esquema.";
    if (Platform.OS === 'web') {
      window.alert(msg);
    } else {
      import('react-native').then(({ Alert }) => Alert.alert("Conexión", msg));
    }
  };

  const OFF_WIRE = '#1e293b'; // El color de un cable apagado/desconectado

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      
      <View style={[styles.body, { borderColor: color }]}>
        <View style={styles.notch} />
        <Text style={[styles.model, { color }]}>{model}</Text>

        {/* --- EL PUENTE CUADRADO (Q0 a CK1) --- */}
        {showBridge && (
          <TouchableOpacity 
            style={styles.bridgeLoop} 
            onPress={() => showWireInfo(bridgeInfo)}
            activeOpacity={0.5}
          />
        )}
        
        {/* Pines Superiores */}
        <View style={styles.topPinsContainer}>
          {topPins.map((pin, i) => (
            <View key={`top-${i}`} style={styles.pinWrapperVertical}>
              <TouchableOpacity 
                style={[styles.wireVertical, { backgroundColor: topWireColors[i] || OFF_WIRE, bottom: 12 }]} 
                onPress={() => showWireInfo(topWireInfos[i])}
                activeOpacity={0.5}
              />
              <Text style={styles.pinText}>{pin}</Text>
              <View style={styles.pinMetalVertical} />
            </View>
          ))}
        </View>

        {/* Pines Inferiores */}
        <View style={styles.bottomPinsContainer}>
          {bottomPins.map((pin, i) => (
            <View key={`bot-${i}`} style={styles.pinWrapperVertical}>
              <View style={styles.pinMetalVertical} />
              <Text style={styles.pinText}>{pin}</Text>
              <TouchableOpacity 
                style={[styles.wireVertical, { backgroundColor: bottomWireColors[i] || OFF_WIRE, top: 12 }]} 
                onPress={() => showWireInfo(bottomWireInfos[i])}
                activeOpacity={0.5}
              />
            </View>
          ))}
        </View>

        {/* Pines Laterales (Derecha) */}
        {rightPins.length > 0 && (
          <View style={styles.rightPinsContainer}>
            {rightPins.map((pin, i) => {
              const isClock = pin.includes('CK') || pin.includes('CP');
              return (
                <View key={`right-${i}`} style={styles.pinWrapperHorizontal}>
                  <Text style={styles.pinTextRight}>{pin}</Text>
                  {isClock && <View style={styles.bubble} />}
                  <View style={styles.pinMetalHorizontal} />
                  <TouchableOpacity 
                    style={[styles.wireHorizontal, { backgroundColor: rightWireColors[i] || OFF_WIRE, left: isClock ? 14 : 9 }]} 
                    onPress={() => showWireInfo(rightWireInfos[i])}
                    activeOpacity={0.5}
                  />
                </View>
              );
            })}
          </View>
        )}
      </View>
      
      {note && (
        <View style={styles.noteBox}>
          <Text style={styles.noteText}>{note}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center', marginVertical: 20 },
  label: { color: '#64748b', fontSize: 9, fontWeight: 'bold', marginBottom: 20, letterSpacing: 1 },
  body: { width: 160, height: 90, backgroundColor: '#0f172a', borderWidth: 2, borderRadius: 6, justifyContent: 'center', alignItems: 'center', position: 'relative' },
  notch: { position: 'absolute', left: -2, width: 8, height: 20, backgroundColor: '#020617', borderRadius: 4 },
  model: { fontSize: 22, fontWeight: '900', letterSpacing: 2 },

  // --- PUENTE REAJUSTADO PARA QUE NO CHOQUE ---
  bridgeLoop: {
    position: 'absolute',
    bottom: -15,       // Se alinea con el final del cable inferior
    right: -18,        // Se aleja del borde derecho para no pisar el CK1
    width: 38,         // Ancho justo para esquivar los pines
    height: 38,        // Sube exactamente a la altura del pin CK1
    borderColor: '#f97316', 
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderTopWidth: 3,
    borderBottomRightRadius: 8,
    borderTopRightRadius: 8,
    zIndex: 10, 
    cursor: 'pointer' 
  },
  
  topPinsContainer: { position: 'absolute', top: -16, flexDirection: 'row', width: '100%', justifyContent: 'space-evenly' },
  bottomPinsContainer: { position: 'absolute', bottom: -16, flexDirection: 'row', width: '100%', justifyContent: 'space-evenly' },
  pinWrapperVertical: { alignItems: 'center', position: 'relative' },
  pinText: { color: '#94a3b8', fontSize: 8, fontWeight: 'bold', zIndex: 20 },
  pinMetalVertical: { width: 3, height: 8, backgroundColor: '#475569', marginTop: 1, marginBottom: 1 },
  wireVertical: { position: 'absolute', width: 4, height: 18, zIndex: 5, cursor: 'pointer' }, 
  
  rightPinsContainer: { position: 'absolute', right: -25, height: '100%', justifyContent: 'center', gap: 15 },
  pinWrapperHorizontal: { flexDirection: 'row', alignItems: 'center', position: 'relative', right: 5 },
  pinTextRight: { color: '#94a3b8', fontSize: 8, fontWeight: 'bold', marginRight: 4, position: 'absolute', left: -22, zIndex: 20 }, 
  bubble: { width: 5, height: 5, borderRadius: 2.5, borderWidth: 1.5, borderColor: '#475569', backgroundColor: '#0f172a', marginRight: 1 },
  pinMetalHorizontal: { width: 8, height: 3, backgroundColor: '#475569' },
  wireHorizontal: { position: 'absolute', height: 4, width: 18, zIndex: 5, cursor: 'pointer' },

  noteBox: { marginTop: 35, backgroundColor: '#1e293b', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, borderWidth: 1, borderColor: '#334155' },
  noteText: { color: '#fbbf24', fontSize: 9, fontWeight: 'bold', textAlign: 'center' }
});