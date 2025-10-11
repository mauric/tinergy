# ⚡ ACCIÓN REQUERIDA - Desplegar Base de Datos

## 🎯 Tu Próximo Paso (5 minutos)

La base de datos está **100% implementada**. Solo necesitas desplegarla.

---

## 1️⃣ Configurar Database

### Opción A: Supabase (Recomendado - Gratis)

```bash
# 1. Ir a supabase.com
# 2. Crear proyecto "Tinergy"
# 3. Copiar Connection String (URI con pooling)
# 4. Pegar en .env
```

### Opción B: PostgreSQL Local

```bash
# macOS
brew install postgresql@16
createdb tinergy
```

---

## 2️⃣ Configurar .env

```bash
cp env.example .env
# Editar .env y pegar tu DATABASE_URL
```

Mínimo requerido:
```env
DATABASE_URL="postgresql://..."
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="genera-con: openssl rand -base64 32"
```

---

## 3️⃣ Ejecutar (Todo en Uno)

```bash
pnpm install && \
pnpm db:generate && \
pnpm db:push && \
pnpm db:seed && \
pnpm db:studio
```

**Esto hará**:
- ✅ Instalar dependencias (Prisma, etc.)
- ✅ Generar cliente Prisma
- ✅ Crear 17 tablas en tu database
- ✅ Poblar con 30+ ejercicios y 6 achievements
- ✅ Abrir navegador para ver los datos

---

## ✅ Verificación

Después de ejecutar, deberías ver en Prisma Studio:

- ✅ 17 tablas creadas
- ✅ 6 achievements en `achievements`
- ✅ 30+ ejercicios en `exercise_definitions`
- ✅ 0 usuarios (normal, esperando registro)
- ✅ 0 workouts (normal, esperando uso)

---

## 🆘 Problemas?

### "Can't reach database"
```bash
# Verifica .env
cat .env | grep DATABASE_URL
```

### "Module not found"
```bash
pnpm install
```

### "Table already exists"
```bash
pnpm db:push --force-reset
pnpm db:seed
```

---

## 📚 Más Info

- **Setup detallado** → [QUICK_START.md](QUICK_START.md)
- **Troubleshooting** → [DATABASE_SETUP.md](DATABASE_SETUP.md)
- **Entender schema** → [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md)

---

## 🎉 Después del Deploy

Una vez que veas los datos en Prisma Studio:

**Siguiente fase**: Backend APIs

Lee [WHATS_NEXT.md](WHATS_NEXT.md) para decidir:
- Opción A: Backend rápido (1-2 semanas)
- Opción B: Web3 completo (4-6 semanas)
- Opción C: Iterativo (recomendado)

---

## ⚡ RESUMEN

```
1. Crear cuenta Supabase (2 min)
2. Copiar DATABASE_URL
3. Configurar .env
4. Ejecutar: pnpm install && pnpm db:generate && pnpm db:push && pnpm db:seed
5. Verificar en Prisma Studio
```

**¡5 minutos y tendrás una base de datos profesional funcionando!** 🚀

---

_**TIP**: Marca este archivo como completado cuando hayas desplegado la database._


