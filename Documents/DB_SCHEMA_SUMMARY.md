# Resumen del Nuevo Esquema de Base de Datos

## 🎯 Cambios Principales Implementados

### 1. **Estructura Jerárquica de Workouts**

**ANTES** (Simple):
```
Workout → Exercise (lista plana)
```

**AHORA** (Compleja y Profesional):
```
Workout
  └─ WorkoutGroup (ej: "Pecho", "Espalda")
      └─ ExerciseInstance (ejercicio ejecutado)
          └─ ExerciseSet (cada serie individual: set 1, set 2, etc.)
```

**Beneficios**:
- Organización por grupos musculares
- Supersets dentro de grupos
- Tracking detallado set por set
- Progressive overload visible

---

### 2. **Ejercicios Flexibles: Globales + Custom**

**ExerciseDefinition**:
```prisma
userId: String?  // null = global, con valor = custom del usuario
isGlobal: Boolean
@@unique([name, userId])
```

**Permite**:
- ✅ 20+ ejercicios precargados globales (Press Banca, Sentadillas, etc.)
- ✅ Usuarios pueden crear ejercicios custom (solo visibles para ellos)
- ✅ Mismo nombre puede existir global y custom sin conflicto

**Ejemplo**:
- Sistema tiene "Press Banca" global
- Usuario crea "Press Banca Paused" (su variante custom)

---

### 3. **Múltiples Tipos de Medición**

```prisma
measurementTypes: ["reps_sets", "time", "distance", "reps_only"]
```

**Soporta**:
- **reps_sets**: Press Banca 4x8@80kg
- **time**: Plancha 60 segundos
- **distance**: Running 5km en 25 min
- **reps_only**: Dominadas máximas: 15 reps

---

### 4. **Sistema de Supersets**

```prisma
supersetGroup: Int?  // Ejercicios con mismo número = superset
order: Int           // Secuencia de ejecución
```

**Ejemplo**:
```
Ejercicio 1: Press Banca      (order=1, supersetGroup=null)
Ejercicio 2: Aperturas         (order=2, supersetGroup=1)  } SUPERSET
Ejercicio 3: Flexiones         (order=3, supersetGroup=1)  }
Ejercicio 4: Press Inclinado   (order=4, supersetGroup=null)
```

---

### 5. **Templates Reutilizables**

```
WorkoutTemplate (ej: "Push Day")
  └─ TemplateGroup (ej: "Pecho", "Hombros")
      └─ TemplateExercise (con targets sugeridos)
```

**Flujo de Usuario**:
1. Usuario crea template "Push Day"
2. Define estructura: Calentamiento, Pecho, Hombros
3. Agrega ejercicios con targets: Press Banca 4x8@80kg
4. Guarda template
5. Próxima sesión: carga template y modifica en vivo si quiere
6. Al finalizar, guarda el workout real ejecutado

**Ventaja**: No empezar de cero cada sesión

---

### 6. **Personal Records Automáticos**

```prisma
model PersonalRecord {
  recordType: String  // "max_weight", "max_reps", etc.
  value: Float
  achievedAt: DateTime
}

model ExerciseInstance {
  isPR: Boolean  // Marca si este ejercicio fue PR
}
```

**Detecta automáticamente**:
- Máximo peso levantado
- Máximas repeticiones
- Mayor volumen (sets × reps × peso)
- Mejor tiempo/distancia

**UI**: 🏆 aparece cuando rompes récord

---

### 7. **Tracking Detallado por Set**

```prisma
model ExerciseSet {
  setNumber: Int
  reps: Int
  weight: Float
  rpe: Int?        // Rate of Perceived Exertion (1-10)
  rest: Int?       // Descanso en segundos
  completed: Boolean
}
```

**Permite**:
- Drop sets (peso baja por set)
- Pyramid sets (peso sube/baja)
- Track de descansos reales
- RPE para medir intensidad real

---

## 📊 Modelos Principales

| Modelo | Propósito | Relaciones |
|--------|-----------|------------|
| **ExerciseDefinition** | Catálogo de ejercicios | Global o por usuario |
| **WorkoutTemplate** | Plantillas guardadas | Usuario → Groups → Exercises |
| **Workout** | Sesión ejecutada | Usuario → Groups → Exercises → Sets |
| **WorkoutGroup** | Grupo dentro de workout | "Pecho", "Espalda", etc. |
| **ExerciseInstance** | Ejercicio ejecutado | Referencia a Definition |
| **ExerciseSet** | Serie individual | Set 1, Set 2, Set 3... |
| **PersonalRecord** | Récords del usuario | Por ejercicio y tipo |

---

## 🔍 Ejemplos de Uso

### Crear Workout con Superset

```typescript
Workout: "Push Day"
  Group: "Pecho Accesorios"
    - Aperturas Mancuernas (order=1, superset=1)
      - Set 1: 12 reps @ 20kg
      - Set 2: 10 reps @ 20kg
    - Flexiones Diamante (order=2, superset=1)  // Sin descanso
      - Set 1: 15 reps
      - Set 2: 12 reps
    Rest: 90 segundos entre supersets
```

### Ejercicio Custom

```typescript
Usuario crea: "Press Banca con Pausa"
  - userId: "user123"
  - isGlobal: false
  - Solo visible para ese usuario
```

### Template → Workout

```typescript
// Usuario tiene template "Leg Day"
Template:
  - Sentadillas: 4x8 sugerido
  - Peso Muerto: 3x5 sugerido

// Carga template y modifica en vivo:
Workout:
  - Sentadillas: 
    - Set 1: 8@100kg ✓
    - Set 2: 8@105kg ✓  (subió peso)
    - Set 3: 6@110kg ✓  (menos reps, más peso)
    - Set 4: 8@105kg ✓  (bajó peso)
```

---

## 📈 Ventajas Competitivas

### vs Apps Simples (Strong, FitNotes)
✅ Supersets nativos
✅ Grupos organizados
✅ Templates más flexibles
✅ PRs automáticos
✅ RPE tracking

### vs Apps Complejas (Hevy, JeFit)
✅ Ejercicios custom por usuario
✅ Múltiples tipos de medición
✅ Estructura más limpia
✅ Mejor para progressive overload
✅ Plus: Blockchain/NFTs (Tinergy único)

---

## 🎨 Cómo se Verá en la UI

```
┌─────────────────────────────────┐
│  📱 WORKOUT: Push Day           │
│  📅 2025-10-11  ⏱️ 75 min       │
├─────────────────────────────────┤
│                                 │
│  📋 Pecho Compuesto             │
│  ┌──────────────────────────┐  │
│  │ Press Banca              │  │
│  │ Set 1: 10@80kg ✓  3:00  │  │
│  │ Set 2:  8@85kg ✓  3:00  │  │
│  │ Set 3:  6@90kg ✓  3:00  │  │
│  │ Set 4:  8@85kg ✓ 🏆 PR! │  │
│  └──────────────────────────┘  │
│                                 │
│  📋 Accesorios - SUPERSET       │
│  ┌──────────────────────────┐  │
│  │ 🔗 Aperturas              │  │
│  │ └─ 12@20kg ✓              │  │
│  │ 🔗 Flexiones (sin pausa)  │  │
│  │ └─ 15 reps ✓              │  │
│  │         Rest: 1:30        │  │
│  └──────────────────────────┘  │
│                                 │
│  💪 Energy: 2,450              │
│  🏋️ Weight: 8,450 kg           │
└─────────────────────────────────┘
```

---

## 🤔 ¿Qué Opinas?

### Preguntas para Ti:

1. **¿Te parece bien esta complejidad?**
   - ✅ Perfecto, implementemos
   - ⚠️ Simplificar algo (¿qué?)
   - ➕ Agregar más features

2. **¿Algo que cambiar?**
   - Nombres de modelos
   - Campos adicionales
   - Relaciones diferentes

3. **¿Prioridades?**
   - ¿Templates son must-have o fase 2?
   - ¿PersonalRecords esenciales?
   - ¿RPE tracking necesario?

4. **¿Features Fase 2?**
   - Social (follows, likes, feed)
   - Nutrition tracking
   - Body measurements
   - Wearables integration

---

## 🚀 Próximo Paso

**Opción A**: Aprobar este schema
```bash
→ Setup Supabase/Prisma
→ Aplicar migraciones
→ Seed ejercicios globales
→ Empezar APIs
```

**Opción B**: Ajustes al schema
```bash
→ Dime qué modificar
→ Actualizo el schema
→ Luego implementamos
```

**Opción C**: Simplificar para MVP
```bash
→ Quitar templates (fase 2)
→ Quitar PRs (fase 2)
→ Schema más simple inicialmente
```

---

**¿Qué te parece? ¿Avanzamos con este diseño o quieres modificar algo?** 🎯


