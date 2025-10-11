# Plan de Implementación - Tinergy

## 🎯 Decisión Estratégica: ¿Qué Stack Usar?

### Opción A: Stack Completo Web3 (Recomendado)
**Mejor para**: Producto final con toda la funcionalidad blockchain

**Stack**:
```
Frontend:     Next.js 15 + TypeScript + Tailwind (actual)
Backend:      Next.js API Routes
Database:     Supabase (PostgreSQL + Auth integrado)
Blockchain:   Polygon (barato, rápido)
Wallet:       RainbowKit + Wagmi
Tokens:       ERC20 (Energy) + ERC721 (NFT Achievements)
Cache:        Upstash Redis
Deployment:   Vercel
```

**Pros**: Funcionalidad completa, verdadero web3, escalable
**Contras**: Más complejo, requiere conocimiento blockchain, más tiempo
**Tiempo**: 6-8 semanas

---

### Opción B: MVP Rápido sin Blockchain (Fast Track)
**Mejor para**: Validar concepto rápido, conseguir usuarios beta

**Stack**:
```
Frontend:     Next.js 15 + TypeScript (actual)
Backend:      Next.js API Routes
Database:     Supabase (todo en uno)
Auth:         Supabase Auth (email, Google, GitHub)
Storage:      Supabase Storage (avatares, imágenes)
Deployment:   Vercel
```

**Pros**: Desarrollo rápido, costos bajos, sin complejidad blockchain
**Contras**: No es web3 real (aún), limita la visión original
**Tiempo**: 2-3 semanas

> **Migración Web3 después**: Se puede agregar blockchain en Fase 2 sin reescribir todo

---

## 🚀 Plan de Implementación: Opción A (Completo)

### Semana 1-2: Base de Datos y Backend

#### Día 1-2: Setup Base de Datos

**1. Crear cuenta Supabase y proyecto**
```bash
# Instalar dependencias
pnpm add @supabase/supabase-js @supabase/auth-helpers-nextjs
pnpm add -D prisma
pnpm add @prisma/client

# Inicializar Prisma
npx prisma init
```

**2. Configurar Prisma Schema** (usar el del TECHNICAL_ANALYSIS.md)

**3. Migrar a Supabase**
```bash
# Crear migración
npx prisma migrate dev --name init

# Generar cliente
npx prisma generate
```

**4. Crear singleton de Prisma**
```typescript
// lib/prisma.ts
import { PrismaClient } from '@prisma/client'

const globalForPrisma = global as unknown as { prisma: PrismaClient }

export const prisma = globalForPrisma.prisma || new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

#### Día 3-4: Autenticación

**1. Instalar NextAuth**
```bash
pnpm add next-auth@beta bcryptjs
pnpm add -D @types/bcryptjs
```

**2. Crear archivos de autenticación**
- `auth.ts` (configuración)
- `auth.config.ts` (providers)
- `middleware.ts` (protección de rutas)
- `app/api/auth/[...nextauth]/route.ts`

**3. Crear páginas**
- `app/login/page.tsx` (reemplazar modal)
- `app/register/page.tsx`
- `app/auth/error/page.tsx`

#### Día 5-7: API Routes

**Estructura de carpetas**:
```
app/api/
├── auth/
│   └── [...nextauth]/
├── workouts/
│   ├── route.ts          # GET all, POST create
│   └── [id]/
│       └── route.ts      # GET one, PATCH update, DELETE
├── achievements/
│   ├── route.ts
│   └── [id]/
├── profile/
│   └── route.ts
└── stats/
    └── route.ts
```

**Ejemplo: Workout API**
```typescript
// app/api/workouts/route.ts
import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { workoutSchema } from '@/lib/validations/workout'

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const workouts = await prisma.workout.findMany({
    where: { userId: session.user.id },
    include: { exercises: { orderBy: { order: 'asc' } } },
    orderBy: { date: 'desc' }
  })

  return NextResponse.json(workouts)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const validated = workoutSchema.parse(body)

    const workout = await prisma.$transaction(async (tx) => {
      // Crear workout
      const newWorkout = await tx.workout.create({
        data: {
          userId: session.user.id!,
          date: new Date(validated.date),
          totalEnergy: validated.totalEnergy,
          notes: validated.notes,
          exercises: {
            create: validated.exercises.map((ex, idx) => ({
              ...ex,
              order: idx
            }))
          }
        },
        include: { exercises: true }
      })

      // Actualizar perfil
      await tx.profile.update({
        where: { userId: session.user.id! },
        data: {
          totalEnergy: { increment: validated.totalEnergy }
        }
      })

      // Verificar logros
      await checkAndUnlockAchievements(tx, session.user.id!)

      return newWorkout
    })

    return NextResponse.json(workout, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
```

#### Día 8-10: Migrar Frontend a usar API

**Crear hooks personalizados**:

```typescript
// hooks/use-workouts.ts
import useSWR from 'swr'

const fetcher = (url: string) => fetch(url).then(r => r.json())

export function useWorkouts() {
  const { data, error, isLoading, mutate } = useSWR('/api/workouts', fetcher)

  const addWorkout = async (workout: CreateWorkoutInput) => {
    const res = await fetch('/api/workouts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(workout)
    })

    if (!res.ok) throw new Error('Failed to create workout')

    const newWorkout = await res.json()
    mutate() // Revalidar datos
    return newWorkout
  }

  return {
    workouts: data,
    isLoading,
    isError: error,
    addWorkout,
    refresh: mutate
  }
}
```

**Actualizar componentes**:

```typescript
// components/workout-tracker.tsx
'use client'

import { useWorkouts } from '@/hooks/use-workouts'
import { useToast } from '@/hooks/use-toast'

export function WorkoutTracker() {
  const { addWorkout } = useWorkouts()
  const { toast } = useToast()

  const saveWorkout = async () => {
    try {
      await addWorkout({
        date: new Date().toISOString(),
        exercises,
        totalEnergy
      })

      toast({
        title: 'Entrenamiento Guardado!',
        description: `Has ganado ${totalEnergy} Energy Tokens`
      })

      setExercises([])
    } catch (error) {
      toast({
        title: 'Error',
        description: 'No se pudo guardar el entrenamiento',
        variant: 'destructive'
      })
    }
  }

  // ... resto del componente
}
```

---

### Semana 3-4: Web3 e Integración Blockchain

#### Día 11-12: Setup Wallet Connection

**1. Instalar dependencias**
```bash
pnpm add @rainbow-me/rainbowkit wagmi viem@2.x @tanstack/react-query
```

**2. Configurar RainbowKit**
```typescript
// app/layout.tsx
import { Providers } from '@/components/providers'

export default function RootLayout({ children }) {
  return (
    <html lang="es" className="dark">
      <body>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
```

```typescript
// components/providers.tsx
'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { WagmiProvider } from 'wagmi'
import { RainbowKitProvider, darkTheme } from '@rainbow-me/rainbowkit'
import { config } from '@/lib/wagmi'
import '@rainbow-me/rainbowkit/styles.css'

const queryClient = new QueryClient()

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider theme={darkTheme({
          accentColor: 'oklch(0.58 0.19 252)',
          borderRadius: 'large'
        })}>
          {children}
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  )
}
```

**3. Agregar botón de conexión al Header**
```typescript
// components/header.tsx
import { ConnectButton } from '@rainbow-me/rainbowkit'

export function Header() {
  return (
    <header>
      {/* ... */}
      <div className="flex items-center gap-4">
        {/* Energy Display */}
        <div className="...">...</div>

        {/* Wallet Connect */}
        <ConnectButton 
          chainStatus="icon"
          showBalance={false}
        />
      </div>
    </header>
  )
}
```

#### Día 13-15: Smart Contracts

**1. Setup Hardhat**
```bash
mkdir contracts
cd contracts
npm init -y
pnpm add --save-dev hardhat @nomicfoundation/hardhat-toolbox
pnpm add @openzeppelin/contracts

npx hardhat init
```

**2. Crear contratos** (usar los del TECHNICAL_ANALYSIS.md)

**3. Deploy a Mumbai testnet**
```typescript
// hardhat.config.ts
import { HardhatUserConfig } from 'hardhat/config'
import '@nomicfoundation/hardhat-toolbox'

const config: HardhatUserConfig = {
  solidity: '0.8.20',
  networks: {
    mumbai: {
      url: process.env.ALCHEMY_MUMBAI_URL,
      accounts: [process.env.DEPLOYER_PRIVATE_KEY!]
    }
  }
}

export default config
```

```bash
npx hardhat run scripts/deploy.ts --network mumbai
```

**4. Guardar direcciones de contratos**
```typescript
// lib/contracts/addresses.ts
export const CONTRACTS = {
  energyToken: '0x...' as const,
  achievementNFT: '0x...' as const,
} as const
```

#### Día 16-17: Integración de Claim Energy

**1. Crear endpoint de firma**
```typescript
// app/api/blockchain/sign-workout/route.ts
import { auth } from '@/auth'
import { signWorkoutClaim } from '@/lib/blockchain/signer'
import { prisma } from '@/lib/prisma'

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { workoutId } = await request.json()

  // Verificar que el workout existe y pertenece al usuario
  const workout = await prisma.workout.findFirst({
    where: {
      id: workoutId,
      userId: session.user.id
    }
  })

  if (!workout) {
    return NextResponse.json({ error: 'Workout not found' }, { status: 404 })
  }

  // Verificar que no se ha reclamado antes
  const existingClaim = await prisma.energyTransaction.findFirst({
    where: {
      sourceId: workoutId,
      type: 'earned'
    }
  })

  if (existingClaim) {
    return NextResponse.json(
      { error: 'Energy already claimed' },
      { status: 400 }
    )
  }

  // Obtener wallet del usuario
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { walletAddress: true }
  })

  if (!user?.walletAddress) {
    return NextResponse.json(
      { error: 'No wallet connected' },
      { status: 400 }
    )
  }

  // Generar hash y firma
  const workoutHash = ethers.keccak256(
    ethers.solidityPacked(['string', 'uint256'], [workoutId, workout.totalEnergy])
  )

  const signature = await signWorkoutClaim(
    user.walletAddress,
    workout.totalEnergy,
    workoutHash
  )

  return NextResponse.json({
    signature,
    workoutHash,
    amount: workout.totalEnergy
  })
}
```

**2. Hook para claim desde frontend**
```typescript
// hooks/use-claim-energy.ts
import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { CONTRACTS } from '@/lib/contracts/addresses'
import { EnergyTokenABI } from '@/lib/contracts/abis'

export function useClaimEnergy() {
  const { writeContract, data: hash, isPending } = useWriteContract()
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash })

  const claimEnergy = async (workoutId: string) => {
    // 1. Obtener firma del backend
    const res = await fetch('/api/blockchain/sign-workout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ workoutId })
    })

    if (!res.ok) {
      const error = await res.json()
      throw new Error(error.error)
    }

    const { signature, workoutHash, amount } = await res.json()

    // 2. Llamar al smart contract
    writeContract({
      address: CONTRACTS.energyToken,
      abi: EnergyTokenABI,
      functionName: 'mintEnergy',
      args: [amount, workoutHash, signature]
    })
  }

  return {
    claimEnergy,
    isPending: isPending || isConfirming,
    isSuccess,
    hash
  }
}
```

**3. Agregar botón en WorkoutTracker**
```typescript
// components/workout-tracker.tsx
import { useClaimEnergy } from '@/hooks/use-claim-energy'

export function WorkoutTracker() {
  const [lastWorkoutId, setLastWorkoutId] = useState<string | null>(null)
  const { claimEnergy, isPending, isSuccess } = useClaimEnergy()

  const saveWorkout = async () => {
    const workout = await addWorkout({...})
    setLastWorkoutId(workout.id)
  }

  const handleClaimEnergy = async () => {
    if (!lastWorkoutId) return
    
    try {
      await claimEnergy(lastWorkoutId)
      toast({ title: 'Energy Tokens reclamados!' })
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive'
      })
    }
  }

  return (
    <div>
      {/* ... workout form ... */}

      {lastWorkoutId && !isSuccess && (
        <Button
          onClick={handleClaimEnergy}
          disabled={isPending}
          className="w-full bg-accent"
        >
          {isPending ? 'Reclamando...' : '⚡ Reclamar Energy Tokens'}
        </Button>
      )}
    </div>
  )
}
```

---

### Semana 5: NFT Achievements

#### Día 18-19: Sistema de Detección de Logros

```typescript
// lib/achievements/detector.ts
import { PrismaClient } from '@prisma/client'

export async function checkAndUnlockAchievements(
  prisma: PrismaClient,
  userId: string
) {
  // Obtener stats del usuario
  const profile = await prisma.profile.findUnique({
    where: { userId }
  })

  const workoutCount = await prisma.workout.count({
    where: { userId }
  })

  const achievements = await prisma.achievement.findMany()

  for (const achievement of achievements) {
    const userAchievement = await prisma.userAchievement.findUnique({
      where: {
        userId_achievementId: { userId, achievementId: achievement.id }
      }
    })

    let progress = 0
    let shouldUnlock = false

    // Calcular progreso según tipo
    switch (achievement.type) {
      case 'workouts':
        progress = workoutCount
        break
      case 'energy':
        progress = profile?.totalEnergy || 0
        break
      case 'streak':
        progress = profile?.currentStreak || 0
        break
    }

    shouldUnlock = progress >= achievement.targetValue

    // Actualizar o crear
    if (userAchievement) {
      if (!userAchievement.unlocked && shouldUnlock) {
        await prisma.userAchievement.update({
          where: { id: userAchievement.id },
          data: {
            progress,
            unlocked: true,
            unlockedAt: new Date()
          }
        })

        // Trigger NFT minting
        await mintAchievementNFT(userId, achievement.id)

        // Dar recompensa de energy
        await prisma.profile.update({
          where: { userId },
          data: {
            totalEnergy: { increment: achievement.energyReward }
          }
        })

        // Registrar transacción
        await prisma.energyTransaction.create({
          data: {
            userId,
            amount: achievement.energyReward,
            type: 'earned',
            source: 'achievement',
            sourceId: achievement.id
          }
        })
      } else {
        await prisma.userAchievement.update({
          where: { id: userAchievement.id },
          data: { progress }
        })
      }
    } else {
      await prisma.userAchievement.create({
        data: {
          userId,
          achievementId: achievement.id,
          progress,
          unlocked: shouldUnlock,
          unlockedAt: shouldUnlock ? new Date() : null
        }
      })

      if (shouldUnlock) {
        await mintAchievementNFT(userId, achievement.id)
      }
    }
  }
}
```

#### Día 20-21: Minting de NFTs

```typescript
// lib/blockchain/nft-minter.ts
import { ethers } from 'ethers'
import { uploadToIPFS } from './ipfs'

export async function mintAchievementNFT(
  userId: string,
  achievementId: string
) {
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user?.walletAddress) return

  const achievement = await prisma.achievement.findUnique({
    where: { id: achievementId }
  })
  if (!achievement) return

  // 1. Generar metadata
  const metadata = {
    name: achievement.title,
    description: achievement.description,
    image: await generateAchievementImage(achievement),
    attributes: [
      { trait_type: 'Type', value: achievement.type },
      { trait_type: 'Energy Reward', value: achievement.energyReward },
      { trait_type: 'Unlocked At', value: new Date().toISOString() }
    ]
  }

  // 2. Subir a IPFS
  const metadataURI = await uploadToIPFS(metadata)

  // 3. Mintear NFT
  const provider = new ethers.JsonRpcProvider(process.env.ALCHEMY_RPC_URL)
  const wallet = new ethers.Wallet(process.env.MINTER_PRIVATE_KEY!, provider)

  const nftContract = new ethers.Contract(
    CONTRACTS.achievementNFT,
    AchievementNFTABI,
    wallet
  )

  const tx = await nftContract.mintAchievement(
    user.walletAddress,
    achievement.type,
    metadataURI
  )

  const receipt = await tx.wait()

  // 4. Guardar tokenId en DB
  const tokenId = receipt.logs[0].topics[3] // ERC721 Transfer event

  await prisma.userAchievement.update({
    where: {
      userId_achievementId: { userId, achievementId }
    },
    data: {
      nftTokenId: tokenId
    }
  })

  return tokenId
}
```

---

### Semana 6: Seguridad y Testing

#### Día 22-23: Seguridad

**1. Rate Limiting**
```bash
pnpm add @upstash/ratelimit @upstash/redis
```

```typescript
// middleware.ts
import { auth } from '@/auth'
import { ratelimit } from '@/lib/rate-limit'

export default auth(async (req) => {
  // Rutas protegidas
  if (req.nextUrl.pathname.startsWith('/api/')) {
    const identifier = req.auth?.user?.id || req.ip || 'anonymous'
    
    try {
      const { success } = await ratelimit.limit(identifier)
      
      if (!success) {
        return Response.json(
          { error: 'Too many requests' },
          { status: 429 }
        )
      }
    } catch (error) {
      console.error('Rate limit error:', error)
    }
  }

  return NextResponse.next()
})
```

**2. Validación con Zod en todos los endpoints**

**3. Headers de seguridad** (ver TECHNICAL_ANALYSIS.md)

#### Día 24-25: Testing

```bash
pnpm add -D vitest @testing-library/react @testing-library/jest-dom
pnpm add -D @playwright/test
```

**Unit tests**:
```typescript
// __tests__/lib/energy-calculator.test.ts
import { describe, it, expect } from 'vitest'
import { calculateEnergy } from '@/lib/energy-calculator'

describe('Energy Calculator', () => {
  it('should calculate correct energy for exercise', () => {
    const energy = calculateEnergy(3, 10, 50)
    expect(energy).toBe(1530) // 3 * 10 * 51
  })

  it('should handle bodyweight exercises', () => {
    const energy = calculateEnergy(3, 10, 0)
    expect(energy).toBe(30) // 3 * 10 * 1
  })
})
```

**E2E tests**:
```typescript
// e2e/workout-flow.spec.ts
import { test, expect } from '@playwright/test'

test('user can create workout and claim energy', async ({ page }) => {
  await page.goto('http://localhost:3000')
  
  // Login
  await page.click('text=Iniciar Sesión')
  await page.fill('input[type=email]', 'test@example.com')
  await page.fill('input[type=password]', 'password123')
  await page.click('button[type=submit]')
  
  // Navigate to workout
  await page.click('text=Entrenar')
  
  // Add exercise
  await page.selectOption('select', 'Push ups')
  await page.fill('input[id=sets]', '3')
  await page.fill('input[id=reps]', '10')
  await page.click('text=Agregar Ejercicio')
  
  // Save workout
  await page.click('text=Guardar Entrenamiento')
  
  // Verify success
  await expect(page.locator('text=Entrenamiento Guardado')).toBeVisible()
})
```

---

## 📦 Checklist de Deployment

### Pre-deployment

- [ ] Variables de entorno configuradas en Vercel
- [ ] Database migraciones aplicadas en producción
- [ ] Smart contracts deployados en mainnet (Polygon)
- [ ] Dominios verificados y SSL configurado
- [ ] Backups de database configurados
- [ ] Monitoring configurado (Sentry, LogRocket)
- [ ] Analytics configurado (PostHog, Google Analytics)

### Deployment

```bash
# Build local test
pnpm build

# Deploy a Vercel
vercel --prod

# Verificar deployment
curl https://tinergy.app/api/health
```

### Post-deployment

- [ ] Smoke tests en producción
- [ ] Verificar transacciones blockchain
- [ ] Monitorear logs y errores
- [ ] Test de carga básico
- [ ] Documentación actualizada

---

## 💡 Tips y Mejores Prácticas

### Durante el Desarrollo

1. **Usar git branches**
```bash
git checkout -b feature/database-setup
git checkout -b feature/auth
git checkout -b feature/blockchain
```

2. **Commits frecuentes**
```bash
git commit -m "feat: add user authentication"
git commit -m "fix: energy calculation rounding"
git commit -m "refactor: extract workout logic"
```

3. **Testing continuo**
```bash
# Terminal 1: Dev server
pnpm dev

# Terminal 2: Tests en watch mode
pnpm test:watch
```

4. **Code reviews** (incluso si eres solo tú, revisar después de 1 día)

### Debugging

```typescript
// Usar console.log estratégicamente
console.log('[WORKOUT] Creating:', { userId, totalEnergy, exerciseCount })

// Pero usar logger en producción
import { logger } from '@/lib/logger'
logger.info('Workout created', { userId, workoutId })
```

### Performance

```typescript
// Lazy load componentes pesados
const ChartComponent = dynamic(() => import('@/components/chart'), {
  loading: () => <Skeleton />
})

// Optimizar imágenes
import Image from 'next/image'
<Image src="/logo.png" width={50} height={50} alt="Logo" />
```

---

## 🆘 Troubleshooting Común

### Problema: "Prisma Client not generated"
```bash
npx prisma generate
```

### Problema: "Module not found: wagmi"
```bash
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### Problema: "Smart contract reverted"
- Verificar que la firma sea correcta
- Verificar que el workout no haya sido reclamado antes
- Verificar gas fees

### Problema: "NEXTAUTH_SECRET missing"
```bash
openssl rand -base64 32
# Copiar output a .env
```

---

## 📚 Recursos Útiles

- [Next.js Docs](https://nextjs.org/docs)
- [Prisma Docs](https://www.prisma.io/docs)
- [RainbowKit Docs](https://www.rainbowkit.com/docs/introduction)
- [Wagmi Docs](https://wagmi.sh)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts)
- [Supabase Docs](https://supabase.com/docs)

---

¿Listo para empezar? Recomiendo comenzar con la **Semana 1** y avanzar paso a paso. ¡Mucha suerte! 🚀



