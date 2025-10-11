import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // ============================================================================
  // ACHIEVEMENTS
  // ============================================================================
  
  console.log('📋 Creating achievements...')
  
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

  console.log(`✅ Created ${achievements.length} achievements`)

  // ============================================================================
  // EXERCISE DEFINITIONS
  // ============================================================================
  
  console.log('💪 Creating exercise definitions...')
  
  const exerciseDefinitions = [
    // ========== FUERZA - PECHO ==========
    {
      name: 'Press Banca',
      category: 'strength',
      description: 'Ejercicio compuesto para desarrollo de pecho, hombros y tríceps',
      userId: null,
      measurementTypes: ['reps_sets'],
      defaultMeasurement: 'reps_sets',
      primaryMuscleGroup: ['chest'],
      secondaryMuscleGroup: ['triceps', 'shoulders'],
      equipment: ['barbell', 'bench'],
      difficulty: 'intermediate',
      instructions: '1. Acostado en el banco, agarra la barra con apertura un poco más ancha que tus hombros\n2. Baja la barra controladamente hasta el pecho\n3. Empuja explosivamente hacia arriba\n4. Mantén los pies firmes en el suelo',
      tips: 'Mantén los omóplatos retraídos durante todo el movimiento',
      variations: ['Press Banca Inclinado', 'Press Banca Declinado', 'Press Banca con Mancuernas'],
      isGlobal: true,
      isPublic: false
    },
    {
      name: 'Press Banca Inclinado',
      category: 'strength',
      description: 'Variante del press banca que enfatiza el pecho superior',
      userId: null,
      measurementTypes: ['reps_sets'],
      defaultMeasurement: 'reps_sets',
      primaryMuscleGroup: ['chest'],
      secondaryMuscleGroup: ['shoulders', 'triceps'],
      equipment: ['barbell', 'bench'],
      difficulty: 'intermediate',
      isGlobal: true,
      isPublic: false
    },
    {
      name: 'Flexiones',
      category: 'strength',
      description: 'Ejercicio de peso corporal para pecho y brazos',
      userId: null,
      measurementTypes: ['reps_sets', 'reps_only'],
      defaultMeasurement: 'reps_sets',
      primaryMuscleGroup: ['chest'],
      secondaryMuscleGroup: ['triceps', 'shoulders', 'core'],
      equipment: ['none'],
      difficulty: 'beginner',
      instructions: '1. Manos al ancho de hombros\n2. Cuerpo en línea recta\n3. Baja hasta que el pecho casi toque el suelo\n4. Empuja hacia arriba',
      variations: ['Flexiones Diamante', 'Flexiones Arqueras', 'Flexiones con Palmada'],
      isGlobal: true,
      isPublic: false
    },
    {
      name: 'Aperturas con Mancuernas',
      category: 'strength',
      description: 'Ejercicio de aislamiento para pecho',
      userId: null,
      measurementTypes: ['reps_sets'],
      defaultMeasurement: 'reps_sets',
      primaryMuscleGroup: ['chest'],
      secondaryMuscleGroup: ['shoulders'],
      equipment: ['dumbbells', 'bench'],
      difficulty: 'beginner',
      isGlobal: true,
      isPublic: false
    },
    
    // ========== FUERZA - ESPALDA ==========
    {
      name: 'Peso Muerto',
      category: 'strength',
      description: 'El rey de los ejercicios compuestos para espalda y piernas',
      userId: null,
      measurementTypes: ['reps_sets'],
      defaultMeasurement: 'reps_sets',
      primaryMuscleGroup: ['back', 'glutes'],
      secondaryMuscleGroup: ['hamstrings', 'core', 'forearms'],
      equipment: ['barbell'],
      difficulty: 'advanced',
      instructions: '1. Pies al ancho de caderas, barra sobre mediopié\n2. Agarre pronado justo fuera de las piernas\n3. Espalda recta, pecho arriba\n4. Empuja con las piernas y extiende la cadera',
      tips: 'NUNCA redondees la espalda baja. Usa cinturón si es necesario.',
      variations: ['Peso Muerto Rumano', 'Peso Muerto Sumo', 'Peso Muerto con Trap Bar'],
      isGlobal: true,
      isPublic: false
    },
    {
      name: 'Dominadas',
      category: 'strength',
      description: 'Ejercicio fundamental para desarrollo de espalda',
      userId: null,
      measurementTypes: ['reps_sets', 'reps_only'],
      defaultMeasurement: 'reps_sets',
      primaryMuscleGroup: ['back'],
      secondaryMuscleGroup: ['biceps', 'shoulders'],
      equipment: ['pullup_bar'],
      difficulty: 'intermediate',
      instructions: '1. Agarre pronado más ancho que hombros\n2. Cuelga con brazos extendidos\n3. Tira hasta que barbilla supere la barra\n4. Baja controladamente',
      variations: ['Chin-ups', 'Dominadas Neutras', 'Dominadas Lastradas'],
      isGlobal: true,
      isPublic: false
    },
    {
      name: 'Remo con Barra',
      category: 'strength',
      description: 'Ejercicio compuesto para espalda media',
      userId: null,
      measurementTypes: ['reps_sets'],
      defaultMeasurement: 'reps_sets',
      primaryMuscleGroup: ['back'],
      secondaryMuscleGroup: ['biceps', 'core'],
      equipment: ['barbell'],
      difficulty: 'intermediate',
      isGlobal: true,
      isPublic: false
    },
    {
      name: 'Remo en Polea',
      category: 'strength',
      description: 'Ejercicio de espalda en máquina de cable',
      userId: null,
      measurementTypes: ['reps_sets'],
      defaultMeasurement: 'reps_sets',
      primaryMuscleGroup: ['back'],
      secondaryMuscleGroup: ['biceps'],
      equipment: ['cable_machine'],
      difficulty: 'beginner',
      isGlobal: true,
      isPublic: false
    },
    
    // ========== FUERZA - PIERNAS ==========
    {
      name: 'Sentadillas',
      category: 'strength',
      description: 'El rey de los ejercicios de pierna',
      userId: null,
      measurementTypes: ['reps_sets'],
      defaultMeasurement: 'reps_sets',
      primaryMuscleGroup: ['quadriceps', 'glutes'],
      secondaryMuscleGroup: ['hamstrings', 'core'],
      equipment: ['barbell', 'rack'],
      difficulty: 'intermediate',
      instructions: '1. Barra sobre trapecio alto\n2. Pies al ancho de hombros\n3. Baja hasta que muslos estén paralelos o más\n4. Empuja con talones',
      tips: 'Mantén rodillas en línea con puntas de los pies',
      variations: ['Sentadilla Frontal', 'Sentadilla Búlgara', 'Goblet Squat'],
      isGlobal: true,
      isPublic: false
    },
    {
      name: 'Prensa de Piernas',
      category: 'strength',
      description: 'Ejercicio de piernas en máquina',
      userId: null,
      measurementTypes: ['reps_sets'],
      defaultMeasurement: 'reps_sets',
      primaryMuscleGroup: ['quadriceps', 'glutes'],
      secondaryMuscleGroup: ['hamstrings'],
      equipment: ['machine'],
      difficulty: 'beginner',
      isGlobal: true,
      isPublic: false
    },
    {
      name: 'Zancadas',
      category: 'strength',
      description: 'Ejercicio unilateral para piernas',
      userId: null,
      measurementTypes: ['reps_sets'],
      defaultMeasurement: 'reps_sets',
      primaryMuscleGroup: ['quadriceps', 'glutes'],
      secondaryMuscleGroup: ['hamstrings'],
      equipment: ['dumbbells', 'barbell', 'none'],
      difficulty: 'beginner',
      isGlobal: true,
      isPublic: false
    },
    {
      name: 'Curl Femoral',
      category: 'strength',
      description: 'Aislamiento de isquiotibiales',
      userId: null,
      measurementTypes: ['reps_sets'],
      defaultMeasurement: 'reps_sets',
      primaryMuscleGroup: ['hamstrings'],
      secondaryMuscleGroup: [],
      equipment: ['machine'],
      difficulty: 'beginner',
      isGlobal: true,
      isPublic: false
    },
    
    // ========== FUERZA - HOMBROS ==========
    {
      name: 'Press Militar',
      category: 'strength',
      description: 'Ejercicio fundamental para hombros',
      userId: null,
      measurementTypes: ['reps_sets'],
      defaultMeasurement: 'reps_sets',
      primaryMuscleGroup: ['shoulders'],
      secondaryMuscleGroup: ['triceps', 'core'],
      equipment: ['barbell'],
      difficulty: 'intermediate',
      isGlobal: true,
      isPublic: false
    },
    {
      name: 'Press con Mancuernas',
      category: 'strength',
      description: 'Press de hombros con mancuernas',
      userId: null,
      measurementTypes: ['reps_sets'],
      defaultMeasurement: 'reps_sets',
      primaryMuscleGroup: ['shoulders'],
      secondaryMuscleGroup: ['triceps'],
      equipment: ['dumbbells'],
      difficulty: 'beginner',
      isGlobal: true,
      isPublic: false
    },
    {
      name: 'Elevaciones Laterales',
      category: 'strength',
      description: 'Aislamiento de hombro lateral',
      userId: null,
      measurementTypes: ['reps_sets'],
      defaultMeasurement: 'reps_sets',
      primaryMuscleGroup: ['shoulders'],
      secondaryMuscleGroup: [],
      equipment: ['dumbbells'],
      difficulty: 'beginner',
      isGlobal: true,
      isPublic: false
    },
    {
      name: 'Elevaciones Frontales',
      category: 'strength',
      description: 'Aislamiento de hombro frontal',
      userId: null,
      measurementTypes: ['reps_sets'],
      defaultMeasurement: 'reps_sets',
      primaryMuscleGroup: ['shoulders'],
      secondaryMuscleGroup: [],
      equipment: ['dumbbells', 'barbell'],
      difficulty: 'beginner',
      isGlobal: true,
      isPublic: false
    },
    
    // ========== FUERZA - BRAZOS ==========
    {
      name: 'Curl de Bíceps',
      category: 'strength',
      description: 'Ejercicio de aislamiento para bíceps',
      userId: null,
      measurementTypes: ['reps_sets'],
      defaultMeasurement: 'reps_sets',
      primaryMuscleGroup: ['biceps'],
      secondaryMuscleGroup: ['forearms'],
      equipment: ['barbell', 'dumbbells'],
      difficulty: 'beginner',
      isGlobal: true,
      isPublic: false
    },
    {
      name: 'Curl Martillo',
      category: 'strength',
      description: 'Variante de curl con agarre neutro',
      userId: null,
      measurementTypes: ['reps_sets'],
      defaultMeasurement: 'reps_sets',
      primaryMuscleGroup: ['biceps'],
      secondaryMuscleGroup: ['forearms'],
      equipment: ['dumbbells'],
      difficulty: 'beginner',
      isGlobal: true,
      isPublic: false
    },
    {
      name: 'Fondos en Paralelas',
      category: 'strength',
      description: 'Ejercicio compuesto para tríceps y pecho',
      userId: null,
      measurementTypes: ['reps_sets', 'reps_only'],
      defaultMeasurement: 'reps_sets',
      primaryMuscleGroup: ['triceps'],
      secondaryMuscleGroup: ['chest', 'shoulders'],
      equipment: ['parallel_bars'],
      difficulty: 'intermediate',
      isGlobal: true,
      isPublic: false
    },
    {
      name: 'Extensiones de Tríceps',
      category: 'strength',
      description: 'Aislamiento de tríceps',
      userId: null,
      measurementTypes: ['reps_sets'],
      defaultMeasurement: 'reps_sets',
      primaryMuscleGroup: ['triceps'],
      secondaryMuscleGroup: [],
      equipment: ['dumbbells', 'cable_machine'],
      difficulty: 'beginner',
      isGlobal: true,
      isPublic: false
    },
    
    // ========== CARDIO ==========
    {
      name: 'Running',
      category: 'cardio',
      description: 'Carrera continua',
      userId: null,
      measurementTypes: ['distance', 'time'],
      defaultMeasurement: 'distance',
      primaryMuscleGroup: ['legs', 'cardiovascular'],
      secondaryMuscleGroup: [],
      equipment: ['none'],
      difficulty: 'beginner',
      instructions: 'Mantén un pace constante y respira rítmicamente',
      isGlobal: true,
      isPublic: false
    },
    {
      name: 'Ciclismo',
      category: 'cardio',
      description: 'Bicicleta estática o ruta',
      userId: null,
      measurementTypes: ['distance', 'time'],
      defaultMeasurement: 'distance',
      primaryMuscleGroup: ['legs', 'cardiovascular'],
      secondaryMuscleGroup: [],
      equipment: ['bike'],
      difficulty: 'beginner',
      isGlobal: true,
      isPublic: false
    },
    {
      name: 'Remo Ergómetro',
      category: 'cardio',
      description: 'Máquina de remo',
      userId: null,
      measurementTypes: ['distance', 'time'],
      defaultMeasurement: 'time',
      primaryMuscleGroup: ['back', 'legs', 'cardiovascular'],
      secondaryMuscleGroup: [],
      equipment: ['rowing_machine'],
      difficulty: 'intermediate',
      isGlobal: true,
      isPublic: false
    },
    {
      name: 'Elíptica',
      category: 'cardio',
      description: 'Ejercicio cardiovascular de bajo impacto',
      userId: null,
      measurementTypes: ['time', 'distance'],
      defaultMeasurement: 'time',
      primaryMuscleGroup: ['legs', 'cardiovascular'],
      secondaryMuscleGroup: [],
      equipment: ['machine'],
      difficulty: 'beginner',
      isGlobal: true,
      isPublic: false
    },
    
    // ========== CORE/ABDOMINALES ==========
    {
      name: 'Plancha',
      category: 'strength',
      description: 'Ejercicio isométrico de core',
      userId: null,
      measurementTypes: ['time'],
      defaultMeasurement: 'time',
      primaryMuscleGroup: ['core'],
      secondaryMuscleGroup: ['shoulders'],
      equipment: ['none'],
      difficulty: 'beginner',
      instructions: 'Mantén el cuerpo en línea recta de cabeza a talones',
      variations: ['Plancha Lateral', 'Plancha con Elevación de Pierna'],
      isGlobal: true,
      isPublic: false
    },
    {
      name: 'Abdominales',
      category: 'strength',
      description: 'Crunch tradicional',
      userId: null,
      measurementTypes: ['reps_sets', 'reps_only'],
      defaultMeasurement: 'reps_sets',
      primaryMuscleGroup: ['core'],
      secondaryMuscleGroup: [],
      equipment: ['none'],
      difficulty: 'beginner',
      isGlobal: true,
      isPublic: false
    },
    {
      name: 'Elevaciones de Piernas',
      category: 'strength',
      description: 'Ejercicio para abdominales inferiores',
      userId: null,
      measurementTypes: ['reps_sets'],
      defaultMeasurement: 'reps_sets',
      primaryMuscleGroup: ['core'],
      secondaryMuscleGroup: [],
      equipment: ['none'],
      difficulty: 'intermediate',
      isGlobal: true,
      isPublic: false
    },
    {
      name: 'Russian Twist',
      category: 'strength',
      description: 'Ejercicio rotacional para oblicuos',
      userId: null,
      measurementTypes: ['reps_sets'],
      defaultMeasurement: 'reps_sets',
      primaryMuscleGroup: ['core'],
      secondaryMuscleGroup: [],
      equipment: ['none', 'medicine_ball'],
      difficulty: 'beginner',
      isGlobal: true,
      isPublic: false
    }
  ]

  for (const exercise of exerciseDefinitions) {
    // Buscar si existe
    const existing = await prisma.exerciseDefinition.findFirst({
      where: { 
        name: exercise.name,
        userId: null,
        isGlobal: true
      }
    })
    
    if (!existing) {
      // Solo crear si no existe
      await prisma.exerciseDefinition.create({
        data: exercise
      })
    }
  }

  console.log(`✅ Created ${exerciseDefinitions.length} exercise definitions`)

  console.log('🎉 Database seeded successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })


