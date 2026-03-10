import React from 'react';
import { View, StyleSheet, ScrollView, Text } from 'react-native';
import Svg, { Rect, Text as SvgText, Path, Circle, Polyline, G, Line } from 'react-native-svg';

export default function Circuit74190Svg({ title, startNum, endNum, mode }) {
  const isUp = mode === 'UP';
  const themeColor = isUp ? '#fbbf24' : '#10b981'; 

  const c_VCC = '#ef4444'; // Rojo (1 Lógico)
  const c_GND = '#3b82f6'; // Azul (0 Lógico)
  const c_CLK = '#f97316'; // Naranja
  const c_WIRE = '#475569'; // Gris
  const c_GATE = '#fbbf24'; // Ámbar para las compuertas lógicas

  // 1. CÁLCULO DE LA CONDICIÓN DE CARGA
  const loadCondition = endNum.includes('-') ? -1 : (isUp ? parseInt(endNum) + 1 : parseInt(endNum) - 1);
  let loadStr = '----';
  if (loadCondition >= 0) {
    loadStr = loadCondition.toString().padStart(4, '0');
    if (loadStr.length > 4) loadStr = loadStr.slice(-4);
  }

  const getBits = (digitChar) => {
    if (!digitChar || digitChar === '-') return ['0', '0', '0', '0'];
    return parseInt(digitChar, 10).toString(2).padStart(4, '0').split('');
  };

  const START_X = 140; 
  const START_Y = 160; 
  const GAP_X = 350; // Amplio para las zonas de lógica
  const CHIP_W = 120;
  const CHIP_H = 80;
  const DEC_W = 135;

  // 2. DETECCIÓN DINÁMICA
  const activeConnections = [];
  if (loadStr !== '----') {
    for (let i = 0; i < 4; i++) {
      const digitChar = loadStr[i];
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

  const plBusY = START_Y - 60;
  const lastPL_X = START_X + 3 * GAP_X + CHIP_W - 15; 

  // --- MOTOR INTELIGENTE DE CASCADA (ESCALERA LÓGICA EN LOS GAPS) ---
  const renderCascade = () => {
    if (activeConnections.length === 0) return null;

    let previousX = null;
    let previousY = null;
    let currentY = START_Y + CHIP_H + 80; 
    const elements = [];

    // Recorremos de derecha a izquierda
    for (let i = activeConnections.length - 1; i >= 0; i--) {
      const conn = activeConnections[i];
      const x = conn.pinX;
      const tapY = START_Y + CHIP_H + 20; 

      // Punto de soldadura en Q
      elements.push(<Circle key={`tap-${i}`} cx={x} cy={tapY} r="3" fill={c_VCC} />);
      
      const dropY = currentY - 15;

      if (isUp) {
        // === LÓGICA UP (ASCENDENTE) ===
        // El profesor dice: Bajan directos a la AND. (Color Rojo = 1)
        elements.push(<Line key={`drop-${i}`} x1={x} y1={tapY} x2={x} y2={currentY} stroke={c_VCC} strokeWidth="2" />);
      } else {
        // === LÓGICA DOWN (DESCENDENTE) ===
        // El profesor dice: Primero un Inversor (NOT). Luego a la OR.
        elements.push(<Line key={`drop-${i}`} x1={x} y1={tapY} x2={x} y2={dropY - 5} stroke={c_VCC} strokeWidth="2" />);
        elements.push(<Circle key={`not-${i}`} cx={x} cy={dropY} r="4" fill="#0f172a" stroke={c_GND} strokeWidth="2" />);
        elements.push(<SvgText key={`not-txt-${i}`} x={x + 6} y={dropY + 3} fill={c_GND} fontSize="7">NOT</SvgText>);
        // A partir de aquí el cable es Azul (0)
        elements.push(<Line key={`post-not-${i}`} x1={x} y1={dropY + 4} x2={x} y2={currentY} stroke={c_GND} strokeWidth="2" />);
      }

      if (i === activeConnections.length - 1) {
        previousX = x;
        previousY = currentY;
      } else {
        // DIBUJAR COMPUERTA EN EL ESPACIO VACÍO
        const gateRight = x - 25; 
        const gateLeft = gateRight - 20; 
        const wireColor = isUp ? c_VCC : c_GND; // Rojo para UP(AND), Azul para DOWN(OR)

        // Cables entrando a la compuerta
        elements.push(<Polyline key={`in2-${i}`} points={`${previousX},${previousY} ${gateRight + 15},${previousY} ${gateRight + 15},${currentY - 5} ${gateRight - 3},${currentY - 5}`} fill="none" stroke={wireColor} strokeWidth="2" />);
        elements.push(<Polyline key={`in1-${i}`} points={`${x},${currentY} ${x},${currentY + 5} ${gateRight - 3},${currentY + 5}`} fill="none" stroke={wireColor} strokeWidth="2" />);

        if (isUp) {
          // Dibuja Compuerta AND (Recta atrás, curva adelante)
          elements.push(<Path key={`and-${i}`} d={`M ${gateRight} ${currentY-10} L ${gateRight} ${currentY+10} C ${gateLeft-8} ${currentY+10}, ${gateLeft-8} ${currentY-10}, ${gateRight} ${currentY-10} Z`} fill="#1e293b" stroke={c_GATE} strokeWidth="2" />);
          elements.push(<SvgText key={`and-txt-${i}`} x={gateLeft + 2} y={currentY+3} fill={c_GATE} fontSize="7" fontWeight="bold">AND</SvgText>);
        } else {
          // Dibuja Compuerta OR (Curva atrás y adelante)
          elements.push(<Path key={`or-${i}`} d={`M ${gateRight} ${currentY-10} Q ${gateRight-8} ${currentY-10} ${gateLeft} ${currentY} Q ${gateRight-8} ${currentY+10} ${gateRight} ${currentY+10} Q ${gateRight-4} ${currentY} ${gateRight} ${currentY-10} Z`} fill="#1e293b" stroke={c_GATE} strokeWidth="2" />);
          elements.push(<SvgText key={`or-txt-${i}`} x={gateLeft + 2} y={currentY+3} fill={c_GATE} fontSize="7" fontWeight="bold">OR</SvgText>);
        }
        
        previousX = gateLeft;
        previousY = currentY;
      }
      currentY += 25; 
    }

    // --- SALIDA FINAL AL BUS PL ---
    if (previousX !== null) {
      if (isUp) {
        // UP: El profesor exige un INVERSOR al final de las AND.
        const notX = 80;
        elements.push(<Polyline key="final-wire" points={`${previousX},${previousY} ${notX + 15},${previousY}`} fill="none" stroke={c_VCC} strokeWidth="2" />);
        // Triángulo NOT
        elements.push(<Path key="final-not" d={`M ${notX + 15} ${previousY - 10} L ${notX + 15} ${previousY + 10} L ${notX} ${previousY} Z`} fill="#1e293b" stroke={c_GND} strokeWidth="2" />);
        elements.push(<Circle key="final-bubble" cx={notX - 4} cy={previousY} r="4" fill="#0f172a" stroke={c_GND} strokeWidth="2" />);
        elements.push(<SvgText key="final-not-txt" x={notX - 8} y={previousY - 12} fill={c_GND} fontSize="10" fontWeight="bold">NOT (7404)</SvgText>);
        
        // Nace el Bus Azul
        elements.push(<Polyline key="final-out" points={`${notX - 8},${previousY} 20,${previousY} 20,${plBusY} ${lastPL_X},${plBusY}`} fill="none" stroke={c_GND} strokeWidth="3" />);
      } else {
        // DOWN: Ya viene Azul desde las OR
        elements.push(<Polyline key="final-out" points={`${previousX},${previousY} 20,${previousY} 20,${plBusY} ${lastPL_X},${plBusY}`} fill="none" stroke={c_GND} strokeWidth="3" />);
      }
    }

    return elements;
  };

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: themeColor }]}>{title}</Text>
      <Text style={styles.sectionSub}>
        {isUp ? `Carga paralela activa en bajo al detectar el ${loadCondition} (Compuertas AND + NOT final)` : `Carga paralela activa en bajo al detectar el ${loadCondition} (Uso de De Morgan: NOTs + ORs en Cascada)`}
      </Text>
      
      <ScrollView horizontal showsHorizontalScrollIndicator={true} style={styles.canvasContainer}>
        <Svg width="1600" height="1000">
          
          {/* CAPA 1: CABLES GRISES (MÁS LARGOS) */}
          {[0, 1, 2, 3].map((i) => {
            const x = START_X + i * GAP_X;
            return ['Q3', 'Q2', 'Q1', 'Q0'].map((pin, pIdx) => {
              const pinX = x + 25 + pIdx * 23;
              return (
                <Line key={`gray-${i}-${pIdx}`} x1={pinX} y1={START_Y + CHIP_H} x2={pinX} y2={START_Y + CHIP_H + 300} stroke={c_WIRE} strokeWidth="2" />
              );
            });
          })}

          {/* CAPA 2: LA ESCALERA MÁGICA DE COMPUERTAS */}
          <G>
            {renderCascade()}
            <SvgText x={30} y={plBusY - 8} fill={c_GND} fontSize="12" fontWeight="bold">
              Bus PL Activo en Bajo (Inyecta "0" lógico al detectar el {loadCondition})
            </SvgText>
          </G>

          {/* CAPA 3: CHIPS 74190, DATOS INICIALES Y CASCADA INVERSA */}
          {[0, 1, 2, 3].map((i) => {
            const x = START_X + i * GAP_X; 
            const isDAC = isUp; 
            const bits = getBits(startNum[i]);

            return (
              <G key={`stage-${i}`}>
                {/* CONTADOR */}
                <Rect x={x} y={START_Y} width={CHIP_W} height={CHIP_H} fill="#0f172a" stroke={themeColor} strokeWidth="2" rx="4" />
                <Path d={`M ${x + CHIP_W/2 - 10} ${START_Y} A 10 10 0 0 0 ${x + CHIP_W/2 + 10} ${START_Y}`} fill="#020617" />
                <SvgText x={x + CHIP_W/2} y={START_Y + 45} fill={themeColor} fontSize="20" fontWeight="900" textAnchor="middle">74190</SvgText>

                {/* PINES SUPERIORES */}
                <G>
                  {['D3', 'D2', 'D1', 'D0'].map((pin, pIdx) => {
                    const pinX = x + 15 + pIdx * 20;
                    const isHigh = bits[pIdx] === '1';
                    const pColor = isHigh ? c_VCC : c_GND;
                    return (
                      <G key={`top-pin-${pIdx}`}>
                        <Line x1={pinX} y1={START_Y} x2={pinX} y2={START_Y - 20} stroke="#475569" strokeWidth="2" />
                        <SvgText x={pinX} y={START_Y + 12} fill="#94a3b8" fontSize="8" textAnchor="middle">{pin}</SvgText>
                        <Polyline points={`${pinX},${START_Y - 20} ${pinX},${START_Y - 35} ${pinX + (isHigh?8:-8)},${START_Y - 35}`} fill="none" stroke={pColor} strokeWidth="2" />
                        {isHigh ? (
                          <Circle cx={pinX+8} cy={START_Y-35} r="3" fill="none" stroke={c_VCC} strokeWidth="1.5" />
                        ) : (
                          <Path d={`M ${pinX-12} ${START_Y-35} L ${pinX-4} ${START_Y-35} M ${pinX-10} ${START_Y-31} L ${pinX-6} ${START_Y-31} M ${pinX-9} ${START_Y-27} L ${pinX-7} ${START_Y-27}`} stroke={c_GND} strokeWidth="1" />
                        )}
                      </G>
                    );
                  })}
                  <SvgText x={x + 45} y={START_Y - 50} fill="#cbd5e1" fontSize="10" fontStyle="italic" textAnchor="middle">Carga: {startNum[i]}</SvgText>

                  {/* Pin PL */}
                  <Line x1={x + CHIP_W - 15} y1={START_Y} x2={x + CHIP_W - 15} y2={plBusY} stroke={c_GND} strokeWidth="2.5" />
                  <SvgText x={x + CHIP_W - 15} y={START_Y + 12} fill="#94a3b8" fontSize="8" textAnchor="middle">PL</SvgText>
                  <Circle cx={x + CHIP_W - 15} cy={plBusY} r="4" fill={c_GND} />
                </G>

                {/* PINES INFERIORES */}
                <G>
                  <SvgText x={x + 105} y={START_Y + CHIP_H - 5} fill="#94a3b8" fontSize="8" textAnchor="middle">U/D</SvgText>
                  <Line x1={x + 105} y1={START_Y + CHIP_H} x2={x + 105} y2={START_Y + CHIP_H + 15} stroke={isUp ? c_GND : c_VCC} strokeWidth="2" />
                  
                  <SvgText x={x + 115} y={START_Y + CHIP_H - 15} fill="#94a3b8" fontSize="8" textAnchor="middle">CE</SvgText>
                  <Line x1={x + 115} y1={START_Y + CHIP_H} x2={x + 115} y2={START_Y + CHIP_H + 15} stroke={c_GND} strokeWidth="2" />
                  
                  {isUp ? (
                    <G>
                      <Polyline points={`${x+105},${START_Y+CHIP_H+15} ${x+105},${START_Y+CHIP_H+25} ${x+115},${START_Y+CHIP_H+25} ${x+115},${START_Y+CHIP_H+15}`} fill="none" stroke={c_GND} strokeWidth="2" />
                      <Path d={`M ${x+105} ${START_Y+CHIP_H+25} L ${x+115} ${START_Y+CHIP_H+25} M ${x+107} ${START_Y+CHIP_H+29} L ${x+113} ${START_Y+CHIP_H+29} M ${x+109} ${START_Y+CHIP_H+33} L ${x+111} ${START_Y+CHIP_H+33}`} stroke={c_GND} strokeWidth="1.5" />
                    </G>
                  ) : (
                    <G>
                      <Line x1={x+105} y1={START_Y+CHIP_H+15} x2={x+105} y2={START_Y+CHIP_H+25} stroke={c_VCC} strokeWidth="2" />
                      <Circle cx={x+105} cy={START_Y+CHIP_H+25} r="3" fill="none" stroke={c_VCC} strokeWidth="1.5" />
                      <SvgText x={x+105} y={START_Y+CHIP_H+35} fill={c_VCC} fontSize="8" textAnchor="middle">+VCC</SvgText>
                      
                      <Line x1={x+115} y1={START_Y+CHIP_H+15} x2={x+115} y2={START_Y+CHIP_H+25} stroke={c_GND} strokeWidth="2" />
                      <Path d={`M ${x+110} ${START_Y+CHIP_H+25} L ${x+120} ${START_Y+CHIP_H+25} M ${x+112} ${START_Y+CHIP_H+29} L ${x+118} ${START_Y+CHIP_H+29}`} stroke={c_GND} strokeWidth="1.5" />
                    </G>
                  )}
                </G>

                {/* CASCADA INVERSA */}
                <SvgText x={x + CHIP_W - 10} y={START_Y + 43} fill="#94a3b8" fontSize="8" textAnchor="end">CP</SvgText>
                <Line x1={x + CHIP_W} y1={START_Y + 40} x2={x + CHIP_W + 15} y2={START_Y + 40} stroke={c_CLK} strokeWidth="2" />
                <Path d={`M ${x + CHIP_W} ${START_Y + 40} L ${x + CHIP_W - 6} ${START_Y + 36} L ${x + CHIP_W - 6} ${START_Y + 44} Z`} fill="none" stroke="#94a3b8" strokeWidth="1"/>
                <Circle cx={x + CHIP_W + 18} cy={START_Y + 40} r="3" fill="#0f172a" stroke={c_CLK} strokeWidth="1.5" /> 

                <SvgText x={x + 15} y={START_Y + 43} fill="#94a3b8" fontSize="8" textAnchor="start">RC</SvgText>
                <Line x1={x} y1={START_Y + 40} x2={x - 15} y2={START_Y + 40} stroke={c_CLK} strokeWidth="2" />
                <Circle cx={x - 18} cy={START_Y + 40} r="3" fill="#0f172a" stroke={c_CLK} strokeWidth="1.5" /> 

                {i > 0 && (
                  <G>
                    <Line x1={x - 18} y1={START_Y + 40} x2={x - GAP_X + CHIP_W + 18} y2={START_Y + 40} stroke={c_CLK} strokeWidth="2.5" />
                    <Path d={`M ${x - GAP_X + CHIP_W + 25} ${START_Y + 40} L ${x - GAP_X + CHIP_W + 32} ${START_Y + 36} L ${x - GAP_X + CHIP_W + 32} ${START_Y + 44} Z`} fill={c_CLK} />
                  </G>
                )}

                {i === 3 && (
                  <G>
                    <Line x1={x + CHIP_W + 18} y1={START_Y + 40} x2={x + CHIP_W + 60} y2={START_Y + 40} stroke={c_CLK} strokeWidth="2.5" />
                    <SvgText x={x + CHIP_W + 65} y={START_Y + 44} fill={c_CLK} fontSize="14" fontWeight="bold">555</SvgText>
                  </G>
                )}

                {['Q3', 'Q2', 'Q1', 'Q0'].map((pin, pIdx) => (
                  <SvgText key={`q-text-${pIdx}`} x={x + 25 + pIdx * 23} y={START_Y + CHIP_H - 10} fill="#94a3b8" fontSize="8" textAnchor="middle">{pin}</SvgText>
                ))}

                {/* DECODIFICADOR */}
                <G y={START_Y + CHIP_H + 300}>
                  <Rect x={x+5} y="0" width={DEC_W-10} height="50" fill="#0f172a" stroke={isDAC ? c_VCC : c_GND} strokeWidth="2" rx="4" />
                  <SvgText x={x + DEC_W/2} y="30" fill={isDAC ? c_VCC : c_GND} fontSize="14" fontWeight="bold" textAnchor="middle">{isDAC ? '7447 (DAC)' : '7448 (DCC)'}</SvgText>
                  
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

                {/* DISPLAY */}
                <G y={START_Y + CHIP_H + 300 + 100}>
                  <Rect x={x+20} y="0" width={DEC_W-40} height="70" fill="#000" stroke="#334155" strokeWidth="3" rx="6" />
                  <SvgText x={x + DEC_W/2} y="55" fill={isDAC ? c_VCC : c_GND} fontSize="55" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
                    {endNum[i] !== '-' ? endNum[i] : '-'}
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
  sectionTitle: { fontSize: 16, fontWeight: '900', paddingHorizontal: 20, letterSpacing: 1 },
  sectionSub: { color: '#94a3b8', fontSize: 11, paddingHorizontal: 20, marginTop: 6, fontStyle: 'italic', marginBottom: 10 },
  canvasContainer: { backgroundColor: '#020617', paddingVertical: 10, borderWidth: 1, borderColor: '#1e293b', marginHorizontal: 20, borderRadius: 8 }
});