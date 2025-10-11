# ⚡ Quick Start - Tinergy Database Setup

Esta guía te permite tener la base de datos funcionando en **5 minutos**.

---

## 🚀 Setup Rápido (Supabase - Recomendado)

### 1. Crear Base de Datos (2 min)

1. Ve a [supabase.com](https://supabase.com)
2. Crea cuenta → Nuevo proyecto → **Tinergy**
3. Copia el **Connection string** (URI mode con pooling)
4. Guarda la contraseña -4R*AkT&ABq-ddY

### 2. Configurar Proyecto (1 min)

```bash
# Copiar archivo de ejemplo
cp env.example .env

# Editar .env y pegar:
# - DATABASE_URL de Supabase
# - NEXTAUTH_SECRET (genera con: openssl rand -base64 32)
```

### 3. Instalar y Desplegar (2 min)

```bash
# Instalar dependencias
pnpm install

# Generar Prisma Client
pnpm db:generate

# Crear tablas en Supabase
pnpm db:push

# Poblar con datos iniciales
pnpm db:seed
```

### 4. Verificar

```bash
# Abrir Prisma Studio
pnpm db:studio
```

Deberías ver:
- ✅ **30+ ejercicios** en `exercise_definitions`
- ✅ **6 achievements** en `achievements`
- ✅ **17 tablas** creadas

---

## ✅ ¡Listo!

Tu base de datos está configurada con:

### Ejercicios Precargados
- **Pecho**: Press Banca, Flexiones, Aperturas
- **Espalda**: Peso Muerto, Dominadas, Remos
- **Piernas**: Sentadillas, Prensa, Zancadas
- **Hombros**: Press Militar, Elevaciones
- **Brazos**: Curls, Fondos, Extensiones
- **Cardio**: Running, Ciclismo, Remo, Elíptica
- **Core**: Plancha, Abdominales, Russian Twist

### Achievements
- Primera Sesión (100 energy)
- Racha de 7 Días (500 energy)
- 100 Entrenamientos (1000 energy)
- Maestro del Energy (2000 energy)
- Guerrero Constante (1500 energy)
- Leyenda del Fitness (5000 energy)

---

## 🎯 Próximos Pasos

### Desarrollar APIs

```bash
# Crear archivo de ejemplo
touch app/api/workouts/route.ts
```

Ejemplo de API:

```typescript
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const exercises = await prisma.exerciseDefinition.findMany({
    where: { isGlobal: true, isActive: true },
    orderBy: { name: 'asc' }
  })
  
  return NextResponse.json(exercises)
}
```

### Correr la App

```bash
pnpm dev
```

Abre [http://localhost:3000](http://localhost:3000)

---

## 📊 Comandos Útiles

```bash
pnpm db:studio      # Ver/editar datos en navegador
pnpm db:generate    # Regenerar cliente Prisma
pnpm db:push        # Aplicar cambios de schema
pnpm db:seed        # Poblar datos iniciales
pnpm db:reset       # ⚠️ Resetear todo (borra datos)
```

---

## 🆘 Problemas?

### No conecta a la base de datos
```bash
# Verifica .env
cat .env | grep DATABASE_URL

# Test de conexión
npx prisma db pull
```

### Errores de sincronización
```bash
# Forzar reset y reiniciar
pnpm db:push --force-reset
pnpm db:seed
```

### Ver logs detallados
El archivo `lib/prisma.ts` ya está configurado para mostrar queries en desarrollo.

---

## 📖 Documentación Completa

Para más detalles, consulta:
- **DATABASE_SETUP.md** - Guía completa paso a paso
- **DATABASE_SCHEMA.md** - Documentación del schema
- **TECHNICAL_ANALYSIS.md** - Análisis técnico completo

---

**🎉 ¡Base de datos lista! Ahora puedes empezar a desarrollar las APIs.**


