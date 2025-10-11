# 🗄️ Prisma - Tinergy Database

Esta carpeta contiene la configuración de la base de datos de Tinergy.

---

## 📁 Archivos

### `schema.prisma`
**Schema de Prisma** - Define toda la estructura de la base de datos

**Contenido**:
- 17 modelos (tablas)
- 25+ relaciones (foreign keys)
- 30+ índices optimizados
- Support para NextAuth.js
- Blockchain-ready

**Modelos**:
- Users & Auth (5 modelos)
- Exercise Definitions (1 modelo)
- Workout Templates (3 modelos)
- Workouts Ejecutados (4 modelos)
- Gamification (4 modelos)

---

### `seed.ts`
**Script de inicialización** - Puebla la base de datos con datos iniciales

**Datos incluidos**:
- ✅ 6 Achievements (Common → Legendary)
- ✅ 30+ Ejercicios globales por categoría:
  - Fuerza: Pecho, Espalda, Piernas, Hombros, Brazos
  - Cardio: Running, Ciclismo, Remo, Elíptica
  - Core: Plancha, Abdominales, etc.

**Ejecutar**:
```bash
pnpm db:seed
```

---

## 🚀 Comandos Principales

### Setup Inicial
```bash
# Generar cliente Prisma
pnpm db:generate

# Crear tablas en database
pnpm db:push

# Poblar con datos iniciales
pnpm db:seed
```

### Durante Desarrollo
```bash
# Ver/editar datos en navegador
pnpm db:studio

# Crear migración
pnpm db:migrate

# Regenerar cliente después de cambios
pnpm db:generate
```

### Utilidades
```bash
# Resetear database (⚠️ borra todo)
pnpm db:reset
```

---

## 📊 Estructura de la Base de Datos

```
User
  └─ Profile (stats, preferences)
  └─ ExerciseDefinition (custom exercises)
  └─ WorkoutTemplate
      └─ TemplateGroup
          └─ TemplateExercise
  └─ Workout
      └─ WorkoutGroup
          └─ ExerciseInstance
              └─ ExerciseSet
  └─ UserAchievement ←→ Achievement
  └─ EnergyTransaction
```

---

## 🔧 Modificar el Schema

1. **Editar** `schema.prisma`
2. **Formatear** (automático en VSCode)
3. **Generar cliente**:
   ```bash
   pnpm db:generate
   ```
4. **Aplicar cambios**:
   ```bash
   pnpm db:push
   # o en producción:
   pnpm db:migrate
   ```

---

## 📖 Documentación

Para más detalles:
- **Setup completo** → [../DATABASE_SETUP.md](../DATABASE_SETUP.md)
- **Docs técnicas** → [../DATABASE_SCHEMA.md](../DATABASE_SCHEMA.md)
- **Quick start** → [../QUICK_START.md](../QUICK_START.md)

---

## 💡 Tips

### Prisma Studio
La mejor forma de ver tus datos:
```bash
pnpm db:studio
```

### Logs en Desarrollo
El cliente Prisma (`lib/prisma.ts`) ya está configurado para mostrar queries en desarrollo.

### Migraciones
- Usa `db:push` en desarrollo
- Usa `db:migrate` en producción

---

**¿Dudas?** Consulta la documentación completa en la raíz del proyecto.


