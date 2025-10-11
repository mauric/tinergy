# 🗄️ Guía de Setup de Base de Datos - Tinergy

Esta guía te llevará paso a paso para configurar y desplegar la base de datos de Tinergy.

---

## 📋 Requisitos Previos

- Node.js 18.17 o superior
- pnpm (o npm/yarn)
- Una base de datos PostgreSQL (local o remota)

---

## 🚀 Opción 1: Supabase (Recomendado - Más Fácil)

Supabase proporciona PostgreSQL gratuito con herramientas integradas.

### Paso 1: Crear Cuenta en Supabase

1. Ve a [supabase.com](https://supabase.com)
2. Crea una cuenta gratuita
3. Crea un nuevo proyecto
   - **Nombre**: Tinergy
   - **Database Password**: Guarda esto, lo necesitarás
   - **Región**: Elige la más cercana a ti

### Paso 2: Obtener URL de Conexión

1. En tu proyecto, ve a **Settings** → **Database**
2. En la sección **Connection string**, copia la **URI** (modo Pooling)
3. Reemplaza `[YOUR-PASSWORD]` con tu contraseña

Ejemplo:
```
postgresql://postgres.xxxxx:YOUR-PASSWORD@aws-0-us-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true
```

### Paso 3: Configurar Variables de Entorno

1. Crea un archivo `.env` en la raíz del proyecto:
```bash
cp env.example .env
```

2. Edita `.env` y pega tu DATABASE_URL:
```env
DATABASE_URL="tu-url-de-supabase-aqui"
NEXTAUTH_SECRET="genera-uno-con-el-comando-de-abajo"
NEXTAUTH_URL="http://localhost:3000"
```

3. Genera NEXTAUTH_SECRET:
```bash
openssl rand -base64 32
```

### Paso 4: Instalar Dependencias

```bash
pnpm install
```

### Paso 5: Generar Cliente de Prisma

```bash
pnpm db:generate
```

### Paso 6: Aplicar Schema a la Base de Datos

```bash
pnpm db:push
```

Este comando creará todas las tablas en tu base de datos Supabase.

### Paso 7: Poblar con Datos Iniciales (Seed)

```bash
pnpm db:seed
```

Esto creará:
- ✅ 6 Achievements predefinidos
- ✅ 30+ Ejercicios globales (Press Banca, Sentadillas, etc.)

### Paso 8: Verificar en Supabase

1. Ve a tu proyecto en Supabase
2. Click en **Table Editor**
3. Deberías ver todas las tablas creadas
4. Revisa `exercise_definitions` y `achievements` para ver los datos seed

---

## 🖥️ Opción 2: PostgreSQL Local

### Paso 1: Instalar PostgreSQL

**macOS (con Homebrew)**:
```bash
brew install postgresql@16
brew services start postgresql@16
```

**Linux (Ubuntu/Debian)**:
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

**Windows**:
- Descarga el instalador desde [postgresql.org](https://www.postgresql.org/download/windows/)

### Paso 2: Crear Base de Datos

```bash
# Conectar a PostgreSQL
psql postgres

# Dentro de psql:
CREATE DATABASE tinergy;
CREATE USER tinergy_user WITH PASSWORD 'tu_password_segura';
GRANT ALL PRIVILEGES ON DATABASE tinergy TO tinergy_user;
\q
```

### Paso 3: Configurar .env

```bash
cp env.example .env
```

Edita `.env`:
```env
DATABASE_URL="postgresql://tinergy_user:tu_password_segura@localhost:5432/tinergy?schema=public"
NEXTAUTH_SECRET="genera-con: openssl rand -base64 32"
NEXTAUTH_URL="http://localhost:3000"
```

### Paso 4-7: Seguir los mismos pasos que Supabase

```bash
# Instalar dependencias
pnpm install

# Generar cliente Prisma
pnpm db:generate

# Aplicar schema
pnpm db:push

# Seed inicial
pnpm db:seed
```

---

## 🛠️ Comandos Útiles de Prisma

### Ver la Base de Datos (Prisma Studio)

```bash
pnpm db:studio
```

Abre una interfaz web en `http://localhost:5555` para ver y editar datos.

### Crear una Migración

```bash
pnpm db:migrate
```

Crea un archivo de migración SQL versionado. Usa esto en producción.

### Resetear Base de Datos

⚠️ **CUIDADO**: Esto borrará TODOS los datos

```bash
pnpm db:reset
```

### Regenerar Cliente Prisma

Después de cambios en `schema.prisma`:

```bash
pnpm db:generate
```

---

## 🧪 Verificar que Todo Funciona

### 1. Verificar Tablas Creadas

```bash
pnpm db:studio
```

Deberías ver:
- ✅ users
- ✅ profiles
- ✅ exercise_definitions
- ✅ workout_templates
- ✅ template_groups
- ✅ template_exercises
- ✅ workouts
- ✅ workout_groups
- ✅ exercise_instances
- ✅ exercise_sets
- ✅ achievements
- ✅ user_achievements
- ✅ energy_transactions
- ✅ personal_records
- ✅ accounts
- ✅ sessions
- ✅ verification_tokens

### 2. Verificar Datos Seed

En Prisma Studio:
- Click en **exercise_definitions** → Deberías ver ~30 ejercicios
- Click en **achievements** → Deberías ver 6 logros

### 3. Test Rápido de Conexión

Crea un archivo `test-db.ts`:

```typescript
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const exercises = await prisma.exerciseDefinition.count()
  const achievements = await prisma.achievement.count()
  
  console.log(`✅ Ejercicios: ${exercises}`)
  console.log(`✅ Achievements: ${achievements}`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
```

Ejecutar:
```bash
npx tsx test-db.ts
```

---

## 🔧 Solución de Problemas

### Error: "Can't reach database server"

**Causa**: URL de conexión incorrecta o base de datos no accesible

**Solución**:
1. Verifica tu DATABASE_URL en `.env`
2. Asegúrate que PostgreSQL esté corriendo
3. Prueba la conexión:
```bash
psql "tu-database-url"
```

### Error: "Column does not exist"

**Causa**: Schema no aplicado correctamente

**Solución**:
```bash
pnpm db:push --force-reset
pnpm db:seed
```

### Error: "Unique constraint failed"

**Causa**: Ya existe data con ese valor único

**Solución**:
```bash
# Resetear y volver a seed
pnpm db:reset
```

### Error de Permisos en PostgreSQL

**Solución**:
```sql
GRANT ALL PRIVILEGES ON DATABASE tinergy TO tinergy_user;
GRANT ALL ON SCHEMA public TO tinergy_user;
```

---

## 📊 Estructura de la Base de Datos

### Tablas Principales

| Tabla | Propósito | Registros Iniciales |
|-------|-----------|---------------------|
| **exercise_definitions** | Catálogo de ejercicios | ~30 ejercicios |
| **achievements** | Sistema de logros | 6 achievements |
| **workouts** | Entrenamientos ejecutados | 0 (vacío) |
| **users** | Usuarios de la app | 0 (vacío) |

### Ejercicios Precargados

#### Pecho
- Press Banca, Press Banca Inclinado
- Flexiones, Aperturas con Mancuernas

#### Espalda
- Peso Muerto, Dominadas
- Remo con Barra, Remo en Polea

#### Piernas
- Sentadillas, Prensa de Piernas
- Zancadas, Curl Femoral

#### Hombros
- Press Militar, Press con Mancuernas
- Elevaciones Laterales, Elevaciones Frontales

#### Brazos
- Curl de Bíceps, Curl Martillo
- Fondos en Paralelas, Extensiones de Tríceps

#### Cardio
- Running, Ciclismo
- Remo Ergómetro, Elíptica

#### Core
- Plancha, Abdominales
- Elevaciones de Piernas, Russian Twist

---

## 🎯 Próximos Pasos

Ahora que tu base de datos está configurada:

1. **Implementar Autenticación**
   - Seguir guía de NextAuth.js
   - Configurar OAuth providers

2. **Crear APIs**
   - API Routes para CRUD de workouts
   - API Routes para templates
   - API Routes para achievements

3. **Integrar con Frontend**
   - Conectar componentes actuales con APIs
   - Reemplazar `useState` con datos reales

---

## 📝 Comandos de Referencia Rápida

```bash
# Setup inicial
pnpm install
pnpm db:generate
pnpm db:push
pnpm db:seed

# Durante desarrollo
pnpm db:studio          # Ver datos
pnpm dev                # Correr app

# Después de cambios en schema
pnpm db:generate        # Regenerar cliente
pnpm db:push            # Aplicar cambios

# En producción
pnpm db:migrate         # Crear migración
pnpm db:seed            # Poblar datos
```

---

## 🆘 Ayuda

Si tienes problemas:

1. Verifica que todas las variables de entorno están configuradas
2. Asegúrate que PostgreSQL está corriendo
3. Revisa los logs en la terminal
4. Usa `pnpm db:studio` para inspeccionar datos

---

**¡Listo!** Tu base de datos está configurada y lista para usar. 🎉

Puedes empezar a desarrollar las APIs y conectar el frontend.


