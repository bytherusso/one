import React, { useState, useRef } from 'react';
import { StyleSheet, View, Text, ScrollView, TextInput, SafeAreaView, TouchableOpacity } from 'react-native';

// --- IMPORTAMOS LOS COMPONENTES VECTORIALES (SVG) ---
import Circuit7490Svg from '../../components/Circuit7490Svg';
import Circuit74190Svg from '../../components/Circuit74190Svg';

// --- COMPONENTE: CAJITAS DE ENTRADA (A prueba de errores) ---
const FourDigitInput = ({ label, digits, setDigits }) => {
  const inputs = useRef([]);

  const handleChange = (text, index) => {
    // Solo permitimos números
    const numText = text.replace(/[^0-9]/g, '');
    const newDigits = [...digits];
    newDigits[index] = numText;
    setDigits(newDigits);
    
    // Auto-avanzar a la siguiente caja si se ingresa un dígito
    if (numText !== '' && index < 3) {
      inputs.current[index + 1].focus();
    }
  };

  const handleKeyPress = (e, index) => {
    // Retroceder a la caja anterior si se presiona Backspace en una caja vacía
    if (e.nativeEvent.key === 'Backspace' && digits[index] === '' && index > 0) {
      inputs.current[index - 1].focus();
    }
  };

  return (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={styles.boxesRow}>
        {[0, 1, 2, 3].map((i) => (
          <TextInput
            key={`input-${i}`}
            ref={(el) => (inputs.current[i] = el)}
            style={styles.digitBox}
            value={digits[i]}
            onChangeText={(text) => handleChange(text, i)}
            onKeyPress={(e) => handleKeyPress(e, i)}
            keyboardType="numeric"
            maxLength={1}
            selectTextOnFocus
          />
        ))}
      </View>
    </View>
  );
};

export default function App() {
  // Estado para controlar qué pestaña se está viendo (1, 2 o 3)
  const [activeTab, setActiveTab] = useState(1);

  // --- ESTADOS DE LOS NÚMEROS ---
  // Punto 1: Límite final
  const [p1Limit, setP1Limit] = useState(['3', '1', '1', '9']);
  
  // Punto 2: Ascendente (N1 a N2)
  const [p2Start, setP2Start] = useState(['1', '7', '0', '9']);
  const [p2End, setP2End] = useState(['9', '0', '7', '1']);
  
  // Punto 3: Descendente (N2 a N1)
  const [p3Start, setP3Start] = useState(['9', '0', '7', '1']);
  const [p3End, setP3End] = useState(['1', '7', '0', '9']);

  // --- ESTADOS DE LA ARQUITECTURA (PUNTO 1) ---
  // 1. Decodificadores: 7448 (DCC) o 7447 (DAC)
  const [p1Decoders, setP1Decoders] = useState(['7448', '7448', '7447', '7448']);
  
  // 2. Chips: 7490 (Décadas) o 7493 (Binario) -> Por defecto el esquema del examen
  const [p1Chips, setP1Chips] = useState(['7490', '7493', '7490', '7493']);

  // Función para alternar el Decodificador
  const toggleDecoder = (index) => {
    const newDecs = [...p1Decoders];
    newDecs[index] = newDecs[index] === '7447' ? '7448' : '7447';
    setP1Decoders(newDecs);
  };

  // Función para alternar el Chip Principal
  const toggleChip = (index) => {
    const newChips = [...p1Chips];
    newChips[index] = newChips[index] === '7490' ? '7493' : '7490';
    setP1Chips(newChips);
  };

  // Convertimos los arrays a strings. Si hay vacíos, pasamos guiones.
  const getStr = (arr) => arr.includes('') ? '----' : arr.join('');

  return (
    <SafeAreaView style={styles.container}>
      
      {/* 1. HEADER Y NAVEGACIÓN POR PESTAÑAS */}
      <View style={styles.header}>
        <Text style={styles.mainTitle}>SIMULADOR DE CONTADORES: EXAMEN FINAL</Text>
        
        <View style={styles.tabsContainer}>
          <TouchableOpacity style={[styles.tabBtn, activeTab === 1 && styles.tabActive]} onPress={() => setActiveTab(1)}>
            <Text style={[styles.tabText, activeTab === 1 && styles.tabTextActive]}>PUNTO 1 (7490/7493)</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.tabBtn, activeTab === 2 && styles.tabActive]} onPress={() => setActiveTab(2)}>
            <Text style={[styles.tabText, activeTab === 2 && styles.tabTextActive]}>PUNTO 2 (74190 UP)</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.tabBtn, activeTab === 3 && styles.tabActive]} onPress={() => setActiveTab(3)}>
            <Text style={[styles.tabText, activeTab === 3 && styles.tabTextActive]}>PUNTO 3 (74190 DOWN)</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.mainScroll}>
        
        {/* --- PANTALLA PUNTO 1 --- */}
        {activeTab === 1 && (
          <View>
            <View style={styles.configPanel}>
              <Text style={styles.panelDesc}>Contador Asíncrono Mixto. Elija el número límite y la arquitectura de la placa.</Text>
              
              <View style={styles.rowInputs}>
                <FourDigitInput label="NÚMERO LÍMITE:" digits={p1Limit} setDigits={setP1Limit} />
              </View>

              {/* PANEL DE CONTROL DUAL: CHIPS Y DECODIFICADORES */}
              <View style={styles.togglesMasterContainer}>
                
                {/* Selector de Chips (7490 vs 7493) */}
                <View style={styles.toggleGroup}>
                  <Text style={styles.inputLabel}>TIPO DE INTEGRADO:</Text>
                  <View style={styles.decoderRow}>
                    {['MILES', 'CENTENAS', 'DECENAS', 'UNIDADES'].map((stage, i) => (
                      <TouchableOpacity 
                        key={`chip-${i}`} 
                        style={[styles.decBtn, p1Chips[i] === '7490' ? styles.chipBtn90 : styles.chipBtn93]}
                        onPress={() => toggleChip(i)}
                      >
                        <Text style={styles.decStageText}>{stage}</Text>
                        <Text style={styles.decChipText}>{p1Chips[i]}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Selector de Displays (DAC vs DCC) */}
                <View style={styles.toggleGroup}>
                  <Text style={styles.inputLabel}>TIPO DE DISPLAY:</Text>
                  <View style={styles.decoderRow}>
                    {['MILES', 'CENTENAS', 'DECENAS', 'UNIDADES'].map((stage, i) => (
                      <TouchableOpacity 
                        key={`dec-${i}`} 
                        style={[styles.decBtn, p1Decoders[i] === '7447' ? styles.decBtnDAC : styles.decBtnDCC]}
                        onPress={() => toggleDecoder(i)}
                      >
                        <Text style={styles.decStageText}>{stage}</Text>
                        <Text style={styles.decChipText}>{p1Decoders[i] === '7447' ? '7447 (DAC)' : '7448 (DCC)'}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

              </View>
            </View>
            
            {/* COMPONENTE VECTORIAL SVG 7490/7493 */}
            <Circuit7490Svg limitNum={getStr(p1Limit)} decoders={p1Decoders} chips={p1Chips} />
          </View>
        )}

        {/* --- PANTALLA PUNTO 2 --- */}
        {activeTab === 2 && (
          <View>
            <View style={styles.configPanel}>
              <Text style={styles.panelDesc}>Contador en Cascada Asíncrona (UP). Se requiere conectar U/D a Tierra (GND).</Text>
              <View style={styles.rowInputs}>
                <FourDigitInput label="INICIO (N1):" digits={p2Start} setDigits={setP2Start} />
                <Text style={styles.arrowText}>→</Text>
                <FourDigitInput label="LÍMITE (N2):" digits={p2End} setDigits={setP2End} />
              </View>
            </View>
            
            {/* COMPONENTE VECTORIAL SVG 74190 UP */}
            <Circuit74190Svg 
              title={`PUNTO 2: ${getStr(p2Start)} → ${getStr(p2End)} (UP)`} 
              startNum={getStr(p2Start)} 
              endNum={getStr(p2End)} 
              mode="UP" 
            />
          </View>
        )}

        {/* --- PANTALLA PUNTO 3 --- */}
        {activeTab === 3 && (
          <View>
            <View style={styles.configPanel}>
              <Text style={styles.panelDesc}>Contador en Cascada Asíncrona (DOWN). Se requiere conectar U/D a VCC.</Text>
              <View style={styles.rowInputs}>
                <FourDigitInput label="INICIO (N2):" digits={p3Start} setDigits={setP3Start} />
                <Text style={styles.arrowText}>→</Text>
                <FourDigitInput label="LÍMITE (N1):" digits={p3End} setDigits={setP3End} />
              </View>
            </View>

            {/* COMPONENTE VECTORIAL SVG 74190 DOWN */}
            <Circuit74190Svg 
              title={`PUNTO 3: ${getStr(p3Start)} → ${getStr(p3End)} (DOWN)`} 
              startNum={getStr(p3Start)} 
              endNum={getStr(p3End)} 
              mode="DOWN" 
            />
          </View>
        )}

        {/* 3. LEYENDA Y MATERIALES (ESTRICTO REGLAMENTO DEL PROFESOR) */}
        <View style={styles.legendBox}>
          <Text style={styles.legendTitle}>MATERIALES Y CONEXIONES (SEGÚN CORRECCIONES)</Text>
          <View style={styles.legendItem}>
            <View style={[styles.colorDot, {backgroundColor: '#ef4444'}]}/>
            <Text style={styles.legendText}>Rojo: VCC (+5Vcc) / Nivel Lógico Alto (1)</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.colorDot, {backgroundColor: '#3b82f6'}]}/>
            <Text style={styles.legendText}>Azul: GND (Tierra) / Nivel Lógico Bajo (0) - Obligatorio en CE y MS(7490)</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.colorDot, {backgroundColor: '#f97316'}]}/>
            <Text style={styles.legendText}>Naranja: Señales de Reloj (CK/CP), Cascadas y Puentes internos.</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.colorDot, {backgroundColor: '#fbbf24'}]}/>
            <Text style={styles.legendText}>Amarillo/Ámbar: Compuertas lógicas de interferencia (OR/AND) exclusivas del 7493.</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.colorDot, {backgroundColor: '#475569'}]}/>
            <Text style={styles.legendText}>Gris: Cables Neutros de Comunicación de Datos (Q hacia Decodificador).</Text>
          </View>
          
          <View style={styles.divider} />
          
          <Text style={[styles.legendText, {color: '#fbbf24', fontWeight: '900', marginBottom: 5}]}>
            ⚠️ NOTAS CRÍTICAS DE EVALUACIÓN:
          </Text>
          <Text style={styles.legendText}>• Los displays NO son "LEDs". En la lista de materiales debe decir explícitamente "DCC" (Cátodo Común) o "DAC" (Ánodo Común).</Text>
          <Text style={styles.legendText}>• La fuente de alimentación debe ser exactamente +5Vcc.</Text>
          <Text style={styles.legendText}>• Los decodificadores 7447 (DAC) tienen salidas activas en bajo; es OBLIGATORIO dibujarles el círculo de negación a las salidas.</Text>
          <Text style={styles.legendText}>• La conexión del decodificador al display requiere OBLIGATORIAMENTE 7 cables exactos rotulados (a, b, c, d, e, f, g).</Text>
          <Text style={styles.legendText}>• El 7493 debe conectarse con una compuerta interna AND para limitarlo a 9 (Reset 10) y una OR en los MR para recibir el bus maestro.</Text>
        </View>
        
        <View style={{ height: 50 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617' },
  
  // Header y Pestañas
  header: { backgroundColor: '#0f172a', borderBottomWidth: 1, borderBottomColor: '#1e293b' },
  mainTitle: { color: '#38bdf8', fontSize: 16, fontWeight: '900', letterSpacing: 2, textAlign: 'center', paddingVertical: 18 },
  tabsContainer: { flexDirection: 'row', width: '100%' },
  tabBtn: { flex: 1, paddingVertical: 14, alignItems: 'center', borderBottomWidth: 3, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: '#38bdf8', backgroundColor: '#1e293b' },
  tabText: { color: '#64748b', fontSize: 11, fontWeight: 'bold' },
  tabTextActive: { color: '#38bdf8', fontWeight: '900' },

  // Panel de Configuración
  configPanel: { padding: 25, backgroundColor: '#0f172a', borderBottomWidth: 1, borderBottomColor: '#1e293b', alignItems: 'center' },
  panelDesc: { color: '#94a3b8', fontSize: 12, marginBottom: 20, fontStyle: 'italic', textAlign: 'center', paddingHorizontal: 10 },
  rowInputs: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center' },
  arrowText: { color: '#475569', fontSize: 28, fontWeight: 'bold', marginHorizontal: 20, marginBottom: 5 },
  
  // Cajitas (FourDigitInput)
  inputGroup: { alignItems: 'center' },
  inputLabel: { color: '#fbbf24', fontSize: 11, fontWeight: '900', marginBottom: 8, letterSpacing: 1 },
  boxesRow: { flexDirection: 'row', gap: 6 },
  digitBox: { width: 45, height: 55, backgroundColor: '#1e293b', color: '#fff', fontSize: 26, fontWeight: '900', textAlign: 'center', borderRadius: 8, borderWidth: 2, borderColor: '#475569' },

  // --- NUEVOS ESTILOS: PANEL DUAL (CHIPS Y DECODIFICADORES) ---
  togglesMasterContainer: { 
    flexDirection: 'row', 
    justifyContent: 'center', 
    width: '100%', 
    marginTop: 25, 
    flexWrap: 'wrap', 
    gap: 30 // Espacio entre los dos bloques de botones
  },
  toggleGroup: { 
    alignItems: 'center' 
  },
  decoderRow: { 
    flexDirection: 'row', 
    gap: 8, 
    justifyContent: 'center' 
  },
  decBtn: { 
    paddingVertical: 8, 
    paddingHorizontal: 10, 
    borderRadius: 6, 
    borderWidth: 2, 
    alignItems: 'center', 
    width: 90 
  },
  // Colores de los botones
  decBtnDAC: { backgroundColor: '#450a0a', borderColor: '#ef4444' }, // Rojo
  decBtnDCC: { backgroundColor: '#064e3b', borderColor: '#22c55e' }, // Verde
  chipBtn90: { backgroundColor: '#082f49', borderColor: '#38bdf8' }, // Azul claro
  chipBtn93: { backgroundColor: '#4c1d95', borderColor: '#a78bfa' }, // Morado
  
  decStageText: { color: '#cbd5e1', fontSize: 9, fontWeight: 'bold', marginBottom: 2 },
  decChipText: { color: '#fff', fontSize: 11, fontWeight: '900' },

  mainScroll: { flex: 1 },

  // Leyenda
  legendBox: { margin: 20, padding: 20, backgroundColor: '#0f172a', borderRadius: 8, borderWidth: 1, borderColor: '#ef4444' }, 
  legendTitle: { color: '#ef4444', fontSize: 12, fontWeight: '900', marginBottom: 15, letterSpacing: 1, textAlign: 'center' },
  legendItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  colorDot: { width: 14, height: 14, borderRadius: 7, marginRight: 12 },
  legendText: { color: '#cbd5e1', fontSize: 12, lineHeight: 18, marginBottom: 4, flex: 1 },
  divider: { height: 1, backgroundColor: '#334155', marginVertical: 15 }
});