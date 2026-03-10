import React from 'react';
import { View, StyleSheet, ScrollView, Text } from 'react-native';
import Svg, { Rect, Text as SvgText, Path, Circle, Polyline, G, Line } from 'react-native-svg';

export default function Circuit7490Svg({ limitNum, decoders }) {
  const c_VCC = '#ef4444'; // Rojo (Bus de Reset)
  const c_GND = '#3b82f6'; // Azul (Tierra)
  const c_CLK = '#f97316'; // Naranja (Reloj)
  const c_WIRE = '#475569'; // Gris (Cables a Display)

  // 1. CÁLCULO DEL RESET (Regla del Número Siguiente)
  const resetValue = limitNum.includes('-') ? -1 : parseInt(limitNum) + 1;
  let resetStr = '----';
  if (resetValue >= 0) {
    resetStr = resetValue.toString().padStart(4, '0');
    if (resetStr.length > 4) resetStr = resetStr.slice(-4);
  }

  // --- COORDENADAS BASE ---
  const START_X = 100; 
  const START_Y = 140; 
  const GAP_X = 240; 
  const CHIP_W = 120;
  const CHIP_H = 80;
  const DEC_W = 135; 

  // 2. DETECCIÓN DINÁMICA DE CABLES DE RESET (El corazón de tu petición)
  // Busca exactamente qué pines Q se encienden en el número de reseteo
  const activeConnections = [];
  if (resetStr !== '----') {
    for (let i = 0; i < 4; i++) {
      const digitChar = resetStr[i];
      const bin = parseInt(digitChar, 10).toString(2).padStart(4, '0');
      ['Q3', 'Q2', 'Q1', 'Q0'].forEach((pin, pIdx) => {
        if (bin[pIdx] === '1') {
          const x = START_X + i * GAP_X;
          const pinX = x + 25 + pIdx * 23;
          activeConnections.push({ chipIdx: i, pinName: pin, pinX });
        }
      });
    }
  }

  // 3. MATEMÁTICA DE LA COMPUERTA AND (Posición dinámica fiel a tu dibujo)
  // Coordenadas extremas de los chips para los límites de los cables
  const firstMR1_X = START_X + 30;
  const lastMR2_X = START_X + 3 * GAP_X + 50;

  // Calculamos la posición de la AND justo a la derecha del último pin activo
  const maxPinX = activeConnections.length > 0 ? Math.max(...activeConnections.map(c => c.pinX)) : lastMR2_X;
  const gateX = maxPinX + 40; 
  const gateY = START_Y + CHIP_H + 30; // Debajo de los chips
  const gateW = 40;
  const gateH = Math.max(35, activeConnections.length * 12 + 10);
  const andOutputY = gateY + gateH / 2;
  const riserX = gateX + gateW + 20; // Por donde sube el cable principal

  // El Bus de arriba se corta exactamente donde sube el cable de la AND o en el último chip
  const topBusEndX = Math.max(lastMR2_X, riserX);

  return (
    <View style={styles.section}>
      <ScrollView horizontal showsHorizontalScrollIndicator={true} style={styles.canvasContainer}>
        <Svg width={Math.max(1250, riserX + 50)} height="750">
          
          {/* ==========================================
              CAPA 1: CABLES GRISES (Q hacia Decodificador)
              ========================================== */}
          {[0, 1, 2, 3].map((i) => {
            const x = START_X + i * GAP_X;
            return ['Q3', 'Q2', 'Q1', 'Q0'].map((pin, pIdx) => {
              const pinX = x + 25 + pIdx * 23;
              return (
                <Line key={`gray-${i}-${pIdx}`} x1={pinX} y1={START_Y + CHIP_H} x2={pinX} y2={START_Y + CHIP_H + 130} stroke={c_WIRE} strokeWidth="2" />
              );
            });
          })}

          {/* ==========================================
              CAPA 2: COMPUERTA AND Y BUS DE RESET (Tus rayones rojos)
              ========================================== */}
          <G>
            {/* Dibujo de la compuerta AND (Auntando a la derecha) */}
            <Path 
              d={`M ${gateX} ${gateY} L ${gateX + gateW/2} ${gateY} C ${gateX + gateW + 15} ${gateY}, ${gateX + gateW + 15} ${gateY + gateH}, ${gateX + gateW/2} ${gateY + gateH} L ${gateX} ${gateY + gateH} Z`} 
              fill="#1e293b" stroke={c_VCC} strokeWidth="2" 
            />
            <SvgText x={gateX + 5} y={andOutputY + 4} fill={c_VCC} fontSize="11" fontWeight="bold">AND</SvgText>
            
            {/* Bus de Salida: Sale de la AND -> Sube -> Cruza a la izquierda sobre los chips */}
            <Polyline 
              points={`${gateX + gateW + 6},${andOutputY} ${riserX},${andOutputY} ${riserX},${START_Y - 50}`} 
              fill="none" stroke={c_VCC} strokeWidth="3" 
            />
            {/* La línea superior que se corta exactamente donde debe */}
            <Line x1={firstMR1_X} y1={START_Y - 50} x2={topBusEndX} y2={START_Y - 50} stroke={c_VCC} strokeWidth="3" />
            
            <SvgText x={firstMR1_X} y={START_Y - 58} fill={c_VCC} fontSize="12" fontWeight="bold">
              Bus Master Reset (Se activa con la combinación del número {resetValue})
            </SvgText>

            {/* Cables Rojos que Toman las Señales Q y las llevan a la AND */}
            {activeConnections.map((conn, idx) => {
              const tapY = gateY + 8 + idx * 12; // Reparte los cables verticalmente
              return (
                <G key={`feedback-${idx}`}>
                  {/* Punto de soldadura sobre el cable gris de Q */}
                  <Circle cx={conn.pinX} cy={tapY} r="4" fill={c_VCC} /> 
                  {/* Cable viajando hacia la derecha a la compuerta AND */}
                  <Line x1={conn.pinX} y1={tapY} x2={gateX} y2={tapY} stroke={c_VCC} strokeWidth="2.5" /> 
                </G>
              );
            })}
          </G>

          {/* ==========================================
              CAPA 3: CHIPS 7490/7493 Y CASCADAS
              ========================================== */}
          {[0, 1, 2, 3].map((i) => {
            const x = START_X + i * GAP_X; 
            const is7493 = i === 1; // Trampa: Centenas es 7493
            const isDAC = decoders[i] === '7447';
            const themeColor = '#38bdf8'; 

            return (
              <G key={`stage-${i}`}>
                {/* --- A. CONTADOR PRINCIPAL --- */}
                <Rect x={x} y={START_Y} width={CHIP_W} height={CHIP_H} fill="#0f172a" stroke={themeColor} strokeWidth="2" rx="4" />
                <Path d={`M ${x + CHIP_W/2 - 10} ${START_Y} A 10 10 0 0 0 ${x + CHIP_W/2 + 10} ${START_Y}`} fill="#020617" />
                <SvgText x={x + CHIP_W/2} y={START_Y + 45} fill={themeColor} fontSize="22" fontWeight="900" textAnchor="middle">
                  {is7493 ? '7493' : '7490'}
                </SvgText>
                
                {/* Pines MR conectándose al Bus Rojo de Arriba */}
                <G>
                  <Line x1={x + 30} y1={START_Y} x2={x + 30} y2={START_Y - 20} stroke="#475569" strokeWidth="2" />
                  <SvgText x={x + 30} y={START_Y + 12} fill="#94a3b8" fontSize="8" textAnchor="middle">MR1</SvgText>
                  <Polyline points={`${x+30},${START_Y-20} ${x+30},${START_Y-50}`} fill="none" stroke={c_VCC} strokeWidth="2.5" />
                  <Circle cx={x+30} cy={START_Y-50} r="4" fill={c_VCC} /> {/* Soldadura al Bus */}

                  <Line x1={x + 50} y1={START_Y} x2={x + 50} y2={START_Y - 20} stroke="#475569" strokeWidth="2" />
                  <SvgText x={x + 50} y={START_Y + 12} fill="#94a3b8" fontSize="8" textAnchor="middle">MR2</SvgText>
                  <Polyline points={`${x+50},${START_Y-20} ${x+50},${START_Y-50}`} fill="none" stroke={c_VCC} strokeWidth="2.5" />
                  <Circle cx={x+50} cy={START_Y-50} r="4" fill={c_VCC} />
                  
                  {/* Pines MS a Tierra (Solo 7490) */}
                  {!is7493 && (
                    <G>
                      <Line x1={x+75} y1={START_Y} x2={x+75} y2={START_Y-15} stroke="#475569" strokeWidth="2" />
                      <SvgText x={x+75} y={START_Y+12} fill="#94a3b8" fontSize="8" textAnchor="middle">MS1</SvgText>
                      <Line x1={x+95} y1={START_Y} x2={x+95} y2={START_Y-15} stroke="#475569" strokeWidth="2" />
                      <SvgText x={x+95} y={START_Y+12} fill="#94a3b8" fontSize="8" textAnchor="middle">MS2</SvgText>
                      <Polyline points={`${x+75},${START_Y-15} ${x+75},${START_Y-25} ${x+95},${START_Y-25} ${x+95},${START_Y-15}`} fill="none" stroke={c_GND} strokeWidth="2" />
                      <Path d={`M ${x+75} ${START_Y-25} L ${x+95} ${START_Y-25} M ${x+80} ${START_Y-29} L ${x+90} ${START_Y-29} M ${x+83} ${START_Y-33} L ${x+87} ${START_Y-33}`} stroke={c_GND} strokeWidth="1.5" />
                    </G>
                  )}
                </G>

                {/* Relojes y Cascada */}
                <SvgText x={x + CHIP_W - 10} y={START_Y + 33} fill="#94a3b8" fontSize="8" textAnchor="end">CK0</SvgText>
                <Line x1={x + CHIP_W} y1={START_Y + 30} x2={x + CHIP_W + 15} y2={START_Y + 30} stroke={c_CLK} strokeWidth="2" />
                <Circle cx={x + CHIP_W + 18} cy={START_Y + 30} r="3" fill="#0f172a" stroke={c_CLK} strokeWidth="1.5" /> 

                <SvgText x={x + CHIP_W - 10} y={START_Y + 63} fill="#94a3b8" fontSize="8" textAnchor="end">CK1</SvgText>
                <Line x1={x + CHIP_W} y1={START_Y + 60} x2={x + CHIP_W + 15} y2={START_Y + 60} stroke={c_CLK} strokeWidth="2" />
                <Circle cx={x + CHIP_W + 18} cy={START_Y + 60} r="3" fill="#0f172a" stroke={c_CLK} strokeWidth="1.5" /> 

                {/* PUENTE INTERNO OBLIGATORIO: Q0 -> CK1 */}
                <Polyline points={`${x+94},${START_Y+CHIP_H} ${x+94},${START_Y+CHIP_H+15} ${x+145},${START_Y+CHIP_H+15} ${x+145},${START_Y+60} ${x+CHIP_W+21},${START_Y+60}`} fill="none" stroke={c_CLK} strokeWidth="2.5" />

                {/* CASCADA: Sale de Q3 y entra a CK0 del chip anterior */}
                {i > 0 && (
                  <G>
                    <Polyline 
                      points={`${x+25},${START_Y+CHIP_H+15} ${x+25},${START_Y+CHIP_H+30} ${x - GAP_X + CHIP_W + 35},${START_Y+CHIP_H+30} ${x - GAP_X + CHIP_W + 35},${START_Y+30} ${x - GAP_X + CHIP_W + 21},${START_Y+30}`} 
                      fill="none" stroke={c_CLK} strokeWidth="2.5" 
                    />
                    <Circle cx={x+25} cy={START_Y+CHIP_H+15} r="3" fill={c_CLK} />
                    <Path d={`M ${x - GAP_X + CHIP_W + 21} ${START_Y+30} L ${x - GAP_X + CHIP_W + 28} ${START_Y+26} L ${x - GAP_X + CHIP_W + 28} ${START_Y+34} Z`} fill={c_CLK} />
                  </G>
                )}

                {i === 3 && (
                  <G>
                    <Line x1={x + CHIP_W + 21} y1={START_Y + 30} x2={x + CHIP_W + 60} y2={START_Y + 30} stroke={c_CLK} strokeWidth="2.5" />
                    <SvgText x={x + CHIP_W + 65} y={START_Y + 34} fill={c_CLK} fontSize="14" fontWeight="bold">555</SvgText>
                  </G>
                )}

                {['Q3', 'Q2', 'Q1', 'Q0'].map((pin, pIdx) => (
                  <SvgText key={`q-text-${pIdx}`} x={x + 25 + pIdx * 23} y={START_Y + CHIP_H - 5} fill="#94a3b8" fontSize="8" textAnchor="middle">{pin}</SvgText>
                ))}

                {/* --- B. DECODIFICADOR Y PINES LT/RBI (El círculo de la foto) --- */}
                <G y={START_Y + CHIP_H + 130}>
                  <Rect x={x+5} y="0" width={DEC_W-10} height="50" fill="#0f172a" stroke={isDAC ? c_VCC : c_GND} strokeWidth="2" rx="4" />
                  <SvgText x={x + DEC_W/2} y="30" fill={isDAC ? c_VCC : c_GND} fontSize="14" fontWeight="bold" textAnchor="middle">{isDAC ? '7447 (DAC)' : '7448 (DCC)'}</SvgText>
                  
                  {['D', 'C', 'B', 'A'].map((pin, pIdx) => (
                     <SvgText key={`dec-in-${pIdx}`} x={x + 25 + pIdx * 23} y="12" fill="#94a3b8" fontSize="8" textAnchor="middle">{pin}</SvgText>
                  ))}

                  {/* PINES LT Y RBI PUENTEADOS A +VCC */}
                  <G>
                    <Line x1={x + 105} y1="0" x2={x + 105} y2="-15" stroke="#475569" strokeWidth="2" />
                    <SvgText x={x + 105} y="12" fill="#94a3b8" fontSize="8" textAnchor="middle">LT</SvgText>
                    <Line x1={x + 120} y1="0" x2={x + 120} y2="-15" stroke="#475569" strokeWidth="2" />
                    <SvgText x={x + 120} y="12" fill="#94a3b8" fontSize="8" textAnchor="middle">RBI</SvgText>
                    
                    <Polyline points={`${x+105},-15 ${x+105},-25 ${x+120},-25 ${x+120},-15`} fill="none" stroke={c_VCC} strokeWidth="2" />
                    <Line x1={x+112.5} y1="-25" x2={x+112.5} y2="-35" stroke={c_VCC} strokeWidth="2" />
                    <Circle cx={x+112.5} cy="-35" r="3" fill="none" stroke={c_VCC} strokeWidth="1.5" />
                    <SvgText x={x+118} y="-32" fill={c_VCC} fontSize="9" fontWeight="bold">+VCC</SvgText>
                  </G>

                  {['a','b','c','d','e','f','g'].map((seg, sIdx) => {
                    const sX = x + 15 + sIdx * 16;
                    return (
                      <G key={`seg-${sIdx}`}>
                        {isDAC && <Circle cx={sX} cy="52" r="3" fill="#0f172a" stroke={c_VCC} strokeWidth="1.5" />}
                        <Line x1={sX} y1={isDAC ? 55 : 50} x2={sX} y2="100" stroke={c_WIRE} strokeWidth="2" />
                        <SvgText x={sX} y="75" fill="#fbbf24" fontSize="9" fontWeight="bold" textAnchor="middle">{seg}</SvgText>
                      </G>
                    );
                  })}
                </G>

                {/* --- C. DISPLAY DE 7 SEGMENTOS --- */}
                <G y={START_Y + CHIP_H + 130 + 100}>
                  <Rect x={x+20} y="0" width={DEC_W-40} height="70" fill="#000" stroke="#334155" strokeWidth="3" rx="6" />
                  <SvgText x={x + DEC_W/2} y="55" fill={isDAC ? c_VCC : c_GND} fontSize="55" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
                    {limitNum[i] !== '-' ? limitNum[i] : '-'}
                  </SvgText>
                  
                  <G y="70">
                    <Line x1={x+DEC_W/2} y1="0" x2={x+DEC_W/2} y2="10" stroke="#475569" strokeWidth="2" />
                    <Polyline points={`${x+DEC_W/2},10 ${x+DEC_W/2-5},13 ${x+DEC_W/2+5},19 ${x+DEC_W/2-5},25 ${x+DEC_W/2+5},31 ${x+DEC_W/2},34`} fill="none" stroke="#64748b" strokeWidth="2" />
                    <Line x1={x+DEC_W/2} y1="34" x2={x+DEC_W/2} y2="44" stroke="#475569" strokeWidth="2" />
                    
                    {isDAC ? (
                      <Circle cx={x+DEC_W/2} cy="47" r="3" fill="none" stroke={c_VCC} strokeWidth="1.5" />
                    ) : (
                      <Path d={`M ${x+DEC_W/2-10} ${44} L ${x+DEC_W/2+10} ${44} M ${x+DEC_W/2-7} ${48} L ${x+DEC_W/2+7} ${48} M ${x+DEC_W/2-4} ${52} L ${x+DEC_W/2+4} ${52}`} stroke={c_GND} strokeWidth="1.5" />
                    )}
                    <SvgText x={x+DEC_W/2+12} y="30" fill="#94a3b8" fontSize="10">1kΩ</SvgText>
                  </G>
                </G>

              </G>
            );
          })}
        </Svg>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { borderBottomWidth: 1, borderBottomColor: '#1e293b', paddingBottom: 20, marginTop: 10 },
  canvasContainer: { backgroundColor: '#020617', paddingVertical: 10, borderWidth: 1, borderColor: '#1e293b', marginHorizontal: 20, borderRadius: 8 }
});