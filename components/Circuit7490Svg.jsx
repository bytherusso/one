import React from 'react';
import { View, StyleSheet, ScrollView, Text } from 'react-native';
import Svg, { Rect, Text as SvgText, Path, Circle, Polyline, G, Line } from 'react-native-svg';

export default function Circuit7490Svg({ limitNum, decoders, chips }) {
  const c_VCC = '#ef4444'; // Rojo (Reset / +VCC)
  const c_GND = '#3b82f6'; // Azul (Tierra)
  const c_CLK = '#f97316'; // Naranja (Cascadas)
  const c_WIRE = '#475569'; // Gris (Datos)
  const c_OR = '#fbbf24'; // Ámbar para compuertas exclusivas del 7493
  
  const resetValue = limitNum.includes('-') ? -1 : parseInt(limitNum) + 1;
  let resetStr = '----';
  if (resetValue >= 0) {
    resetStr = resetValue.toString().padStart(4, '0');
    if (resetStr.length > 4) resetStr = resetStr.slice(-4);
  }

  // Coordenadas base espaciadas para que todo respire
  const START_X = 140; 
  const START_Y = 160; 
  const GAP_X = 260; // Espacio extra para que quepan las compuertas del 7493
  const CHIP_W = 120;
  const CHIP_H = 80;
  const DEC_W = 135; 

  // Detección de pines Q activos para el Bus de Reset Global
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

  // Matemática de la Compuerta AND Maestra (Esquina inferior izquierda)
  const gateX = 60; 
  const gateY = START_Y + CHIP_H + 110; 
  const gateW = 40;
  const gateH = Math.max(35, activeConnections.length * 12 + 10);
  const andOutputY = gateY + gateH / 2;
  
  // Altura del Bus Rojo superior
  const globalBusY = START_Y - 70;
  const lastMR2_X = START_X + 3 * GAP_X + 50; 

  return (
    <View style={styles.section}>
      <ScrollView horizontal showsHorizontalScrollIndicator={true} style={styles.canvasContainer}>
        <Svg width="1350" height="850">
          
          {/* ==========================================
              CAPA 1: CABLES GRISES (Datos al Decodificador)
              ========================================== */}
          {[0, 1, 2, 3].map((i) => {
            const x = START_X + i * GAP_X;
            return ['Q3', 'Q2', 'Q1', 'Q0'].map((pin, pIdx) => {
              const pinX = x + 25 + pIdx * 23;
              return (
                <Line key={`gray-${i}-${pIdx}`} x1={pinX} y1={START_Y + CHIP_H} x2={pinX} y2={START_Y + CHIP_H + 200} stroke={c_WIRE} strokeWidth="2" />
              );
            });
          })}

          {/* ==========================================
              CAPA 2: COMPUERTA AND GLOBAL Y BUS DE RESET
              ========================================== */}
          <G>
            {/* Compuerta AND Maestra (Apunta a la izquierda) */}
            <Path d={`M ${gateX + gateW} ${gateY} L ${gateX + gateW} ${gateY + gateH} C ${gateX - 10} ${gateY + gateH}, ${gateX - 10} ${gateY}, ${gateX + gateW} ${gateY} Z`} fill="#1e293b" stroke={c_VCC} strokeWidth="2" />
            <SvgText x={gateX + 5} y={andOutputY + 4} fill={c_VCC} fontSize="11" fontWeight="bold">AND</SvgText>
            
            {/* Bus de Salida (Rojo): Sube y cruza por encima de todos */}
            <Polyline points={`${gateX},${andOutputY} 20,${andOutputY} 20,${globalBusY} ${lastMR2_X},${globalBusY}`} fill="none" stroke={c_VCC} strokeWidth="3" />
            <SvgText x={35} y={globalBusY - 8} fill={c_VCC} fontSize="12" fontWeight="bold">
              Bus Master Reset Global (Inyecta "1" cuando el circuito detecta el {resetValue})
            </SvgText>

            {/* Cables Rojos bajando de las 'Q' hacia la AND */}
            {activeConnections.map((conn, idx) => {
              const tapY = gateY + 5 + idx * 12; 
              return (
                <G key={`feedback-${idx}`}>
                  <Circle cx={conn.pinX} cy={tapY} r="4" fill={c_VCC} /> 
                  <Line x1={conn.pinX} y1={tapY} x2={gateX + gateW} y2={tapY} stroke={c_VCC} strokeWidth="2.5" /> 
                </G>
              );
            })}
          </G>

          {/* ==========================================
              CAPA 3: CHIPS 7490/7493, COMPUERTAS INTERNAS Y CASCADAS
              ========================================== */}
          {[0, 1, 2, 3].map((i) => {
            const x = START_X + i * GAP_X; 
            const is7493 = chips[i] === '7493'; // Lectura dinámica del estado
            const isDAC = decoders[i] === '7447';
            const themeColor = is7493 ? '#a78bfa' : '#38bdf8'; 

            return (
              <G key={`stage-${i}`}>
                {/* CHIP PRINCIPAL */}
                <Rect x={x} y={START_Y} width={CHIP_W} height={CHIP_H} fill="#0f172a" stroke={themeColor} strokeWidth="2" rx="4" />
                <Path d={`M ${x + CHIP_W/2 - 10} ${START_Y} A 10 10 0 0 0 ${x + CHIP_W/2 + 10} ${START_Y}`} fill="#020617" />
                <SvgText x={x + CHIP_W/2} y={START_Y + 45} fill={themeColor} fontSize="22" fontWeight="900" textAnchor="middle">
                  {is7493 ? '7493' : '7490'}
                </SvgText>
                {is7493 && <SvgText x={x + CHIP_W/2} y={START_Y + 60} fill={c_OR} fontSize="8" textAnchor="middle">Req. Lógica Externa</SvgText>}

                {/* --- LÓGICA DE RESET 7493 (TUS CÍRCULOS) --- */}
                {is7493 ? (
                  <G>
                    {/* 1. COMPUERTA AND INTERNA (Derecha, espacio limpio sin superponer) */}
                    <Path d={`M ${x+125} ${START_Y+CHIP_H+30} L ${x+125} ${START_Y+CHIP_H+60} C ${x+155} ${START_Y+CHIP_H+60}, ${x+155} ${START_Y+CHIP_H+30}, ${x+125} ${START_Y+CHIP_H+30} Z`} fill="#1e293b" stroke={c_OR} strokeWidth="1.5" />
                    <SvgText x={x+130} y={START_Y+CHIP_H+48} fill={c_OR} fontSize="8" fontWeight="bold">AND</SvgText>
                    <SvgText x={x+160} y={START_Y+CHIP_H+48} fill={c_OR} fontSize="8" fontStyle="italic">Reset 10</SvgText>
                    
                    {/* Taps de Q3 y Q1 viajando LIMPIAMENTE hacia la derecha a la AND */}
                    <Circle cx={x+25} cy={START_Y+CHIP_H+40} r="3" fill={c_OR} />
                    <Line x1={x+25} y1={START_Y+CHIP_H+40} x2={x+125} y2={START_Y+CHIP_H+40} stroke={c_OR} strokeWidth="1.5" />
                    <Circle cx={x+71} cy={START_Y+CHIP_H+50} r="3" fill={c_OR} />
                    <Line x1={x+71} y1={START_Y+CHIP_H+50} x2={x+125} y2={START_Y+CHIP_H+50} stroke={c_OR} strokeWidth="1.5" />

                    {/* 2. COMPUERTA OR SUPERIOR (Forma de escudo) */}
                    <Path d={`M ${x+20} ${START_Y-45} Q ${x+40} ${START_Y-35} ${x+60} ${START_Y-45} Q ${x+55} ${START_Y-15} ${x+40} ${START_Y-15} Q ${x+25} ${START_Y-15} ${x+20} ${START_Y-45} Z`} fill="#1e293b" stroke={c_OR} strokeWidth="2" />
                    <SvgText x={x+33} y={START_Y-25} fill={c_OR} fontSize="10" fontWeight="bold">OR</SvgText>

                    {/* Ruteo de la AND interna subiendo a la derecha de la OR */}
                    <Polyline points={`${x+148},${START_Y+CHIP_H+45} ${x+165},${START_Y+CHIP_H+45} ${x+165},${START_Y-35} ${x+55},${START_Y-35}`} fill="none" stroke={c_OR} strokeWidth="1.5" />

                    {/* Ruteo del Bus Global bajando a la izquierda de la OR */}
                    <Line x1={x+25} y1={globalBusY} x2={x+25} y2={START_Y-35} stroke={c_VCC} strokeWidth="2" />
                    <Circle cx={x+25} cy={globalBusY} r="4" fill={c_VCC} />

                    {/* Ruteo de la salida de la OR repartiéndose a MR1 y MR2 */}
                    <Line x1={x+40} y1={START_Y-15} x2={x+40} y2={START_Y-8} stroke={c_OR} strokeWidth="2" />
                    <Polyline points={`${x+30},${START_Y-8} ${x+50},${START_Y-8}`} fill="none" stroke={c_OR} strokeWidth="2" />
                    <Line x1={x+30} y1={START_Y-8} x2={x+30} y2={START_Y} stroke={c_OR} strokeWidth="2" />
                    <SvgText x={x+30} y={START_Y+12} fill="#94a3b8" fontSize="8" textAnchor="middle">MR1</SvgText>
                    <Line x1={x+50} y1={START_Y-8} x2={x+50} y2={START_Y} stroke={c_OR} strokeWidth="2" />
                    <SvgText x={x+50} y={START_Y+12} fill="#94a3b8" fontSize="8" textAnchor="middle">MR2</SvgText>
                  </G>
                ) : (
                  // --- LÓGICA DE RESET 7490 (DIRECTA AL BUS) ---
                  <G>
                    <Line x1={x+30} y1={START_Y} x2={x+30} y2={START_Y-20} stroke="#475569" strokeWidth="2" />
                    <SvgText x={x+30} y={START_Y+12} fill="#94a3b8" fontSize="8" textAnchor="middle">MR1</SvgText>
                    <Polyline points={`${x+30},${START_Y-20} ${x+30},${globalBusY}`} fill="none" stroke={c_VCC} strokeWidth="2.5" />
                    <Circle cx={x+30} cy={globalBusY} r="4" fill={c_VCC} />

                    <Line x1={x+50} y1={START_Y} x2={x+50} y2={START_Y-20} stroke="#475569" strokeWidth="2" />
                    <SvgText x={x+50} y={START_Y+12} fill="#94a3b8" fontSize="8" textAnchor="middle">MR2</SvgText>
                    <Polyline points={`${x+50},${START_Y-20} ${x+50},${globalBusY}`} fill="none" stroke={c_VCC} strokeWidth="2.5" />
                    <Circle cx={x+50} cy={globalBusY} r="4" fill={c_VCC} />
                    
                    {/* MS a Tierra */}
                    <Line x1={x+75} y1={START_Y} x2={x+75} y2={START_Y-15} stroke="#475569" strokeWidth="2" />
                    <SvgText x={x+75} y={START_Y+12} fill="#94a3b8" fontSize="8" textAnchor="middle">MS1</SvgText>
                    <Line x1={x+95} y1={START_Y} x2={x+95} y2={START_Y-15} stroke="#475569" strokeWidth="2" />
                    <SvgText x={x+95} y={START_Y+12} fill="#94a3b8" fontSize="8" textAnchor="middle">MS2</SvgText>
                    <Polyline points={`${x+75},${START_Y-15} ${x+75},${START_Y-25} ${x+95},${START_Y-25} ${x+95},${START_Y-15}`} fill="none" stroke={c_GND} strokeWidth="2" />
                    <Path d={`M ${x+75} ${START_Y-25} L ${x+95} ${START_Y-25} M ${x+80} ${START_Y-29} L ${x+90} ${START_Y-29} M ${x+83} ${START_Y-33} L ${x+87} ${START_Y-33}`} stroke={c_GND} strokeWidth="1.5" />
                  </G>
                )}

                {/* --- RELOJES Y CASCADAS --- */}
                <SvgText x={x + CHIP_W - 10} y={START_Y + 33} fill="#94a3b8" fontSize="8" textAnchor="end">CK0</SvgText>
                <Line x1={x + CHIP_W} y1={START_Y + 30} x2={x + CHIP_W + 15} y2={START_Y + 30} stroke={c_CLK} strokeWidth="2" />
                <Circle cx={x + CHIP_W + 18} cy={START_Y + 30} r="3" fill="#0f172a" stroke={c_CLK} strokeWidth="1.5" /> 

                <SvgText x={x + CHIP_W - 10} y={START_Y + 63} fill="#94a3b8" fontSize="8" textAnchor="end">CK1</SvgText>
                <Line x1={x + CHIP_W} y1={START_Y + 60} x2={x + CHIP_W + 15} y2={START_Y + 60} stroke={c_CLK} strokeWidth="2" />
                <Circle cx={x + CHIP_W + 18} cy={START_Y + 60} r="3" fill="#0f172a" stroke={c_CLK} strokeWidth="1.5" /> 

                {/* Puente Q0 -> CK1 */}
                <Polyline points={`${x+94},${START_Y+CHIP_H} ${x+94},${START_Y+CHIP_H+15} ${x+145},${START_Y+CHIP_H+15} ${x+145},${START_Y+60} ${x+CHIP_W+21},${START_Y+60}`} fill="none" stroke={c_CLK} strokeWidth="2.5" />

                {/* CASCADA ORTOGONAL LIMPIA (Evita la compuerta AND) */}
                {i > 0 && (
                  <G>
                    <Polyline 
                      points={`${x+25},${START_Y+CHIP_H+20} ${x+25},${START_Y+CHIP_H+80} ${x - GAP_X + CHIP_W + 40},${START_Y+CHIP_H+80} ${x - GAP_X + CHIP_W + 40},${START_Y+30} ${x - GAP_X + CHIP_W + 21},${START_Y+30}`} 
                      fill="none" stroke={c_CLK} strokeWidth="2.5" 
                    />
                    <Circle cx={x+25} cy={START_Y+CHIP_H+20} r="3" fill={c_CLK} />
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

                {/* --- B. DECODIFICADORES CON PINES LT Y RBI (MANTENIDOS) --- */}
                <G y={START_Y + CHIP_H + 200}>
                  <Rect x={x+5} y="0" width={DEC_W-10} height="50" fill="#0f172a" stroke={isDAC ? '#ef4444' : '#22c55e'} strokeWidth="2" rx="4" />
                  <SvgText x={x + DEC_W/2} y="30" fill={isDAC ? '#ef4444' : '#22c55e'} fontSize="14" fontWeight="bold" textAnchor="middle">{isDAC ? '7447 (DAC)' : '7448 (DCC)'}</SvgText>
                  
                  {['D', 'C', 'B', 'A'].map((pin, pIdx) => (
                     <SvgText key={`dec-in-${pIdx}`} x={x + 25 + pIdx * 23} y="12" fill="#94a3b8" fontSize="8" textAnchor="middle">{pin}</SvgText>
                  ))}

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

                {/* --- C. DISPLAYS --- */}
                <G y={START_Y + CHIP_H + 200 + 100}>
                  <Rect x={x+20} y="0" width={DEC_W-40} height="70" fill="#000" stroke="#334155" strokeWidth="3" rx="6" />
                  <SvgText x={x + DEC_W/2} y="55" fill={isDAC ? '#ef4444' : '#22c55e'} fontSize="55" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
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