"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Trophy, Flame, Star, Zap, Target, Award, Lock } from "lucide-react"
import type { Achievement } from "@/types"
import { Progress } from "@/components/ui/progress"

interface AchievementsProps {
  achievements: Achievement[]
}

const iconMap = {
  trophy: Trophy,
  flame: Flame,
  star: Star,
  zap: Zap,
  target: Target,
  award: Award,
}

export function Achievements({ achievements }: AchievementsProps) {
  const unlockedCount = achievements.filter((a) => a.unlocked).length
  const totalEnergyEarned = achievements.filter((a) => a.unlocked).reduce((sum, a) => sum + a.energyReward, 0)

  const unlockedAchievements = achievements.filter((a) => a.unlocked)
  const lockedAchievements = achievements.filter((a) => !a.unlocked)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold mb-2">Logros NFT</h1>
        <p className="text-muted-foreground text-lg">Colecciona NFTs únicos al alcanzar hitos</p>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-primary/30 bg-gradient-to-br from-primary/10 to-transparent">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Logros Desbloqueados</CardTitle>
            <Trophy className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              {unlockedCount}/{achievements.length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {Math.round((unlockedCount / achievements.length) * 100)}% completado
            </p>
          </CardContent>
        </Card>

        <Card className="border-accent/30 bg-gradient-to-br from-accent/10 to-transparent">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Energy de Logros</CardTitle>
            <Zap className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-accent">{totalEnergyEarned.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">Tokens ganados por logros</p>
          </CardContent>
        </Card>

        <Card className="border-secondary/30 bg-gradient-to-br from-secondary/10 to-transparent">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Próximo Logro</CardTitle>
            <Target className="h-4 w-4 text-secondary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-secondary">
              {lockedAchievements.length > 0
                ? `${Math.round((lockedAchievements[0].progress / lockedAchievements[0].maxProgress) * 100)}%`
                : "100%"}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {lockedAchievements.length > 0 ? lockedAchievements[0].title : "Todos desbloqueados"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Unlocked Achievements */}
      {unlockedAchievements.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Trophy className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-bold">Desbloqueados</h2>
            <Badge variant="secondary" className="ml-2">
              {unlockedAchievements.length}
            </Badge>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {unlockedAchievements.map((achievement) => {
              const Icon = iconMap[achievement.icon as keyof typeof iconMap] || Trophy

              return (
                <Card
                  key={achievement.id}
                  className="relative overflow-hidden border-primary/50 bg-gradient-to-br from-primary/20 via-secondary/10 to-accent/10 hover:scale-105 transition-transform"
                >
                  {/* NFT-style gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-secondary/10 pointer-events-none" />

                  <CardContent className="p-6 space-y-4 relative">
                    {/* Icon with glow effect */}
                    <div className="w-20 h-20 mx-auto rounded-full gradient-electric flex items-center justify-center shadow-lg shadow-primary/50">
                      <Icon className="w-10 h-10 text-white" />
                    </div>

                    <div className="text-center space-y-2">
                      <Badge className="bg-accent text-accent-foreground">Desbloqueado</Badge>
                      <h3 className="text-xl font-bold">{achievement.title}</h3>
                      <p className="text-sm text-muted-foreground">{achievement.description}</p>
                    </div>

                    {/* Energy Reward */}
                    <div className="flex items-center justify-center gap-2 p-3 rounded-lg bg-background/50 border border-primary/30">
                      <Zap className="w-5 h-5 text-primary" />
                      <span className="font-bold text-primary">+{achievement.energyReward}</span>
                      <span className="text-sm text-muted-foreground">Energy</span>
                    </div>

                    {/* NFT Badge */}
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground font-mono">NFT #{achievement.id.padStart(4, "0")}</p>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      )}

      {/* Locked Achievements */}
      {lockedAchievements.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Lock className="w-6 h-6 text-muted-foreground" />
            <h2 className="text-2xl font-bold">Por Desbloquear</h2>
            <Badge variant="outline" className="ml-2">
              {lockedAchievements.length}
            </Badge>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {lockedAchievements.map((achievement) => {
              const Icon = iconMap[achievement.icon as keyof typeof iconMap] || Trophy
              const progressPercent = (achievement.progress / achievement.maxProgress) * 100

              return (
                <Card
                  key={achievement.id}
                  className="relative overflow-hidden border-border/50 bg-card/50 hover:border-primary/30 transition-colors"
                >
                  <CardContent className="p-6 space-y-4">
                    {/* Icon - locked state */}
                    <div className="w-20 h-20 mx-auto rounded-full bg-muted flex items-center justify-center relative">
                      <Icon className="w-10 h-10 text-muted-foreground" />
                      <div className="absolute inset-0 flex items-center justify-center bg-background/80 rounded-full">
                        <Lock className="w-8 h-8 text-muted-foreground" />
                      </div>
                    </div>

                    <div className="text-center space-y-2">
                      <Badge variant="outline" className="border-muted-foreground/30">
                        Bloqueado
                      </Badge>
                      <h3 className="text-xl font-bold">{achievement.title}</h3>
                      <p className="text-sm text-muted-foreground">{achievement.description}</p>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Progreso</span>
                        <span className="font-medium">
                          {achievement.progress} / {achievement.maxProgress}
                        </span>
                      </div>
                      <Progress value={progressPercent} className="h-2" />
                      <p className="text-xs text-center text-muted-foreground">
                        {Math.round(progressPercent)}% completado
                      </p>
                    </div>

                    {/* Energy Reward Preview */}
                    <div className="flex items-center justify-center gap-2 p-3 rounded-lg bg-muted/30 border border-border">
                      <Zap className="w-5 h-5 text-muted-foreground" />
                      <span className="font-bold text-muted-foreground">+{achievement.energyReward}</span>
                      <span className="text-sm text-muted-foreground">Energy</span>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      )}

      {/* Info Card */}
      <Card className="border-secondary/30 bg-gradient-to-br from-secondary/5 to-transparent">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5 text-secondary" />
            Sobre los Logros NFT
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground leading-relaxed">
          <p>
            Cada logro que desbloqueas se convierte en un NFT único certificado en blockchain. Estos NFTs representan
            tus hitos reales y pueden coleccionarse o intercambiarse.
          </p>
          <p>
            Al completar un logro, recibes Energy Tokens adicionales como recompensa. Sigue entrenando para desbloquear
            toda la colección.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
