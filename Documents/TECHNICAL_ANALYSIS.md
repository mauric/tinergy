# Análisis Técnico y Plan de Mejoras - Tinergy

## 📋 Resumen Ejecutivo

Este documento presenta un análisis exhaustivo del estado actual de Tinergy y propone mejoras críticas para transformarlo de un prototipo demo a una aplicación web3 de producción completa.

**Estado Actual**: Prototipo funcional frontend-only con datos mockeados
**Objetivo**: Aplicación web3 completa con blockchain, autenticación real, y persistencia de datos

---

## 🔍 Estado Actual del Proyecto

### ✅ Fortalezas Actuales

1. **UI/UX Excelente**
   - Diseño moderno y atractivo con gradientes y efectos visuales
   - Responsivo y mobile-friendly
   - Componentes reutilizables con shadcn/ui
   - Sistema de diseño consistente

2. **Arquitectura Frontend Sólida**
   - Next.js 15 con App Router
   - TypeScript para type safety
   - Estructura de componentes bien organizada
   - Visualización de datos con Recharts

3. **Concepto y Visión Clara**
   - Proof of Energy bien definido
   - Sistema de logros gamificado
   - Fórmula de cálculo de energía establecida

### ⚠️ Limitaciones Críticas

#### 1. **Sin Persistencia de Datos**
```typescript
// Actual: datos en estado local que se pierden al recargar
const [workouts, setWorkouts] = useState<Workout[]>([...])
const [achievements, setAchievements] = useState<Achievement[]>([...])
```
**Problema**: 
- Datos se pierden al refrescar la página
- No hay sincronización entre dispositivos
- No hay historial real del usuario

#### 2. **Autenticación Simulada**
```typescript
// components/login-modal.tsx línea 24
if (email && password) {
  onLogin() // acepta cualquier credencial
}
```
**Problemas**:
- Sin validación real de credenciales
- Sin gestión de sesiones
- Sin protección de rutas
- Sin perfiles de usuario únicos

#### 3. **Sin Backend / API**
**Problemas**:
- No hay servidor para procesar lógica de negocio
- No hay validación server-side
- No hay endpoints para CRUD operations
- No hay integración con servicios externos

#### 4. **Sin Integración Blockchain**
```typescript
// profile.tsx línea 305
<Badge variant="outline" className="font-mono text-xs">
  Wallet: 0x7a8f...9c2e  // Hardcoded, no es real
</Badge>
```
**Problemas**:
- No hay wallet real conectado
- Energy Tokens no están en blockchain
- NFTs no están acuñados (minted)
- No hay smart contracts

#### 5. **Sin Base de Datos**
**Problemas**:
- No hay persistencia
- No hay relaciones entre entidades
- No hay consultas complejas
- No hay backup de datos

#### 6. **Seguridad Inexistente**
**Problemas**:
- Sin HTTPS enforcement
- Sin sanitización de inputs
- Sin rate limiting
- Sin protección CSRF/XSS
- Sin validación de datos server-side

---

## 🎯 Plan de Mejoras Propuesto

### Fase 1: Fundamentos (Backend & Base de Datos)

#### 1.1 Base de Datos - PostgreSQL + Prisma

**Tecnologías Recomendadas**:
- **PostgreSQL**: Base de datos relacional robusta
- **Prisma**: ORM moderno para TypeScript
- **Supabase** o **Neon**: PostgreSQL serverless para deployment fácil

**Schema Propuesto**:

```prisma
// prisma/schema.prisma

model User {
  id            String   @id @default(cuid())
  email         String   @unique
  passwordHash  String
  name          String?
  walletAddress String?  @unique
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  workouts      Workout[]
  achievements  UserAchievement[]
  profile       Profile?
  
  @@index([email])
  @@index([walletAddress])
}

model Profile {
  id              String   @id @default(cuid())
  userId          String   @unique
  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  totalEnergy     Int      @default(0)
  currentStreak   Int      @default(0)
  longestStreak   Int      @default(0)
  avatarUrl       String?
  bio             String?
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}

model Workout {
  id          String     @id @default(cuid())
  userId      String
  user        User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  date        DateTime
  totalEnergy Int
  notes       String?
  
  exercises   Exercise[]
  
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
  
  @@index([userId, date])
}

model Exercise {
  id        String  @id @default(cuid())
  workoutId String
  workout   Workout @relation(fields: [workoutId], references: [id], onDelete: Cascade)
  
  name      String
  sets      Int
  reps      Int
  weight    Float
  energy    Int
  
  order     Int     // Para mantener el orden
  
  @@index([workoutId])
}

model Achievement {
  id             String   @id @default(cuid())
  title          String
  description    String
  icon           String
  type           String   // 'workouts', 'energy', 'streak', etc.
  targetValue    Int
  energyReward   Int
  nftMetadataUri String?
  
  users          UserAchievement[]
  
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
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
  nftTokenId    String?  // ID del NFT en blockchain
  
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  @@unique([userId, achievementId])
  @@index([userId])
}

model EnergyTransaction {
  id              String   @id @default(cuid())
  userId          String
  amount          Int
  type            String   // 'earned', 'spent', 'transferred'
  source          String   // 'workout', 'achievement', 'transfer'
  sourceId        String?  // workoutId o achievementId
  blockchainTxHash String? // hash de la transacción en blockchain
  
  createdAt       DateTime @default(now())
  
  @@index([userId, createdAt])
}
```

**Ventajas**:
- Relaciones claras entre entidades
- Historial completo de transacciones
- Escalabilidad
- Integridad referencial
- Queries optimizadas con índices

#### 1.2 Backend API - Next.js API Routes + tRPC

**Opción A: Next.js API Routes (Recomendado para comenzar)**

```typescript
// app/api/workouts/route.ts
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'

export async function GET() {
  const session = await getServerSession()
  
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  
  const workouts = await prisma.workout.findMany({
    where: { userId: session.user.id },
    include: { exercises: true },
    orderBy: { date: 'desc' }
  })
  
  return NextResponse.json(workouts)
}

export async function POST(request: Request) {
  const session = await getServerSession()
  
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  
  const body = await request.json()
  
  // Validación con Zod
  const workout = await prisma.workout.create({
    data: {
      userId: session.user.id,
      date: body.date,
      totalEnergy: body.totalEnergy,
      exercises: {
        create: body.exercises
      }
    },
    include: { exercises: true }
  })
  
  // Actualizar energy total del usuario
  await prisma.profile.update({
    where: { userId: session.user.id },
    data: {
      totalEnergy: { increment: body.totalEnergy }
    }
  })
  
  return NextResponse.json(workout, { status: 201 })
}
```

**Opción B: tRPC (Mejor experiencia de desarrollo)**

```typescript
// server/routers/workout.ts
import { z } from 'zod'
import { router, protectedProcedure } from '../trpc'

export const workoutRouter = router({
  getAll: protectedProcedure
    .query(async ({ ctx }) => {
      return ctx.prisma.workout.findMany({
        where: { userId: ctx.session.user.id },
        include: { exercises: true },
        orderBy: { date: 'desc' }
      })
    }),
    
  create: protectedProcedure
    .input(z.object({
      date: z.string(),
      exercises: z.array(z.object({
        name: z.string(),
        sets: z.number().min(1),
        reps: z.number().min(1),
        weight: z.number().min(0),
        energy: z.number()
      })),
      totalEnergy: z.number()
    }))
    .mutation(async ({ ctx, input }) => {
      const workout = await ctx.prisma.workout.create({
        data: {
          userId: ctx.session.user.id,
          date: new Date(input.date),
          totalEnergy: input.totalEnergy,
          exercises: {
            create: input.exercises.map((ex, idx) => ({
              ...ex,
              order: idx
            }))
          }
        },
        include: { exercises: true }
      })
      
      // Actualizar perfil
      await ctx.prisma.profile.update({
        where: { userId: ctx.session.user.id },
        data: { totalEnergy: { increment: input.totalEnergy } }
      })
      
      return workout
    })
})
```

#### 1.3 Autenticación & Autorización

**Tecnología Recomendada: NextAuth.js v5 (Auth.js)**

```typescript
// auth.config.ts
import { NextAuthConfig } from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import Google from 'next-auth/providers/google'
import { compare } from 'bcrypt'
import { prisma } from '@/lib/prisma'

export default {
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET
    }),
    
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }
        
        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string }
        })
        
        if (!user || !user.passwordHash) {
          return null
        }
        
        const isValid = await compare(
          credentials.password as string,
          user.passwordHash
        )
        
        if (!isValid) {
          return null
        }
        
        return {
          id: user.id,
          email: user.email,
          name: user.name
        }
      }
    })
  ],
  
  callbacks: {
    async session({ session, token }) {
      if (token.sub && session.user) {
        session.user.id = token.sub
      }
      return session
    },
    
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id
      }
      return token
    }
  },
  
  pages: {
    signIn: '/login',
    error: '/auth/error'
  },
  
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60 // 30 días
  }
} satisfies NextAuthConfig
```

**Middleware para proteger rutas**:

```typescript
// middleware.ts
import { auth } from '@/auth'
import { NextResponse } from 'next/server'

export default auth((req) => {
  const { pathname } = req.nextUrl
  
  // Rutas públicas
  const publicRoutes = ['/', '/login', '/register', '/api/auth']
  
  const isPublic = publicRoutes.some(route => pathname.startsWith(route))
  
  if (!isPublic && !req.auth) {
    const loginUrl = new URL('/login', req.url)
    loginUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(loginUrl)
  }
  
  return NextResponse.next()
})

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)']
}
```

---

### Fase 2: Integración Web3 (Blockchain & Wallets)

#### 2.1 Integración de Wallet - RainbowKit + Wagmi + Viem

**Stack Recomendado**:
- **RainbowKit**: UI para conectar wallets (MetaMask, WalletConnect, Coinbase, etc.)
- **Wagmi**: React hooks para Ethereum
- **Viem**: Biblioteca TypeScript para interactuar con Ethereum

**Instalación**:
```bash
pnpm add @rainbow-me/rainbowkit wagmi viem@2.x @tanstack/react-query
```

**Configuración**:

```typescript
// lib/wagmi.ts
import { getDefaultConfig } from '@rainbow-me/rainbowkit'
import { polygon, polygonMumbai } from 'wagmi/chains'

export const config = getDefaultConfig({
  appName: 'Tinergy',
  projectId: process.env.NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID!,
  chains: [polygon, polygonMumbai],
  ssr: true,
})
```

```typescript
// app/providers.tsx
'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { WagmiProvider } from 'wagmi'
import { RainbowKitProvider } from '@rainbow-me/rainbowkit'
import { config } from '@/lib/wagmi'
import '@rainbow-me/rainbowkit/styles.css'

const queryClient = new QueryClient()

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>
          {children}
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  )
}
```

**Componente de conexión**:

```typescript
// components/connect-wallet.tsx
'use client'

import { ConnectButton } from '@rainbow-me/rainbowkit'
import { useAccount } from 'wagmi'

export function ConnectWallet() {
  const { address, isConnected } = useAccount()
  
  return (
    <div>
      <ConnectButton 
        chainStatus="icon"
        accountStatus="avatar"
        showBalance={false}
      />
      
      {isConnected && (
        <div className="text-xs text-muted-foreground mt-2">
          Wallet conectado: {address?.slice(0, 6)}...{address?.slice(-4)}
        </div>
      )}
    </div>
  )
}
```

#### 2.2 Smart Contracts - Solidity

**Contratos Necesarios**:

1. **EnergyToken.sol** - Token ERC20 para Energy Tokens
2. **AchievementNFT.sol** - NFTs ERC721 para logros
3. **TinergyRewards.sol** - Sistema de recompensas

```solidity
// contracts/EnergyToken.sol
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/security/Pausable.sol";

contract EnergyToken is ERC20, AccessControl, Pausable {
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");
    
    // Mapping de workout hash a si ya fue reclamado
    mapping(bytes32 => bool) public workoutClaimed;
    
    event EnergyMinted(address indexed user, uint256 amount, bytes32 workoutHash);
    
    constructor() ERC20("Tinergy Energy Token", "TENERGY") {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(MINTER_ROLE, msg.sender);
        _grantRole(PAUSER_ROLE, msg.sender);
    }
    
    /**
     * @dev Mintea energy tokens después de verificar workout
     * @param to Dirección del usuario
     * @param amount Cantidad de energy tokens
     * @param workoutHash Hash único del workout
     * @param signature Firma del backend verificando el workout
     */
    function mintEnergy(
        address to,
        uint256 amount,
        bytes32 workoutHash,
        bytes memory signature
    ) external whenNotPaused {
        require(!workoutClaimed[workoutHash], "Workout already claimed");
        require(verify(to, amount, workoutHash, signature), "Invalid signature");
        
        workoutClaimed[workoutHash] = true;
        _mint(to, amount);
        
        emit EnergyMinted(to, amount, workoutHash);
    }
    
    function verify(
        address user,
        uint256 amount,
        bytes32 workoutHash,
        bytes memory signature
    ) internal view returns (bool) {
        bytes32 messageHash = keccak256(abi.encodePacked(user, amount, workoutHash));
        bytes32 ethSignedMessageHash = getEthSignedMessageHash(messageHash);
        return recoverSigner(ethSignedMessageHash, signature) == getRoleMember(MINTER_ROLE, 0);
    }
    
    function getEthSignedMessageHash(bytes32 messageHash) internal pure returns (bytes32) {
        return keccak256(abi.encodePacked("\x19Ethereum Signed Message:\n32", messageHash));
    }
    
    function recoverSigner(bytes32 ethSignedMessageHash, bytes memory signature) 
        internal pure returns (address) 
    {
        (bytes32 r, bytes32 s, uint8 v) = splitSignature(signature);
        return ecrecover(ethSignedMessageHash, v, r, s);
    }
    
    function splitSignature(bytes memory sig) internal pure returns (bytes32 r, bytes32 s, uint8 v) {
        require(sig.length == 65, "Invalid signature length");
        assembly {
            r := mload(add(sig, 32))
            s := mload(add(sig, 64))
            v := byte(0, mload(add(sig, 96)))
        }
    }
    
    function pause() external onlyRole(PAUSER_ROLE) {
        _pause();
    }
    
    function unpause() external onlyRole(PAUSER_ROLE) {
        _unpause();
    }
}
```

```solidity
// contracts/AchievementNFT.sol
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

contract AchievementNFT is ERC721URIStorage, AccessControl {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIds;
    
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    
    // Achievement type -> tokenURI template
    mapping(string => string) public achievementMetadata;
    
    // User -> Achievement -> TokenId
    mapping(address => mapping(string => uint256)) public userAchievements;
    
    event AchievementMinted(address indexed user, string achievementType, uint256 tokenId);
    
    constructor() ERC721("Tinergy Achievement", "TACHV") {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(MINTER_ROLE, msg.sender);
    }
    
    function mintAchievement(
        address to,
        string memory achievementType,
        string memory tokenURI
    ) external onlyRole(MINTER_ROLE) returns (uint256) {
        require(userAchievements[to][achievementType] == 0, "Achievement already claimed");
        
        _tokenIds.increment();
        uint256 newTokenId = _tokenIds.current();
        
        _mint(to, newTokenId);
        _setTokenURI(newTokenId, tokenURI);
        
        userAchievements[to][achievementType] = newTokenId;
        
        emit AchievementMinted(to, achievementType, newTokenId);
        
        return newTokenId;
    }
    
    function setAchievementMetadata(string memory achievementType, string memory metadataURI) 
        external onlyRole(DEFAULT_ADMIN_ROLE) 
    {
        achievementMetadata[achievementType] = metadataURI;
    }
    
    function supportsInterface(bytes4 interfaceId) 
        public view override(ERC721URIStorage, AccessControl) returns (bool) 
    {
        return super.supportsInterface(interfaceId);
    }
}
```

**Backend para firmar transacciones**:

```typescript
// lib/blockchain/signer.ts
import { ethers } from 'ethers'

export async function signWorkoutClaim(
  userAddress: string,
  amount: number,
  workoutHash: string
) {
  const wallet = new ethers.Wallet(process.env.BLOCKCHAIN_SIGNER_PRIVATE_KEY!)
  
  const messageHash = ethers.solidityPackedKeccak256(
    ['address', 'uint256', 'bytes32'],
    [userAddress, amount, workoutHash]
  )
  
  const signature = await wallet.signMessage(ethers.getBytes(messageHash))
  
  return signature
}
```

#### 2.3 Interacción con Contratos desde el Frontend

```typescript
// hooks/use-claim-energy.ts
import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { parseEther } from 'viem'
import { EnergyTokenABI } from '@/contracts/abis'

export function useClaimEnergy() {
  const { writeContract, data: hash } = useWriteContract()
  
  const { isLoading, isSuccess } = useWaitForTransactionReceipt({
    hash,
  })
  
  const claimEnergy = async (
    amount: number,
    workoutId: string
  ) => {
    // 1. Obtener firma del backend
    const response = await fetch('/api/blockchain/sign-workout', {
      method: 'POST',
      body: JSON.stringify({ workoutId, amount })
    })
    
    const { signature, workoutHash } = await response.json()
    
    // 2. Ejecutar transacción
    writeContract({
      address: process.env.NEXT_PUBLIC_ENERGY_TOKEN_ADDRESS as `0x${string}`,
      abi: EnergyTokenABI,
      functionName: 'mintEnergy',
      args: [parseEther(amount.toString()), workoutHash, signature]
    })
  }
  
  return { claimEnergy, isLoading, isSuccess, hash }
}
```

---

### Fase 3: Seguridad

#### 3.1 Validación de Datos

**Zod para validación exhaustiva**:

```typescript
// lib/validations/workout.ts
import { z } from 'zod'

export const exerciseSchema = z.object({
  name: z.string().min(1).max(100),
  sets: z.number().int().min(1).max(20),
  reps: z.number().int().min(1).max(100),
  weight: z.number().min(0).max(1000),
  energy: z.number().int().min(0)
})

export const workoutSchema = z.object({
  date: z.string().datetime(),
  exercises: z.array(exerciseSchema).min(1).max(50),
  totalEnergy: z.number().int().min(0),
  notes: z.string().max(500).optional()
}).refine(
  (data) => {
    const calculatedEnergy = data.exercises.reduce((sum, ex) => sum + ex.energy, 0)
    return calculatedEnergy === data.totalEnergy
  },
  { message: 'Total energy no coincide con la suma de ejercicios' }
)

// Validación de energy calculation
export function validateEnergyCalculation(exercise: z.infer<typeof exerciseSchema>): boolean {
  const expectedEnergy = exercise.sets * exercise.reps * (exercise.weight + 1)
  return Math.abs(exercise.energy - expectedEnergy) < 0.01 // tolerancia de redondeo
}
```

#### 3.2 Rate Limiting

```typescript
// lib/rate-limit.ts
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

export const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '10 s'), // 10 requests por 10 segundos
  analytics: true,
})

// Uso en API routes
export async function checkRateLimit(identifier: string) {
  const { success, limit, reset, remaining } = await ratelimit.limit(identifier)
  
  if (!success) {
    throw new Error('Rate limit exceeded')
  }
  
  return { limit, reset, remaining }
}
```

#### 3.3 Sanitización y Protección XSS

```typescript
// lib/security/sanitize.ts
import DOMPurify from 'isomorphic-dompurify'

export function sanitizeHtml(dirty: string): string {
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br'],
    ALLOWED_ATTR: []
  })
}

export function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove < >
    .substring(0, 1000) // Limitar longitud
}
```

#### 3.4 Headers de Seguridad

```typescript
// next.config.mjs
const nextConfig = {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block'
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin'
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()'
          }
        ]
      }
    ]
  }
}
```

---

### Fase 4: Mejoras de Funcionalidad

#### 4.1 Sistema de Caché

```typescript
// lib/cache.ts
import { Redis } from '@upstash/redis'

const redis = Redis.fromEnv()

export async function getCachedData<T>(
  key: string,
  fetchFn: () => Promise<T>,
  ttl: number = 60
): Promise<T> {
  const cached = await redis.get(key)
  
  if (cached) {
    return cached as T
  }
  
  const data = await fetchFn()
  await redis.setex(key, ttl, data)
  
  return data
}
```

#### 4.2 Webhooks y Notificaciones

```typescript
// lib/notifications/webhook.ts
export async function notifyAchievementUnlocked(
  userId: string,
  achievementId: string
) {
  // Enviar email
  await sendEmail({
    to: user.email,
    subject: '🏆 ¡Nuevo logro desbloqueado!',
    template: 'achievement-unlocked',
    data: { achievement }
  })
  
  // Webhook a Discord/Slack
  await fetch(process.env.DISCORD_WEBHOOK_URL!, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      content: `🎉 ${user.name} desbloqueó: **${achievement.title}**!`
    })
  })
}
```

#### 4.3 Analytics y Métricas

```typescript
// lib/analytics/posthog.ts
import { PostHog } from 'posthog-node'

const posthog = new PostHog(process.env.POSTHOG_API_KEY!)

export function trackWorkoutCompleted(userId: string, workout: Workout) {
  posthog.capture({
    distinctId: userId,
    event: 'workout_completed',
    properties: {
      energy: workout.totalEnergy,
      exercises: workout.exercises.length,
      date: workout.date
    }
  })
}
```

---

## 📊 Comparación: Antes vs Después

| Aspecto | Estado Actual | Estado Propuesto |
|---------|---------------|------------------|
| **Persistencia** | ❌ LocalState (se pierde) | ✅ PostgreSQL + Prisma |
| **Autenticación** | ❌ Demo (acepta todo) | ✅ NextAuth + OAuth + JWT |
| **Backend** | ❌ No existe | ✅ API Routes + tRPC |
| **Blockchain** | ❌ Hardcoded | ✅ Smart Contracts + RainbowKit |
| **Wallet** | ❌ Texto falso | ✅ MetaMask, WalletConnect |
| **Energy Tokens** | ❌ Solo número | ✅ ERC20 Token on-chain |
| **NFTs** | ❌ Solo UI | ✅ ERC721 minted NFTs |
| **Seguridad** | ❌ Ninguna | ✅ Rate limiting, validación, headers |
| **Base de Datos** | ❌ No hay | ✅ PostgreSQL con relaciones |
| **API** | ❌ No hay | ✅ RESTful + typesafe |
| **Testing** | ❌ No hay | ✅ Jest + Playwright |

---

## 🚀 Roadmap de Implementación

### Sprint 1 (2 semanas): Fundamentos
- [ ] Setup PostgreSQL + Prisma
- [ ] Crear schema de base de datos
- [ ] Implementar autenticación con NextAuth
- [ ] Migrar datos de estado local a database
- [ ] CRUD APIs para workouts

### Sprint 2 (2 semanas): Web3 Básico
- [ ] Integrar RainbowKit
- [ ] Desarrollar EnergyToken smart contract
- [ ] Deploy a testnet (Mumbai)
- [ ] Conectar wallet en UI
- [ ] Claim energy tokens básico

### Sprint 3 (2 semanas): NFTs y Logros
- [ ] Desarrollar AchievementNFT contract
- [ ] Sistema de detección de logros
- [ ] Minting de NFTs
- [ ] Galería de NFTs en perfil
- [ ] Metadata IPFS

### Sprint 4 (1 semana): Seguridad
- [ ] Implementar rate limiting
- [ ] Validación Zod en todos los endpoints
- [ ] Security headers
- [ ] Audit de contratos
- [ ] Testing de seguridad

### Sprint 5 (1 semana): Optimización
- [ ] Implementar caché
- [ ] Optimizar queries
- [ ] Lazy loading de componentes
- [ ] Performance testing
- [ ] Monitoring

---

## 💰 Estimación de Costos Mensuales

| Servicio | Costo Mensual | Notas |
|----------|---------------|-------|
| **Vercel Pro** | $20 | Hosting + Edge functions |
| **Supabase Pro** | $25 | PostgreSQL + Auth + Storage |
| **Alchemy API** | $0-49 | RPC para blockchain (free tier OK) |
| **Upstash Redis** | $10 | Rate limiting + cache |
| **PostHog** | $0-20 | Analytics (free tier generous) |
| **IPFS (Pinata)** | $0-20 | NFT metadata storage |
| **SendGrid** | $0-15 | Email notifications |
| **Total Estimado** | **$85-159/mes** | Escala según uso |

---

## 🔐 Mejores Prácticas Adicionales

### Variables de Entorno

```env
# .env.example
# Database
DATABASE_URL="postgresql://user:pass@host:5432/tinergy"

# Auth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""

# Blockchain
NEXT_PUBLIC_CHAIN_ID="137" # Polygon mainnet
NEXT_PUBLIC_ENERGY_TOKEN_ADDRESS="0x..."
NEXT_PUBLIC_ACHIEVEMENT_NFT_ADDRESS="0x..."
BLOCKCHAIN_SIGNER_PRIVATE_KEY="0x..."
ALCHEMY_API_KEY=""

# Web3
NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID=""

# Redis
UPSTASH_REDIS_REST_URL=""
UPSTASH_REDIS_REST_TOKEN=""

# Analytics
POSTHOG_API_KEY=""

# IPFS
PINATA_API_KEY=""
PINATA_SECRET=""
```

### Testing

```typescript
// __tests__/api/workouts.test.ts
import { createMocks } from 'node-mocks-http'
import { POST } from '@/app/api/workouts/route'

describe('/api/workouts', () => {
  it('should create workout with valid data', async () => {
    const { req } = createMocks({
      method: 'POST',
      body: {
        date: '2025-10-10',
        exercises: [{
          name: 'Push ups',
          sets: 3,
          reps: 10,
          weight: 0,
          energy: 30
        }],
        totalEnergy: 30
      }
    })
    
    const response = await POST(req)
    const data = await response.json()
    
    expect(response.status).toBe(201)
    expect(data.totalEnergy).toBe(30)
  })
})
```

---

## 📝 Conclusiones y Próximos Pasos

### Prioridades Inmediatas (Críticas):
1. **Base de Datos**: Sin esto, no hay aplicación real
2. **Autenticación**: Necesario para usuarios únicos
3. **Backend API**: Para lógica de negocio y seguridad

### Prioridades Medias (Importantes):
4. **Wallet Integration**: Core del valor web3
5. **Smart Contracts**: Para tokens reales
6. **Seguridad**: Antes de producción

### Prioridades Futuras (Nice to have):
7. **NFTs avanzados**: Metadata, trading
8. **Social features**: Leaderboards, sharing
9. **Mobile app**: React Native

### Recomendación Final:

**Comenzar con Fase 1** (Backend + DB + Auth) es fundamental. Sin persistencia de datos, todo lo demás es solo demo. Una vez tengamos usuarios reales guardando datos, podemos iterar en web3.

**Alternativa "Fast Track"**: 
- Usar Supabase (DB + Auth + Storage integrado)
- Next.js API Routes (sin tRPC inicialmente)
- Implementación básica de wallet
- Deploy rápido y luego iterar

¿Quieres que profundicemos en alguna de estas áreas o comenzamos a implementar alguna fase específica?



