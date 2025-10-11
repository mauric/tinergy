# Esquema de Base de Datos - Tinergy

## 📊 Diagrama de Relaciones (ERD) - Nueva Estructura

```
┌──────────────────┐
│       User       │
│──────────────────│
│ id (PK)          │◄──────────────────┐
│ email            │                   │
│ passwordHash     │                   │
│ walletAddress    │                   │
└──────────────────┘                   │
         │                             │
         │ 1:1                         │ 1:N
         ▼                             │
┌──────────────────┐                   │
│     Profile      │                   │
│──────────────────│                   │
│ userId (FK)      │                   │
│ totalEnergy      │                   │
│ currentStreak    │                   │
│ level            │                   │
└──────────────────┘                   │
         │                             │
         │                             │
         │                             │
┌────────┴────────────────────────────┐│
│                                     ││
│  ┌─────────────────────────┐        ││
│  │ ExerciseDefinition      │        ││
│  │─────────────────────────│        ││
│  │ id (PK)                 │        ││
│  │ userId (FK) [nullable]  │────────┘│
│  │ name                    │         │
│  │ category                │         │
│  │ measurementTypes[]      │         │
│  │ muscleGroups[]          │         │
│  │ isGlobal                │         │
│  └─────────────────────────┘         │
│           │                          │
│           │ N:M (usado en)           │
│           ▼                          │
│  ┌─────────────────────────┐         │
│  │  WorkoutTemplate        │         │
│  │─────────────────────────│         │
│  │ id (PK)                 │         │
│  │ userId (FK)             │─────────┘
│  │ name                    │
│  │ category                │
│  │ isPublic                │
│  └─────────────────────────┘
│           │
│           │ 1:N
│           ▼
│  ┌─────────────────────────┐
│  │   TemplateGroup         │
│  │─────────────────────────│
│  │ id (PK)                 │
│  │ templateId (FK)         │
│  │ name                    │
│  │ order                   │
│  └─────────────────────────┘
│           │
│           │ 1:N
│           ▼
│  ┌─────────────────────────┐
│  │  TemplateExercise       │
│  │─────────────────────────│
│  │ id (PK)                 │
│  │ groupId (FK)            │
│  │ exerciseDefinitionId    │──┐
│  │ order                   │  │
│  │ supersetGroup           │  │ N:1
│  │ targetSets/Reps/etc     │  │
│  └─────────────────────────┘  │
│                               │
└───────────────────────────────┘
         │
         │ Usuario ejecuta template
         │
         ▼
┌─────────────────────────┐
│       Workout           │
│─────────────────────────│
│ id (PK)                 │
│ userId (FK)             │───────┐
│ templateId (FK)         │       │
│ date                    │       │
│ totalEnergy             │       │
│ totalSets/Reps/Weight   │       │
└─────────────────────────┘       │
         │                        │
         │ 1:N                    │ 1:N
         ▼                        │
┌─────────────────────────┐       │
│    WorkoutGroup         │       │
│─────────────────────────│       │
│ id (PK)                 │       │
│ workoutId (FK)          │       │
│ name                    │       │
│ order                   │       │
└─────────────────────────┘       │
         │                        │
         │ 1:N                    │
         ▼                        │
┌─────────────────────────┐       │
│  ExerciseInstance       │       │
│─────────────────────────│       │
│ id (PK)                 │       │
│ groupId (FK)            │       │
│ exerciseDefinitionId    │───┐   │
│ order                   │   │   │
│ supersetGroup           │   │   │
│ measurementType         │   │   │
│ energy                  │   │   │
│ isPR                    │   │   │
└─────────────────────────┘   │   │
         │                    │   │
         │ 1:N                │   │
         ▼                    │   │
┌─────────────────────────┐   │   │
│     ExerciseSet         │   │   │
│─────────────────────────│   │   │
│ id (PK)                 │   │   │
│ exerciseInstanceId (FK) │   │   │
│ setNumber               │   │   │
│ reps / weight           │   │   │
│ time / distance         │   │   │
│ rpe                     │   │   │
└─────────────────────────┘   │   │
                              │   │
┌─────────────────────────────┤   │
│                             │   │
│  ┌────────────────────┐     │   │
│  │  Achievement       │     │   │
│  │────────────────────│     │   │
│  │ id (PK)            │     │   │
│  │ title              │     │   │
│  │ targetValue        │     │   │
│  └────────────────────┘     │   │
│           │                 │   │
│           │ N:M             │   │
│           ▼                 │   │
│  ┌────────────────────┐     │   │
│  │ UserAchievement    │     │   │
│  │────────────────────│     │   │
│  │ userId (FK)        │─────┘   │
│  │ achievementId (FK) │         │
│  │ progress           │         │
│  │ unlocked           │         │
│  │ nftTokenId         │         │
│  └────────────────────┘         │
│                                 │
│  ┌────────────────────┐         │
│  │ EnergyTransaction  │         │
│  │────────────────────│         │
│  │ userId (FK)        │─────────┘
│  │ amount             │
│  │ type               │
│  │ blockchainTxHash   │
│  └────────────────────┘
│
└─────────────────────────────────

LEYENDA:
─────────── : Relación
supersetGroup: Ejercicios con mismo número → están en superset
order: Define secuencia de ejecución
```

---

## 🗄️ Schema de Prisma Completo

### prisma/schema.prisma

```prisma
// This is your Prisma schema file
// Learn more: https://pris.ly/d/prisma-schema

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ============================================================================
// USER & PROFILE
// ============================================================================

model User {
  id            String   @id @default(cuid())
  email         String   @unique
  emailVerified DateTime?
  passwordHash  String?  // null si es OAuth
  name          String?
  walletAddress String?  @unique
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  // Relaciones
  profile              Profile?
  workouts             Workout[]
  workoutTemplates     WorkoutTemplate[]
  customExercises      ExerciseDefinition[] // Ejercicios custom del usuario
  achievements         UserAchievement[]
  energyTransactions   EnergyTransaction[]
  sessions             Session[]
  accounts             Account[]
  
  @@index([email])
  @@index([walletAddress])
  @@map("users")
}

model Profile {
  id              String   @id @default(cuid())
  userId          String   @unique
  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  // Estadísticas de energía
  totalEnergy     Int      @default(0)
  availableEnergy Int      @default(0) // Energy que no ha sido reclamado en blockchain
  claimedEnergy   Int      @default(0) // Energy ya reclamado en blockchain
  
  // Rachas
  currentStreak   Int      @default(0)
  longestStreak   Int      @default(0)
  lastWorkoutDate DateTime?
  
  // Gamificación
  level           Int      @default(1)
  experience      Int      @default(0)
  
  // Perfil
  avatarUrl       String?
  bio             String?  @db.Text
  isPublic        Boolean  @default(true)
  
  // Preferencias
  weightUnit      String   @default("kg") // "kg" o "lb"
  timezone        String   @default("UTC")
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  @@map("profiles")
}

// ============================================================================
// EXERCISE DEFINITIONS (Catálogo de ejercicios)
// ============================================================================

model ExerciseDefinition {
  id           String   @id @default(cuid())
  
  // Definición básica
  name         String
  category     String   // strength, cardio, flexibility, sports
  description  String?  @db.Text
  
  // Propietario (null = ejercicio global/predefinido)
  userId       String?  // Si es null, es ejercicio global. Si tiene userId, solo visible para ese usuario
  user         User?    @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  // Tipo de medición que soporta este ejercicio
  measurementTypes String[] // ["reps_sets", "time", "distance", "reps_only"]
  defaultMeasurement String // El tipo por defecto: "reps_sets", "time", "distance"
  
  // Información adicional
  primaryMuscleGroup String[] // ["chest", "triceps", "shoulders"]
  secondaryMuscleGroup
  equipment    String[] // ["barbell", "dumbbells", "none", "machine"]
  difficulty   String   @default("intermediate") // beginner, intermediate, advanced
  
  // Media
  imageUrl     String?
  videoUrl     String?
  thumbnailUrl String?
  
  // Instrucciones
  instructions String?  @db.Text
  tips         String?  @db.Text
  
  // Variantes (ej: "Press banca inclinado", "Press banca declinado")
  variations   String[] @default([])
  
  // Metadata
  isGlobal     Boolean  @default(false) // true = ejercicio predefinido del sistema
  isPublic     Boolean  @default(false) // true = ejercicio de usuario que decide hacerlo publico 
  isActive     Boolean  @default(true)
  
  // Stats de uso
  usageCount   Int      @default(0)
  lastUsedAt   DateTime?
  
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  
  @@unique([name, userId]) // Mismo nombre puede existir globalmente y por usuario
  @@index([userId])
  @@index([category])
  @@index([isGlobal, isActive, isPublic])
  @@index([usageCount])
  @@map("exercise_definitions")
}

// ============================================================================
// WORKOUT TEMPLATES (Plantillas de entrenamiento)
// ============================================================================

model WorkoutTemplate {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  // Información básica
  name        String
  description String?  @db.Text
  category    String?  // push, pull, legs, full_body, cardio, etc.
  
  // Visibilidad
  isPublic    Boolean  @default(false)
  isActive    Boolean  @default(true)
  
  // Tags para búsqueda
  tags        String[] @default([])
  
  // Duración estimada en minutos
  estimatedDuration Int?
  
  // Estructura
  groups      TemplateGroup[]
  
  // Stats
  usageCount  Int      @default(0)
  lastUsedAt  DateTime?
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  @@index([userId])
  @@index([isPublic, usageCount])
  @@index([category])
  @@map("workout_templates")
}

model TemplateGroup {
  id          String   @id @default(cuid())
  templateId  String
  template    WorkoutTemplate @relation(fields: [templateId], references: [id], onDelete: Cascade)
  
  name        String   // "Pecho", "Espalda", "Piernas", "Calentamiento", etc.
  description String?  @db.Text
  order       Int      // Orden en el template
  
  // Configuración de grupo
  restBetweenSets Int? // Descanso entre series en segundos
  
  exercises   TemplateExercise[]
  
  @@index([templateId, order])
  @@map("template_groups")
}

model TemplateExercise {
  id                  String   @id @default(cuid())
  groupId             String
  group               TemplateGroup @relation(fields: [groupId], references: [id], onDelete: Cascade)
  
  exerciseDefinitionId String
  exerciseDefinition   ExerciseDefinition @relation(fields: [exerciseDefinitionId], references: [id], onDelete: Restrict)
  
  order               Int      // Orden dentro del grupo
  supersetGroup       Int?     // Si varios ejercicios tienen el mismo número, están en superset
  
  // Valores sugeridos (el usuario puede modificarlos al ejecutar)
  targetSets          Int?
  targetReps          Int?
  targetWeight        Float?
  targetTime          Int?     // en segundos
  targetDistance      Float?   // en km
  
  // Tipo de medición para este ejercicio en este template
  measurementType     String   // "reps_sets", "time", "distance", "reps_only"
  
  notes               String?  @db.Text
  
  @@index([groupId, order])
  @@index([supersetGroup])
  @@map("template_exercises")
}

// ============================================================================
// WORKOUTS (Entrenamientos ejecutados)
// ============================================================================

model Workout {
  id          String     @id @default(cuid())
  userId      String
  user        User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  // Información básica
  name        String?    // Nombre opcional del workout
  date        DateTime   @db.Date
  startTime   DateTime?
  endTime     DateTime?
  duration    Int?       // Duración en minutos (calculado o manual)
  
  // Origen
  templateId  String?    // Si se creó desde un template
  
  // Totales calculados
  totalEnergy Int        @default(0)
  totalSets   Int        @default(0)
  totalReps   Int        @default(0)
  totalWeight Float      @default(0)
  totalDistance Float    @default(0)
  totalTime   Int        @default(0) // en segundos
  
  // Metadata
  notes       String?    @db.Text
  location    String?    // "Gym", "Home", "Park", etc.
  mood        String?    // "great", "good", "okay", "tired"
  
  // Estado
  isCompleted Boolean    @default(true)
  
  // Estructura
  groups      WorkoutGroup[]
  
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
  
  @@index([userId, date(sort: Desc)])
  @@index([userId, createdAt])
  @@index([templateId])
  @@map("workouts")
}

model WorkoutGroup {
  id          String   @id @default(cuid())
  workoutId   String
  workout     Workout  @relation(fields: [workoutId], references: [id], onDelete: Cascade)
  
  name        String   // "Pecho", "Espalda", etc.
  description String?  @db.Text
  order       Int      // Orden en el workout
  
  // Tiempo del grupo
  startTime   DateTime?
  endTime     DateTime?
  
  exercises   ExerciseInstance[]
  
  @@index([workoutId, order])
  @@map("workout_groups")
}

model ExerciseInstance {
  id                  String   @id @default(cuid())
  groupId             String
  group               WorkoutGroup @relation(fields: [groupId], references: [id], onDelete: Cascade)
  
  exerciseDefinitionId String
  exerciseDefinition   ExerciseDefinition @relation(fields: [exerciseDefinitionId], references: [id], onDelete: Restrict)
  
  order               Int      // Orden dentro del grupo
  supersetGroup       Int?     // Si varios ejercicios tienen el mismo número, están en superset
  
  // Tipo de medición usada
  measurementType     String   // "reps_sets", "time", "distance", "reps_only"
  
  // Sets realizados (para reps_sets)
  sets                ExerciseSet[]
  
  // Para ejercicios basados en tiempo o distancia (sin sets)
  totalTime           Int?     // en segundos
  totalDistance       Float?   // en km
  pace                Float?   // min/km para cardio
  
  // Cálculo de energy
  energy              Int      @default(0)
  
  // Notas específicas
  notes               String?  @db.Text
  feeling             String?  // "easy", "moderate", "hard", "failure"
  
  // Personal Record
  isPR                Boolean  @default(false) // ¿Es récord personal?
  
  createdAt           DateTime @default(now())
  
  @@index([groupId, order])
  @@index([supersetGroup])
  @@index([exerciseDefinitionId])
  @@map("exercise_instances")
}

model ExerciseSet {
  id                  String   @id @default(cuid())
  exerciseInstanceId  String
  exerciseInstance    ExerciseInstance @relation(fields: [exerciseInstanceId], references: [id], onDelete: Cascade)
  
  setNumber           Int      // 1, 2, 3, etc.
  
  // Mediciones
  reps                Int?
  weight              Float?   // en kg
  time                Int?     // en segundos (para sets con tiempo)
  distance            Float?   // en km (para sets con distancia)
  
  // Metadata
  rpe                 Int?     // Rate of Perceived Exertion (1-10)
  rest                Int?     // Descanso después de este set en segundos
  completed           Boolean  @default(true)
  
  notes               String?  @db.Text
  
  createdAt           DateTime @default(now())
  
  @@index([exerciseInstanceId, setNumber])
  @@map("exercise_sets")
}

// ============================================================================
// ACHIEVEMENTS & GAMIFICATION
// ============================================================================

model Achievement {
  id             String   @id @default(cuid())
  
  title          String
  description    String   @db.Text
  icon           String   // trophy, flame, star, zap, target, award
  
  // Tipo de logro
  type           String   // workouts, energy, streak, total_weight, specific_exercise
  category       String   @default("general") // general, strength, cardio, consistency
  
  // Condiciones
  targetValue    Int
  
  // Recompensas
  energyReward   Int
  experienceReward Int    @default(0)
  
  // NFT
  nftMetadataUri String?
  nftImageUrl    String?
  
  // Rareza
  rarity         String   @default("common") // common, rare, epic, legendary
  
  // Orden y visibilidad
  displayOrder   Int      @default(0)
  isActive       Boolean  @default(true)
  isSecret       Boolean  @default(false) // Logros secretos
  
  users          UserAchievement[]
  
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
  
  @@index([type])
  @@index([category])
  @@index([isActive, displayOrder])
  @@map("achievements")
}

model UserAchievement {
  id            String   @id @default(cuid())
  userId        String
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  achievementId String
  achievement   Achievement @relation(fields: [achievementId], references: [id], onDelete: Cascade)
  
  progress      Int      @default(0)
  unlocked      Boolean  @default(false)
  unlockedAt    DateTime?
  
  // NFT info
  nftTokenId    String?
  nftTxHash     String?  // Transaction hash del minting
  
  // Notificación
  notified      Boolean  @default(false)
  
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  @@unique([userId, achievementId])
  @@index([userId])
  @@index([userId, unlocked])
  @@index([achievementId])
  @@map("user_achievements")
}

// ============================================================================
// ENERGY TRANSACTIONS (Blockchain)
// ============================================================================

model EnergyTransaction {
  id              String   @id @default(cuid())
  userId          String
  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  amount          Int
  type            String   // earned, claimed, spent, transferred, reward
  source          String   // workout, achievement, transfer, reward, admin
  sourceId        String?  // workoutId, achievementId, etc.
  
  // Blockchain
  blockchainTxHash String? @unique
  blockNumber      Int?
  status           String   @default("pending") // pending, confirmed, failed
  
  // Metadata
  metadata        Json?    // Información adicional flexible
  
  createdAt       DateTime @default(now())
  confirmedAt     DateTime?
  
  @@index([userId, createdAt])
  @@index([type])
  @@index([status])
  @@index([blockchainTxHash])
  @@map("energy_transactions")
}

// ============================================================================
// AUTH (NextAuth.js)
// ============================================================================

model Account {
  id                String  @id @default(cuid())
  userId            String
  user              User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  type              String
  provider          String
  providerAccountId String
  refresh_token     String? @db.Text
  access_token      String? @db.Text
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String? @db.Text
  session_state     String?
  
  @@unique([provider, providerAccountId])
  @@index([userId])
  @@map("accounts")
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  expires      DateTime
  
  @@index([userId])
  @@map("sessions")
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime
  
  @@unique([identifier, token])
  @@map("verification_tokens")
}

// ============================================================================
// PERSONAL RECORDS (Opcional - Fase 2)
// ============================================================================

model PersonalRecord {
  id                  String   @id @default(cuid())
  userId              String
  exerciseDefinitionId String
  exerciseDefinition  ExerciseDefinition @relation(fields: [exerciseDefinitionId], references: [id], onDelete: Cascade)
  
  recordType          String   // "max_weight", "max_reps", "max_volume", "best_time", "longest_distance"
  value               Float
  unit                String   // "kg", "reps", "seconds", "km"
  
  // Contexto del PR
  workoutId           String?
  achievedAt          DateTime
  
  // Metadata
  notes               String?  @db.Text
  
  createdAt           DateTime @default(now())
  
  @@unique([userId, exerciseDefinitionId, recordType])
  @@index([userId])
  @@index([exerciseDefinitionId])
  @@map("personal_records")
}
```

---

## 📝 Explicación de Decisiones de Diseño

### 1. **Jerarquía de Workout Completa**

La nueva estructura permite flexibilidad máxima:

```
Workout (sesión de entrenamiento)
  └─ WorkoutGroup (grupo de ejercicios: "Pecho", "Espalda")
      └─ ExerciseInstance (ejercicio ejecutado)
          └─ ExerciseSet (cada serie individual)
```

**Ventajas**:
- Organización por grupos musculares
- Supersets dentro de cada grupo
- Tracking detallado set por set
- Estadísticas granulares

### 2. **ExerciseDefinition con userId Opcional**

```prisma
userId String? // null = global, con valor = custom del usuario
isGlobal Boolean // Identifica ejercicios del sistema
@@unique([name, userId]) // Permite mismo nombre global y custom
```

**Permite**:
- Ejercicios precargados del sistema (userId = null, isGlobal = true)
- Ejercicios custom por usuario (userId != null, isGlobal = false)
- Usuario puede tener "Press Banca" custom sin conflicto con el global

### 3. **Supersets con `supersetGroup`**

```prisma
supersetGroup Int? // Ejercicios con mismo número están en superset
order Int           // Define la secuencia
```

**Ejemplo**:
```typescript
// Superset: Press Banca + Flexiones
Exercise 1: order=1, supersetGroup=1 (Press Banca)
Exercise 2: order=2, supersetGroup=1 (Flexiones)
Exercise 3: order=3, supersetGroup=null (Aperturas - individual)
```

### 4. **Múltiples Tipos de Medición**

```prisma
measurementTypes String[] // ["reps_sets", "time", "distance"]
defaultMeasurement String  // El tipo por defecto
```

**Soporta**:
- **reps_sets**: Series y repeticiones (Press Banca: 3x10@80kg)
- **time**: Solo tiempo (Plancha: 60 segundos)
- **distance**: Distancia (Running: 5km en 25 minutos)
- **reps_only**: Solo repeticiones (Dominadas máximas: 15 reps)

### 5. **Templates Reutilizables**

```
WorkoutTemplate
  └─ TemplateGroup
      └─ TemplateExercise (con targets sugeridos)
```

**Flujo**:
1. Usuario crea template "Push Day"
2. Define grupos: "Calentamiento", "Pecho", "Hombros"
3. Agrega ejercicios con targets: Press Banca 4x8@80kg
4. Al entrenar, carga el template
5. Modifica en tiempo real si necesita
6. Guarda el workout ejecutado

### 6. **ExerciseSet Individual**

Cada set se registra independientemente:

```prisma
model ExerciseSet {
  setNumber Int    // 1, 2, 3, 4
  reps Int
  weight Float
  rpe Int?         // Rate of Perceived Exertion (1-10)
  rest Int?        // Descanso después del set
}
```

**Permite**:
- Drop sets (peso disminuye por set)
- Progressive overload (peso aumenta)
- Track de descansos entre sets
- RPE para medir intensidad

### 7. **Campos de Contexto**

```prisma
// En Workout
mood String?      // "great", "good", "tired"
location String?  // "Gym", "Home"

// En ExerciseInstance
feeling String?   // "easy", "moderate", "hard"
isPR Boolean      // ¿Es récord personal?
```

**Ventaja**: Analytics de contexto (¿entreno mejor en gym o casa?)

### 8. **Índices Estratégicos**

```prisma
@@index([userId, date(sort: Desc)])           // Workouts recientes
@@index([groupId, order])                     // Ejercicios en orden
@@index([supersetGroup])                      // Buscar supersets
@@index([exerciseInstanceId, setNumber])      // Sets en orden
@@index([isGlobal, isActive])                 // Ejercicios disponibles
```

**Razón**: Optimizar queries más frecuentes

### 9. **Personal Records Automáticos**

```prisma
model PersonalRecord {
  recordType String // "max_weight", "max_reps", etc.
  value Float
  achievedAt DateTime
}
```

**Detectado automáticamente**:
- Máximo peso en ejercicio
- Máximas repeticiones
- Mejor tiempo/distancia
- Mayor volumen (sets × reps × peso)

---

## 🎯 Queries Comunes Optimizadas

### Query 1: Workout Completo con Toda la Estructura
```typescript
const workout = await prisma.workout.findUnique({
  where: { id: workoutId },
  include: {
    groups: {
      orderBy: { order: 'asc' },
      include: {
        exercises: {
          orderBy: [
            { supersetGroup: 'asc' },
            { order: 'asc' }
          ],
          include: {
            exerciseDefinition: {
              select: {
                name: true,
                category: true,
                muscleGroups: true
              }
            },
            sets: {
              orderBy: { setNumber: 'asc' }
            }
          }
        }
      }
    }
  }
})

/* Resultado esperado:
{
  id: "workout1",
  name: "Push Day",
  groups: [
    {
      name: "Pecho",
      exercises: [
        {
          exerciseDefinition: { name: "Press Banca" },
          supersetGroup: 1,
          sets: [
            { setNumber: 1, reps: 10, weight: 80 },
            { setNumber: 2, reps: 8, weight: 85 }
          ]
        },
        {
          exerciseDefinition: { name: "Flexiones" },
          supersetGroup: 1, // Mismo grupo = superset
          sets: [...]
        }
      ]
    }
  ]
}
*/
```

### Query 2: Templates del Usuario
```typescript
const templates = await prisma.workoutTemplate.findMany({
  where: { 
    userId,
    isActive: true
  },
  include: {
    groups: {
      orderBy: { order: 'asc' },
      include: {
        exercises: {
          orderBy: { order: 'asc' },
          include: {
            exerciseDefinition: {
              select: {
                name: true,
                measurementTypes: true
              }
            }
          }
        }
      }
    }
  },
  orderBy: { lastUsedAt: 'desc' }
})
```

### Query 3: Ejercicios Disponibles (Globales + Custom del Usuario)
```typescript
const availableExercises = await prisma.exerciseDefinition.findMany({
  where: {
    OR: [
      { isGlobal: true, isActive: true },
      { userId: userId, isActive: true }
    ]
  },
  orderBy: [
    { usageCount: 'desc' },
    { name: 'asc' }
  ]
})
```

### Query 4: Stats de Ejercicio Específico (con PRs)
```typescript
const exerciseStats = await prisma.exerciseInstance.findMany({
  where: {
    exerciseDefinitionId: exerciseId,
    group: {
      workout: {
        userId: userId
      }
    }
  },
  include: {
    sets: {
      orderBy: { setNumber: 'asc' }
    },
    group: {
      include: {
        workout: {
          select: {
            date: true
          }
        }
      }
    }
  },
  orderBy: {
    group: {
      workout: {
        date: 'desc'
      }
    }
  },
  take: 10
})

// Calcular PR
const maxWeight = await prisma.exerciseSet.aggregate({
  where: {
    exerciseInstance: {
      exerciseDefinitionId: exerciseId,
      group: {
        workout: {
          userId: userId
        }
      }
    }
  },
  _max: {
    weight: true
  }
})
```

### Query 5: Copiar Template a Workout Real
```typescript
async function createWorkoutFromTemplate(userId: string, templateId: string) {
  const template = await prisma.workoutTemplate.findUnique({
    where: { id: templateId },
    include: {
      groups: {
        include: {
          exercises: true
        }
      }
    }
  })

  const workout = await prisma.workout.create({
    data: {
      userId: userId,
      templateId: templateId,
      date: new Date(),
      name: template.name,
      groups: {
        create: template.groups.map(group => ({
          name: group.name,
          order: group.order,
          exercises: {
            create: group.exercises.map(ex => ({
              exerciseDefinitionId: ex.exerciseDefinitionId,
              order: ex.order,
              supersetGroup: ex.supersetGroup,
              measurementType: ex.measurementType,
              // Los sets los agregará el usuario durante el workout
            }))
          }
        }))
      }
    },
    include: {
      groups: {
        include: {
          exercises: {
            include: {
              exerciseDefinition: true
            }
          }
        }
      }
    }
  })

  return workout
}
```

### Query 6: Identificar Supersets en un Workout
```typescript
const supersets = await prisma.exerciseInstance.groupBy({
  by: ['supersetGroup'],
  where: {
    groupId: workoutGroupId,
    supersetGroup: { not: null }
  },
  _count: true,
  having: {
    supersetGroup: {
      _count: {
        gte: 2 // Al menos 2 ejercicios juntos
      }
    }
  }
})

// Obtener ejercicios de cada superset
for (const superset of supersets) {
  const exercises = await prisma.exerciseInstance.findMany({
    where: {
      groupId: workoutGroupId,
      supersetGroup: superset.supersetGroup
    },
    include: {
      exerciseDefinition: true,
      sets: true
    },
    orderBy: { order: 'asc' }
  })
}
```

### Query 7: Progreso en Ejercicio (Progressive Overload)
```typescript
const progressData = await prisma.exerciseInstance.findMany({
  where: {
    exerciseDefinitionId: exerciseId,
    group: {
      workout: {
        userId: userId,
        date: {
          gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) // últimos 90 días
        }
      }
    }
  },
  include: {
    sets: true,
    group: {
      include: {
        workout: {
          select: { date: true }
        }
      }
    }
  },
  orderBy: {
    group: {
      workout: {
        date: 'asc'
      }
    }
  }
})

// Calcular volumen por sesión
const volumeProgression = progressData.map(instance => ({
  date: instance.group.workout.date,
  volume: instance.sets.reduce((sum, set) => 
    sum + (set.reps || 0) * (set.weight || 0), 0
  ),
  maxWeight: Math.max(...instance.sets.map(s => s.weight || 0))
}))
```

---

## 🔄 Migraciones Iniciales

### 1. Crear migración inicial
```bash
npx prisma migrate dev --name init
```

### 2. Seed inicial con achievements
```typescript
// prisma/seed.ts
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Achievements iniciales
  const achievements = [
    {
      title: 'Primera Sesión',
      description: 'Completa tu primer entrenamiento',
      icon: 'trophy',
      type: 'workouts',
      category: 'general',
      targetValue: 1,
      energyReward: 100,
      experienceReward: 50,
      rarity: 'common',
      displayOrder: 1
    },
    {
      title: 'Racha de 7 Días',
      description: 'Entrena 7 días consecutivos',
      icon: 'flame',
      type: 'streak',
      category: 'consistency',
      targetValue: 7,
      energyReward: 500,
      experienceReward: 300,
      rarity: 'rare',
      displayOrder: 2
    },
    {
      title: '100 Entrenamientos',
      description: 'Alcanza 100 sesiones totales',
      icon: 'star',
      type: 'workouts',
      category: 'general',
      targetValue: 100,
      energyReward: 1000,
      experienceReward: 1000,
      rarity: 'epic',
      displayOrder: 3
    },
    {
      title: 'Maestro del Energy',
      description: 'Acumula 10,000 Energy Tokens',
      icon: 'zap',
      type: 'energy',
      category: 'general',
      targetValue: 10000,
      energyReward: 2000,
      experienceReward: 2000,
      rarity: 'epic',
      displayOrder: 4
    },
    {
      title: 'Guerrero Constante',
      description: 'Entrena 30 días en un mes',
      icon: 'target',
      type: 'workouts',
      category: 'consistency',
      targetValue: 30,
      energyReward: 1500,
      experienceReward: 1500,
      rarity: 'epic',
      displayOrder: 5
    },
    {
      title: 'Leyenda del Fitness',
      description: 'Alcanza 50,000 Energy Tokens',
      icon: 'award',
      type: 'energy',
      category: 'general',
      targetValue: 50000,
      energyReward: 5000,
      experienceReward: 5000,
      rarity: 'legendary',
      displayOrder: 6
    }
  ]

  for (const achievement of achievements) {
    await prisma.achievement.upsert({
      where: { title: achievement.title },
      update: {},
      create: achievement
    })
  }

  // Exercise definitions globales
  const exerciseDefinitions = [
    // FUERZA - PECHO
    {
      name: 'Press Banca',
      category: 'strength',
      description: 'Ejercicio compuesto para desarrollo de pecho, hombros y tríceps',
      userId: null,
      measurementTypes: ['reps_sets'],
      defaultMeasurement: 'reps_sets',
      muscleGroups: ['chest', 'triceps', 'shoulders'],
      equipment: ['barbell', 'bench'],
      difficulty: 'intermediate',
      instructions: '1. Acostado en el banco, agarra la barra con apertura un poco más ancha que tus hombros\n2. Baja la barra controladamente hasta el pecho\n3. Empuja explosivamente hacia arriba\n4. Mantén los pies firmes en el suelo',
      tips: 'Mantén los omóplatos retraídos durante todo el movimiento',
      variations: ['Press Banca Inclinado', 'Press Banca Declinado', 'Press Banca con Mancuernas'],
      isGlobal: true
    },
    {
      name: 'Flexiones',
      category: 'strength',
      description: 'Ejercicio de peso corporal para pecho y brazos',
      userId: null,
      measurementTypes: ['reps_sets', 'reps_only'],
      defaultMeasurement: 'reps_sets',
      muscleGroups: ['chest', 'triceps', 'shoulders', 'core'],
      equipment: ['none'],
      difficulty: 'beginner',
      instructions: '1. Manos al ancho de hombros\n2. Cuerpo en línea recta\n3. Baja hasta que el pecho casi toque el suelo\n4. Empuja hacia arriba',
      variations: ['Flexiones Diamante', 'Flexiones Arqueras', 'Flexiones con Palmada'],
      isGlobal: true
    },
    
    // FUERZA - ESPALDA
    {
      name: 'Peso Muerto',
      category: 'strength',
      description: 'El rey de los ejercicios compuestos para espalda y piernas',
      userId: null,
      measurementTypes: ['reps_sets'],
      defaultMeasurement: 'reps_sets',
      muscleGroups: ['back', 'glutes', 'hamstrings', 'core'],
      equipment: ['barbell'],
      difficulty: 'advanced',
      instructions: '1. Pies al ancho de caderas, barra sobre mediopié\n2. Agarre pronado justo fuera de las piernas\n3. Espalda recta, pecho arriba\n4. Empuja con las piernas y extiende la cadera',
      tips: 'NUNCA redondees la espalda baja',
      variations: ['Peso Muerto Rumano', 'Peso Muerto Sumo', 'Peso Muerto con Trap Bar'],
      isGlobal: true
    },
    {
      name: 'Dominadas',
      category: 'strength',
      description: 'Ejercicio fundamental para desarrollo de espalda',
      userId: null,
      measurementTypes: ['reps_sets', 'reps_only'],
      defaultMeasurement: 'reps_sets',
      muscleGroups: ['back', 'biceps', 'shoulders'],
      equipment: ['pullup_bar'],
      difficulty: 'intermediate',
      instructions: '1. Agarre pronado más ancho que hombros\n2. Cuelga con brazos extendidos\n3. Tira hasta que barbilla supere la barra\n4. Baja controladamente',
      variations: ['Chin-ups', 'Dominadas Neutras', 'Dominadas Lastradas'],
      isGlobal: true
    },
    {
      name: 'Remo con Barra',
      category: 'strength',
      description: 'Ejercicio compuesto para espalda media',
      userId: null,
      measurementTypes: ['reps_sets'],
      defaultMeasurement: 'reps_sets',
      muscleGroups: ['back', 'biceps', 'core'],
      equipment: ['barbell'],
      difficulty: 'intermediate',
      isGlobal: true
    },
    
    // FUERZA - PIERNAS
    {
      name: 'Sentadillas',
      category: 'strength',
      description: 'El rey de los ejercicios de pierna',
      userId: null,
      measurementTypes: ['reps_sets'],
      defaultMeasurement: 'reps_sets',
      muscleGroups: ['quadriceps', 'glutes', 'hamstrings', 'core'],
      equipment: ['barbell', 'rack'],
      difficulty: 'intermediate',
      instructions: '1. Barra sobre trapecio alto\n2. Pies al ancho de hombros\n3. Baja hasta que muslos estén paralelos o más\n4. Empuja con talones',
      tips: 'Mantén rodillas en línea con puntas de los pies',
      variations: ['Sentadilla Frontal', 'Sentadilla Búlgara', 'Goblet Squat'],
      isGlobal: true
    },
    {
      name: 'Zancadas',
      category: 'strength',
      description: 'Ejercicio unilateral para piernas',
      userId: null,
      measurementTypes: ['reps_sets'],
      defaultMeasurement: 'reps_sets',
      muscleGroups: ['quadriceps', 'glutes', 'hamstrings'],
      equipment: ['dumbbells', 'barbell', 'none'],
      difficulty: 'beginner',
      isGlobal: true
    },
    
    // FUERZA - HOMBROS
    {
      name: 'Press Militar',
      category: 'strength',
      description: 'Ejercicio fundamental para hombros',
      userId: null,
      measurementTypes: ['reps_sets'],
      defaultMeasurement: 'reps_sets',
      muscleGroups: ['shoulders', 'triceps', 'core'],
      equipment: ['barbell'],
      difficulty: 'intermediate',
      isGlobal: true
    },
    {
      name: 'Elevaciones Laterales',
      category: 'strength',
      description: 'Aislamiento de hombro lateral',
      userId: null,
      measurementTypes: ['reps_sets'],
      defaultMeasurement: 'reps_sets',
      muscleGroups: ['shoulders'],
      equipment: ['dumbbells'],
      difficulty: 'beginner',
      isGlobal: true
    },
    
    // FUERZA - BRAZOS
    {
      name: 'Curl de Bíceps',
      category: 'strength',
      description: 'Ejercicio de aislamiento para bíceps',
      userId: null,
      measurementTypes: ['reps_sets'],
      defaultMeasurement: 'reps_sets',
      muscleGroups: ['biceps'],
      equipment: ['barbell', 'dumbbells'],
      difficulty: 'beginner',
      isGlobal: true
    },
    {
      name: 'Fondos en Paralelas',
      category: 'strength',
      description: 'Ejercicio compuesto para tríceps y pecho',
      userId: null,
      measurementTypes: ['reps_sets', 'reps_only'],
      defaultMeasurement: 'reps_sets',
      muscleGroups: ['triceps', 'chest', 'shoulders'],
      equipment: ['parallel_bars'],
      difficulty: 'intermediate',
      isGlobal: true
    },
    
    // CARDIO
    {
      name: 'Running',
      category: 'cardio',
      description: 'Carrera continua',
      userId: null,
      measurementTypes: ['distance', 'time'],
      defaultMeasurement: 'distance',
      muscleGroups: ['legs', 'cardiovascular'],
      equipment: ['none'],
      difficulty: 'beginner',
      instructions: 'Mantén un pace constante y respira rítmicamente',
      isGlobal: true
    },
    {
      name: 'Ciclismo',
      category: 'cardio',
      description: 'Bicicleta estática o ruta',
      userId: null,
      measurementTypes: ['distance', 'time'],
      defaultMeasurement: 'distance',
      muscleGroups: ['legs', 'cardiovascular'],
      equipment: ['bike'],
      difficulty: 'beginner',
      isGlobal: true
    },
    {
      name: 'Remo Ergómetro',
      category: 'cardio',
      description: 'Máquina de remo',
      userId: null,
      measurementTypes: ['distance', 'time'],
      defaultMeasurement: 'time',
      muscleGroups: ['back', 'legs', 'cardiovascular'],
      equipment: ['rowing_machine'],
      difficulty: 'intermediate',
      isGlobal: true
    },
    
    // CORE/ABDOMINALES
    {
      name: 'Plancha',
      category: 'strength',
      description: 'Ejercicio isométrico de core',
      userId: null,
      measurementTypes: ['time'],
      defaultMeasurement: 'time',
      muscleGroups: ['core', 'shoulders'],
      equipment: ['none'],
      difficulty: 'beginner',
      instructions: 'Mantén el cuerpo en línea recta de cabeza a talones',
      variations: ['Plancha Lateral', 'Plancha con Elevación de Pierna'],
      isGlobal: true
    },
    {
      name: 'Abdominales',
      category: 'strength',
      description: 'Crunch tradicional',
      userId: null,
      measurementTypes: ['reps_sets', 'reps_only'],
      defaultMeasurement: 'reps_sets',
      muscleGroups: ['core'],
      equipment: ['none'],
      difficulty: 'beginner',
      isGlobal: true
    }
  ]

  for (const exercise of exerciseDefinitions) {
    await prisma.exerciseDefinition.upsert({
      where: { 
        name_userId: { 
          name: exercise.name, 
          userId: null 
        } 
      },
      update: {},
      create: exercise
    })
  }

  console.log('✅ Database seeded successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
```

```bash
# Ejecutar seed
npx prisma db seed
```

---

## 💡 Ejemplos de Uso Práctico

### Ejemplo 1: Crear Template "Push Day" con Supersets

```typescript
const template = await prisma.workoutTemplate.create({
  data: {
    userId: userId,
    name: "Push Day",
    description: "Rutina de empuje: Pecho, Hombros, Tríceps",
    category: "push",
    tags: ["strength", "hypertrophy", "upper_body"],
    estimatedDuration: 90,
    groups: {
      create: [
        {
          name: "Calentamiento",
          order: 1,
          exercises: {
            create: [
              {
                exerciseDefinitionId: "...", // Flexiones
                order: 1,
                measurementType: "reps_sets",
                targetSets: 2,
                targetReps: 15
              }
            ]
          }
        },
        {
          name: "Pecho Compuesto",
          order: 2,
          restBetweenSets: 180, // 3 minutos
          exercises: {
            create: [
              {
                exerciseDefinitionId: "...", // Press Banca
                order: 1,
                supersetGroup: null,
                measurementType: "reps_sets",
                targetSets: 4,
                targetReps: 8,
                targetWeight: 80
              }
            ]
          }
        },
        {
          name: "Pecho Accesorios - SUPERSET",
          order: 3,
          restBetweenSets: 90,
          exercises: {
            create: [
              {
                exerciseDefinitionId: "...", // Aperturas con Mancuernas
                order: 1,
                supersetGroup: 1, // SUPERSET A
                measurementType: "reps_sets",
                targetSets: 3,
                targetReps: 12,
                targetWeight: 20
              },
              {
                exerciseDefinitionId: "...", // Flexiones Diamante
                order: 2,
                supersetGroup: 1, // SUPERSET A (mismo grupo)
                measurementType: "reps_only",
                targetReps: 15
              }
            ]
          }
        }
      ]
    }
  }
})
```

### Ejemplo 2: Ejecutar Workout desde Template

```typescript
// Usuario selecciona template y comienza workout
const activeWorkout = await createWorkoutFromTemplate(userId, templateId)

// Durante el workout, usuario completa sets:
await prisma.exerciseSet.create({
  data: {
    exerciseInstanceId: exerciseInstanceId,
    setNumber: 1,
    reps: 10,
    weight: 80,
    rpe: 7, // Sintió el set en 7/10
    rest: 120 // Descansó 2 minutos
  }
})

// Segundo set con drop set
await prisma.exerciseSet.create({
  data: {
    exerciseInstanceId: exerciseInstanceId,
    setNumber: 2,
    reps: 8,
    weight: 85, // Subió peso
    rpe: 9,
    rest: 180
  }
})

// Al terminar, calcular totales y energy
const workout = await prisma.workout.update({
  where: { id: workoutId },
  data: {
    endTime: new Date(),
    duration: calculateDuration(startTime, endTime),
    totalEnergy: calculateTotalEnergy(workout),
    totalSets: countTotalSets(workout),
    totalWeight: calculateTotalWeight(workout),
    isCompleted: true
  }
})
```

### Ejemplo 3: Usuario Crea Ejercicio Custom

```typescript
const customExercise = await prisma.exerciseDefinition.create({
  data: {
    userId: userId, // Pertenece al usuario
    name: "Press Banca Paused",
    category: "strength",
    description: "Press banca con pausa de 3 segundos en el pecho",
    measurementTypes: ["reps_sets"],
    defaultMeasurement: "reps_sets",
    muscleGroups: ["chest", "triceps"],
    equipment: ["barbell", "bench"],
    difficulty: "advanced",
    isGlobal: false, // No es global
    isActive: true
  }
})

// Ahora solo este usuario puede ver y usar este ejercicio
```

### Ejemplo 4: Visualización en UI

```
┌─────────────────────────────────────────────────────────────┐
│  WORKOUT: Push Day                          📅 2025-10-11   │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  📋 GRUPO: Pecho Compuesto                                  │
│  ┌───────────────────────────────────────────────────────┐ │
│  │  Press Banca                                          │ │
│  │  ┌─────┬──────┬────────┬─────┐                       │ │
│  │  │ Set │ Reps │ Weight │ ✓   │                       │ │
│  │  ├─────┼──────┼────────┼─────┤                       │ │
│  │  │  1  │  10  │  80kg  │ ✓   │  Rest: 3:00          │ │
│  │  │  2  │   8  │  85kg  │ ✓   │  Rest: 3:00          │ │
│  │  │  3  │   6  │  90kg  │ ✓   │  Rest: 3:00          │ │
│  │  │  4  │   8  │  85kg  │ ✓   │  🏆 PR!              │ │
│  │  └─────┴──────┴────────┴─────┘                       │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  📋 GRUPO: Accesorios - SUPERSET A                          │
│  ┌───────────────────────────────────────────────────────┐ │
│  │  🔗 Aperturas con Mancuernas                          │ │
│  │  └─ Set 1: 12 reps @ 20kg  ✓                         │ │
│  │  └─ Set 2: 10 reps @ 20kg  ✓                         │ │
│  │                                                        │ │
│  │  🔗 Flexiones Diamante (sin descanso)                 │ │
│  │  └─ Set 1: 15 reps  ✓                                │ │
│  │  └─ Set 2: 12 reps  ✓                                │ │
│  │                           Rest: 1:30                  │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  💪 Total Energy: 2,450 tokens                             │
│  🏋️ Total Weight: 8,450 kg                                 │
│  ⏱️ Duration: 75 min                                        │
│                                                             │
│  [Finish Workout]  [Add Group]  [Notes]                   │
└─────────────────────────────────────────────────────────────┘
```

### Ejemplo 5: Detectar y Notificar Personal Records

```typescript
async function checkPersonalRecords(
  userId: string,
  exerciseInstanceId: string
) {
  const instance = await prisma.exerciseInstance.findUnique({
    where: { id: exerciseInstanceId },
    include: {
      sets: true,
      exerciseDefinition: true
    }
  })

  // PR de peso máximo
  const maxWeightThisSession = Math.max(...instance.sets.map(s => s.weight || 0))
  
  const previousMaxWeight = await prisma.exerciseSet.aggregate({
    where: {
      exerciseInstance: {
        exerciseDefinitionId: instance.exerciseDefinitionId,
        group: {
          workout: {
            userId: userId,
            id: { not: instance.group.workoutId }
          }
        }
      }
    },
    _max: { weight: true }
  })

  if (maxWeightThisSession > (previousMaxWeight._max.weight || 0)) {
    // ¡NUEVO PR!
    await prisma.personalRecord.upsert({
      where: {
        userId_exerciseDefinitionId_recordType: {
          userId: userId,
          exerciseDefinitionId: instance.exerciseDefinitionId,
          recordType: "max_weight"
        }
      },
      update: {
        value: maxWeightThisSession,
        achievedAt: new Date(),
        workoutId: instance.group.workoutId
      },
      create: {
        userId: userId,
        exerciseDefinitionId: instance.exerciseDefinitionId,
        recordType: "max_weight",
        value: maxWeightThisSession,
        unit: "kg",
        achievedAt: new Date(),
        workoutId: instance.group.workoutId
      }
    })

    // Marcar ejercicio instance como PR
    await prisma.exerciseInstance.update({
      where: { id: exerciseInstanceId },
      data: { isPR: true }
    })

    return {
      isPR: true,
      type: "max_weight",
      value: maxWeightThisSession,
      previous: previousMaxWeight._max.weight
    }
  }

  return { isPR: false }
}
```

---

## ✅ Resumen de Funcionalidades Implementadas

### Estructura Completa ✓
- [x] **Workouts Jerárquicos**: Workout → Groups → Exercises → Sets
- [x] **Supersets**: Múltiples ejercicios agrupados para ejecución consecutiva
- [x] **Templates Reutilizables**: Guardar y cargar rutinas predefinidas
- [x] **Ejercicios Custom**: Usuarios pueden crear ejercicios personalizados
- [x] **Ejercicios Globales**: Catálogo precargado de ejercicios comunes
- [x] **Múltiples Mediciones**: Reps/sets, tiempo, distancia, reps solo
- [x] **Personal Records**: Tracking automático de récords personales
- [x] **RPE Tracking**: Rate of Perceived Exertion por set
- [x] **Rest Tracking**: Descansos entre sets
- [x] **Contextual Data**: Mood, location, feeling por workout/ejercicio

### Ventajas del Diseño

**Flexibilidad**:
- Soporta cualquier tipo de entrenamiento (fuerza, cardio, mixto)
- Adaptable a diferentes metodologías (PPL, Upper/Lower, Full Body)
- Templates permiten planificación a largo plazo

**Tracking Granular**:
- Set por set con todos los detalles
- Progreso histórico completo
- PRs automáticos

**Escalabilidad**:
- Índices optimizados para queries frecuentes
- Estructura normalizada
- Fácil agregar nuevas features

---

## 🚀 Próximos Pasos Posibles (Fase 2)

### Social Features
- Usuarios pueden seguirse
- Feed de workouts compartidos
- Comentarios y likes
- Leaderboards

### Advanced Analytics
- Progressive overload tracking
- Volume progression charts
- Fatigue management
- Deload recommendations

### Integraciones
- Wearables (Apple Watch, Fitbit)
- Google Fit / Apple Health
- Spotify (music durante workout)
- Nutrition tracking

---

## 📊 Métricas y Analytics

### Queries Útiles para Dashboard Admin

```sql
-- Usuarios activos últimos 7 días
SELECT COUNT(DISTINCT user_id) 
FROM workouts 
WHERE created_at > NOW() - INTERVAL '7 days';

-- Energy generado hoy
SELECT SUM(total_energy) 
FROM workouts 
WHERE date = CURRENT_DATE;

-- Top ejercicios
SELECT name, COUNT(*) as count 
FROM exercises 
GROUP BY name 
ORDER BY count DESC 
LIMIT 10;

-- Tasa de retención (workouts por semana)
SELECT 
  DATE_TRUNC('week', date) as week,
  COUNT(DISTINCT user_id) as active_users,
  COUNT(*) as total_workouts
FROM workouts
GROUP BY week
ORDER BY week DESC;
```

---

## 🚀 Próximos Pasos

### Opción A: Aprobar este schema
```bash
# Empezamos implementación:
1. Setup Supabase
2. Aplicar este schema
3. Crear seeds
4. Empezar con APIs
```

### Opción B: Modificaciones que quieras hacer
- ¿Agregar más campos?
- ¿Cambiar relaciones?
- ¿Más tablas?
- ¿Menos complejidad?

### Opción C: Simplificar para MVP
Si quieres algo más simple inicialmente:
- Quitar: Challenges, WorkoutTemplate, BodyMeasurement
- Quitar: ExerciseType (usar solo Exercise)
- Simplificar: Profile (menos campos de gamificación)

---

## 💭 Consideraciones Adicionales

### Performance
- Índices en todos los FKs
- Índices compuestos para queries comunes
- Paginación para lists grandes

### Escalabilidad
- Usar `cuid()` en vez de `autoincrement` (mejor para distributed systems)
- JSON fields para flexibilidad
- Soft deletes si necesitamos auditoría

### Seguridad
- Row Level Security (RLS) en Supabase
- Índices en campos de búsqueda
- Validación en aplicación Y base de datos

---

**¿Qué te parece este schema?** 
- ¿Algo que quieras agregar o modificar?
- ¿Muy complejo o está bien?
- ¿Empezamos a implementar o iteramos más?

Dime qué cambios quieres hacer y lo ajustamos! 🎯

