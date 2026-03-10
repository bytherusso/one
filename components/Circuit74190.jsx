import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import ICChip from './ICChip';
import SevenSeg from './SevenSeg';

export default function Circuit74190({ title, startNum, endNum, mode }) {
  const c_VCC = '#ef4444'; 
  const c_GND = '#3b82f6'; 
  const c_CLK = '#f97316'; 
  const c_OFF = '#1e293b'; 

  const isUp = mode === 'UP';
  const themeColor = isUp ? '#fbbf24' : '#10b981'; 
  const loadCondition = endNum.includes('-') ? '---' : (isUp ? parseInt(endNum) + 1 : parseInt(endNum) - 1);

  const getBinaryColors = (digitChar) => {
    if (!digitChar || digitChar === '-') return [c_OFF, c_OFF, c_OFF, c_OFF];
    const bin = parseInt(digitChar).toString(2).padStart(4, '0');
    return bin.split('').map(b => b === '1' ? c_VCC : c_GND);
  };

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: themeColor }]}>{title}</Text>
      <Text style={styles.sectionSub}>Activar Carga (PL) en {loadCondition}</Text>
      
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollCanvas}>
        
        <View style={styles.circuitRow}>
          {[0, 1, 2, 3].map((i) => {
            const digitTitles = ['MILES', 'CENTENAS', 'DECENAS', 'UNIDADES'];
            
            return (
              <React.Fragment key={i}>
                <View style={styles.stage}>
                  <Text style={styles.stageName}>{digitTitles[i]}</Text>
                  
                  <ICChip 
                    model="74190" 
                    label={`CONTADOR (${mode})`} 
                    topPins={['D3', 'D2', 'D1', 'D0']} 
                    topWireColors={getBinaryColors(startNum[i])}
                    bottomPins={['CP', 'RC', 'PL', 'U/D', 'CE']}
                    // PL va conectado al bus azul inferior
                    bottomWireColors={[c_CLK, c_CLK, c_GND, isUp ? c_GND : c_VCC, c_GND]} 
                    color={themeColor}
                    note={`U/D a ${isUp ? 'GND' : '+5Vcc'} | CE a GND`}
                  />

                  {/* Cables de conexión al Bus de Carga (PL) */}
                  <View style={styles.busDropWireContainer}>
                    <View style={styles.busDropWireBlue} />
                  </View>

                  <SevenSeg value={startNum[i]} type={isUp ? "7447" : "7448"} />
                </View>

                {/* PUENTE DE CASCADA SÍNCRONA/ASÍNCRONA RC -> CP */}
                {i < 3 && (
                  <View style={styles.cascadeBridge}>
                    <View style={styles.cascadeArrow}>
                      <View style={styles.cascadeLine} />
                      <Text style={styles.cascadeIcon}>▶</Text>
                    </View>
                    <Text style={styles.cascadeLabel}>RC → CP</Text>
                  </View>
                )}
              </React.Fragment>
            );
          })}
        </View>

        {/* BUS GLOBAL DE CARGA PARALELA (PL) ABAJO */}
        <View style={styles.globalBusContainer}>
          {/* Compuerta AND + NOT Física */}
          <View style={styles.masterGateWrapper}>
             <View style={styles.andGate}>
                <Text style={styles.gateTitle}>AND</Text>
                <Text style={styles.gateSub}>{loadCondition}</Text>
             </View>
             {/* Burbuja del NOT explícita (Corrección del profesor) */}
             <View style={styles.notBubble}>
                <Text style={{fontSize: 6, color: '#fff'}}>NOT</Text>
             </View>
             <View style={styles.gateOutputWireBlue} />
          </View>
          
          {/* Línea del Bus Azul (Inyecta el 0 lógico) */}
          <View style={styles.busLineBlue} />
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { borderBottomWidth: 1, borderBottomColor: '#1e293b', paddingBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '900', paddingHorizontal: 20, paddingTop: 20 },
  sectionSub: { color: '#94a3b8', fontSize: 11, paddingHorizontal: 20, marginTop: 6, fontStyle: 'italic' },
  scrollCanvas: { paddingHorizontal: 20, paddingVertical: 10, flexDirection: 'column' },
  
  circuitRow: { flexDirection: 'row', alignItems: 'flex-start', zIndex: 10 },
  stage: { alignItems: 'center', position: 'relative' },
  stageName: { color: '#475569', fontSize: 11, fontWeight: '900', marginBottom: 8 },
  
  // Puentes de Cascada
  cascadeBridge: { justifyContent: 'center', alignItems: 'center', width: 50, marginTop: 100 },
  cascadeArrow: { flexDirection: 'row', alignItems: 'center' },
  cascadeLine: { height: 4, width: 30, backgroundColor: '#f97316' },
  cascadeIcon: { color: '#f97316', fontSize: 18, marginLeft: -5 },
  cascadeLabel: { color: '#f97316', fontSize: 9, fontWeight: 'bold', marginTop: 5 },

  // Estilos del Bus Global PL (Línea Inferior Azul)
  globalBusContainer: { flexDirection: 'row', alignItems: 'center', marginTop: -200, marginLeft: 0, zIndex: 1 },
  masterGateWrapper: { flexDirection: 'row', alignItems: 'center' },
  andGate: { backgroundColor: '#1e293b', borderWidth: 2, borderColor: '#ef4444', padding: 8, borderTopRightRadius: 15, borderBottomRightRadius: 15, borderTopLeftRadius: 4, borderBottomLeftRadius: 4, alignItems: 'center' },
  gateTitle: { color: '#ef4444', fontWeight: '900', fontSize: 10 },
  gateSub: { color: '#fbbf24', fontSize: 8 },
  notBubble: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: '#3b82f6', backgroundColor: '#0f172a', alignItems: 'center', justifyContent: 'center', marginLeft: -2 },
  gateOutputWireBlue: { width: 20, height: 4, backgroundColor: '#3b82f6' },
  busLineBlue: { height: 4, width: 850, backgroundColor: '#3b82f6' }, 
  
  busDropWireContainer: { position: 'absolute', top: 125, left: 80, zIndex: -1 }, // Sube desde el bus inferior hacia el pin PL
  busDropWireBlue: { width: 4, height: 40, backgroundColor: '#3b82f6' }
});