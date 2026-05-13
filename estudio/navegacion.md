# 🧭 Navegación — RYA Day Skipper Notes

> **Última actualización:** 2026-05-13

---

## 1. Coordenadas y Posición

### Formato en Mallorca:
```
39° 52.3' N, 003° 05.2' E  →  Port de Pollença
```

- **Latitud:** Norte del Ecuador (39° N para Mallorca)
- **Longitud:** Este de Greenwich (3° E para Mallorca)
- **Precisión:** Se usan minutos y décimas de minuto

### Fixing Position (Determinar posición):
- **Transit:** Dos marcaciones alineadas — ¡muy preciso!
- **Bearing:** Rumbo a un punto conocido con brújula
- **GPS fix:** Electrónico
- **Depth contour:** Usar ecosonda + carta para confirmar posición

---

## 2. Rumbo (Bearing & Course)

### True vs Magnetic vs Compass:

```
TRUE (T) → Magnetic (M) → Compass (C)
```

**Variation (Var):** Diferencia entre True y Magnetic
- **Westerly variation:** Magnetic es MENOR que True → Sumar para obtener True
- **Easterly variation:** Magnetic es MAYOR que True → Restar para obtener True

**Mnemonico:**
> **"West is Best (add), East is Least (subtract)"**

**Deviation (Dev):** Error de brújula del barco (depende del rumbo)

**Fórmula:** True = Magnetic + Variation = Compass + Deviation + Variation

---

## 3. Plotting on the Chart

### Pasos para trazar un rumbo:
1. Marcar punto de salida y destino en la carta
2. Dibujar línea entre ellos con regla paralela
3. Leer el True Course del borde de rosa de vientos
4. Aplicar Variation → Magnetic Course
5. Aplicar Deviation → Compass Course (para el timonel)

### Estimating Position (Dead Reckoning):
- Partir de última posición conocida
- Aplicar curso (steered compass course)
- Aplicar distancia (velocidad × tiempo)
- **NO incluye efecto de viento/corriente**

### Estimated Position (EP) — con corriente:
- Dead Reckoning + efecto de corriente/marea
- **Vector de corriente:** dirección + velocidad
- Se dibuja desde el DR position

---

## 4. Tides (en el Mediterráneo)

> **⚠️ Mallorca = Mediterráneo = mareas pequeñas (0.3-0.5m)**

### Diferencia clave vs UK:
- **UK:** Mareas enormes (6-14m) — cálculos de marea críticos
- **Mediterráneo:** Mareas insignificantes para navegación básica
- **EXCEPCIONES:** Storm surge, viento fuerte (tramontana) cambia nivel del agua significativamente

### Para Mallorca lo IMPORTante:
- Viento (tramontana) afecta nivel del agua MUCHO más que la marea
- Corrientes locales (estrechos de Mallorca/Menorca) son significativas
- Presión atmosférica puede causar ±30cm de variación

### Conceptos básicos de marea (teórico para el examen):
- **MHWS:** Mean High Water Springs (pleamar más alta)
- **MLWS:** Mean Low Water Springs (bajamar más baja)
- **MHWN:** Mean High Water Neaps
- **MLWN:** Mean Low Water Neaps
- **Tidal range:** Diferencia entre pleamar y bajamar

---

## 5. Distancia, Velocidad, Tiempo

### Fórmula esencial:
```
Distance = Speed × Time
Speed = Distance / Time
Time = Distance / Speed
```

### Regla del 6 (para cálculos mentales rápidos):
- Velocidad en nudos × 10 minutos ÷ 6 = millas recorridas
- Ejemplo: 6 nudos × 10 min ÷ 6 = 1 milla en 10 minutos

### 1 nudo = 1 milla náutica/hora = 1.852 km/h

---

## 6. Navegación Electrónica

### GPS:
- **Waypoints:** Marcas en el plotters
- **Routes:** Secuencia de waypoints
- **Tracks:** Historial de posición (dónde estuvo el barco)

### AIS (Automatic Identification System):
- Muestra otros barcos en el plotter
- Información: nombre, rumbo, velocidad, CPA/TCPA
- CPA = Closest Point of Approach
- TCPA = Time to CPA

### Plotter settings importantes:
- ** datum: WGS84** (standard)
- **Chart scale: apropiada para la zona**
- **Safety depth: configurable** (para tu calado específico)
- **Alarms: shallow water, anchor drag, etc.**

---

## 7. Pilotaje — Entrar/Salir de Puerto

### Approach:
1. Consultar almanac para info del puerto
2. Check VHF channels (normal Ch 16 → luego Ch 09/12/80 para puerto)
3. Check depth (sounding)
4. Look for harbour entrance marks
5. Identify dangers (rocks, mooring buoys, etc.)

### Port de Pollença específico:
- Entrada: entre Punta del Esperó y Punta de l'Avançada
- Precaución: rocas en la entrada
- Berths: punta sur = comercial, punta norte = deportivo
- VHF Canal: **Ch 09** normal, **Ch 16** emergencias

---

## 📝 Practice Plotting (Ejercicios para hacer)

1. [ ] Plot course from Port de Pollença to Cabo Formentor
2. [ ] Calculate ETA at 6 knots
3. [ ] Find position from 3 bearings
4. [ ] Calculate tidal vector effect (minor in Med)
5. [ ] Plot safe route avoiding shallow areas
6. [ ] Practice using parallel rulers for bearing

---

## 🇬🇧 Vocabulario de Navegación

| Español | English |
|---------|---------|
| Navegación | **Navigation** |
| Brújula | **Compass** |
| Carta náutica | **Nautical chart** |
| Rosa de vientos | **Compass rose** |
| Rumbo | **Course/Bearing** |
| Velocidad | **Speed/Knots** |
| Distancia | **Distance** |
| Millas náuticas | **Nautical miles** |
| Latitud | **Latitude** |
| Longitud | **Longitude** |
| Paralelas | **Parallel rulers** |
| Sonda | **Depth sounder** |
| Ancla | **Anchor** |
| Amarra | **Mooring line** |
| Puerto | **Harbour/Port** |
| Muelle | **Dock/Quay** |

---

_Generado por Hermes Agent — 13 Mayo 2026_