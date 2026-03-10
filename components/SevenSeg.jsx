import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function SevenSeg({ value, type = '7447' }) {
  // Determinamos si es un DAC (7447 - Ánodo Común) o DCC (7448 - Cátodo Común)
  const isDAC = type === '7447';
  
  // Colores: Rojo para el 7447 (DAC) y Verde para el 7448 (DCC)
  const activeColor = isDAC ? '#ef4444' : '#22c55e'; 

  // Las 7 letras obligatorias exigidas por el profesor
  const segments = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];

  return (
    <View style={styles.container}>
      
      {/* 1. CABLES DE ENTRADA (Desde el contador Q3, Q2, Q1, Q0) */}
      <View style={styles.wiresInContainer}>
        {[1, 2, 3, 4].map((_, i) => (
          <View key={`in-${i}`} style={styles.wireVerticalIn} />
        ))}
      </View>

      {/* 2. CHIP DECODIFICADOR */}
      <View style={[styles.decoderBox, { borderColor: activeColor }]}>
        <Text style={[styles.decoderTitle, { color: activeColor }]}>{type}</Text>
        <Text style={styles.decoderSub}>{isDAC ? '(DAC)' : '(DCC)'}</Text>
        
        {/* CORRECCIÓN DEL PROFESOR: Burbujas de negación para el 7447 (Activo en bajo) */}
        {isDAC && (
          <View style={styles.bubblesRow}>
            {segments.map((_, i) => (
              <View key={`bub-${i}`} style={[styles.bubble, { borderColor: activeColor }]} />
            ))}
          </View>
        )}
      </View>

      {/* 3. LOS 7 CABLES DE SALIDA (a, b, c, d, e, f, g) */}
      <View style={styles.wiresOutContainer}>
        {segments.map((letter, i) => (
          <View key={`wire-${i}`} style={styles.segmentWireWrapper}>
            <View style={styles.wireVerticalOut} />
            <Text style={styles.wireLetter}>{letter}</Text>
          </View>
        ))}
      </View>

      {/* 4. DISPLAY DE 7 SEGMENTOS */}
      <View style={styles.displayBg}>
        <Text style={[styles.digit, { color: activeColor, textShadowColor: activeColor }]}>
          {value !== undefined && value !== '-' ? value : '-'}
        </Text>
      </View>

      {/* 5. RESISTENCIA DE PROTECCIÓN (1kΩ a +5Vcc o Tierra) */}
      <View style={styles.resistorBox}>
         <View style={styles.resistorWire} />
         <View style={styles.resistorZigZag} />
         <View style={styles.resistorWire} />
         <Text style={styles.resistorText}>
           1kΩ → {isDAC ? '+5Vcc' : 'GND'}
         </Text>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    alignItems: 'center', 
    marginTop: 5,
    width: 110 // Fijamos un ancho para que todo quede centrado y parejo
  },
  
  // Cables superiores (Entradas)
  wiresInContainer: { 
    flexDirection: 'row', 
    gap: 16, 
    height: 25 
  },
  wireVerticalIn: { 
    width: 2, 
    height: '100%', 
    backgroundColor: '#475569' 
  },
  
  // Decodificador
  decoderBox: { 
    width: 100, 
    paddingVertical: 10, 
    backgroundColor: '#0f172a', 
    borderWidth: 2, 
    borderRadius: 6, 
    alignItems: 'center', 
    position: 'relative',
    zIndex: 10
  },
  decoderTitle: { 
    fontSize: 18, 
    fontWeight: '900', 
    letterSpacing: 2 
  },
  decoderSub: { 
    color: '#94a3b8', 
    fontSize: 9, 
    fontWeight: 'bold',
    marginTop: 2 
  },
  
  // Burbujas de negación
  bubblesRow: { 
    position: 'absolute', 
    bottom: -6, 
    flexDirection: 'row', 
    width: '100%', 
    justifyContent: 'space-evenly', 
    paddingHorizontal: 4 
  },
  bubble: { 
    width: 6, 
    height: 6, 
    borderRadius: 3, 
    borderWidth: 1.5, 
    backgroundColor: '#0f172a' 
  },

  // Cables inferiores (Salidas al Display)
  wiresOutContainer: { 
    flexDirection: 'row', 
    justifyContent: 'space-evenly', 
    width: 95, 
    height: 45 
  },
  segmentWireWrapper: { 
    alignItems: 'center', 
    justifyContent: 'center',
    position: 'relative'
  },
  wireVerticalOut: { 
    width: 2, 
    height: '100%', 
    backgroundColor: '#475569', 
    position: 'absolute', 
    zIndex: -1 
  },
  wireLetter: { 
    color: '#fbbf24', 
    fontSize: 8, 
    fontWeight: 'bold', 
    backgroundColor: '#020617', 
    paddingHorizontal: 2,
    paddingVertical: 1,
    borderRadius: 2,
    borderWidth: 0.5,
    borderColor: '#334155'
  },

  // Pantalla del Display
  displayBg: { 
    backgroundColor: '#000', 
    paddingHorizontal: 15, 
    paddingVertical: 8, 
    borderRadius: 8, 
    borderWidth: 2, 
    borderColor: '#334155', 
    minWidth: 60, 
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 5,
    elevation: 5
  },
  digit: { 
    fontFamily: 'monospace', 
    fontSize: 42, 
    fontWeight: 'bold', 
    textShadowRadius: 15 
  },
  
  // Diseño de la Resistencia
  resistorBox: { 
    alignItems: 'center', 
    marginTop: 0 
  },
  resistorWire: {
    width: 2,
    height: 8,
    backgroundColor: '#475569'
  },
  resistorZigZag: { 
    width: 8, 
    height: 16, 
    backgroundColor: '#64748b',
    borderRadius: 2,
    borderWidth: 1,
    borderColor: '#334155'
  },
  resistorText: { 
    color: '#38bdf8', 
    fontSize: 8, 
    fontWeight: '900', 
    marginTop: 3,
    backgroundColor: '#1e293b',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 3
  }
});