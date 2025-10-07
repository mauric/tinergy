"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { User, Zap, Activity, Trophy, Calendar, TrendingUp, Award, Settings } from "lucide-react"
import type { Workout, Achievement } from "@/types"

interface ProfileProps {
  totalEnergyTokens: number
  workouts: Workout[]
  achievements: Achievement[]
}

export function Profile({ totalEnergyTokens, workouts, achievements }: ProfileProps) {
  // Calculate comprehensive stats
  const totalWorkouts = workouts.length
  const unlockedAchievements = achievements.filter((a) => a.unlocked).length

  const totalExercises = workouts.reduce((sum, w) => sum + w.exercises.length, 0)

  const totalWeight = workouts.reduce(
    (sum, w) => sum + w.exercises.reduce((exSum, ex) => exSum + ex.weight * ex.sets * ex.reps, 0),
    0,
  )

  const uniqueDays = new Set(workouts.map((w) => w.date)).size

  const firstWorkoutDate = workouts.length > 0 ? new Date(workouts[0].date) : new Date()
  const daysSinceStart = Math.floor((Date.now() - firstWorkoutDate.getTime()) / (1000 * 60 * 60 * 24))

  const avgEnergyPerWorkout = totalWorkouts > 0 ? Math.round(totalEnergyTokens / totalWorkouts) : 0

  // Recent activity (last 10 workouts)
  const recentWorkouts = [...workouts].reverse().slice(0, 10)

  // Most performed exercises
  const exerciseCount = workouts.reduce(
    (acc, workout) => {
      workout.exercises.forEach((ex) => {
        acc[ex.name] = (acc[ex.name] || 0) + 1
      })
      return acc
    },
    {} as Record<string, number>,
  )

  const topExercises = Object.entries(exerciseCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold mb-2">Perfil</h1>
        <p className="text-muted-foreground text-lg">Tu identidad en la Economía del Movimiento</p>
      </div>

      {/* Profile Card */}
      <Card className="border-primary/30 bg-gradient-to-br from-primary/10 via-secondary/5 to-accent/5">
        <CardContent className="p-8">
          <div className="flex flex-col md:flex-row items-center gap-6">
            {/* Avatar */}
            <div className="w-32 h-32 rounded-full gradient-electric flex items-center justify-center text-6xl font-bold shadow-lg shadow-primary/50">
              <User className="w-16 h-16 text-white" />
            </div>

            {/* User Info */}
            <div className="flex-1 text-center md:text-left space-y-3">
              <div>
                <h2 className="text-3xl font-bold">Usuario Tinergy</h2>
                <p className="text-muted-foreground">Miembro desde {firstWorkoutDate.toLocaleDateString("es-ES")}</p>
              </div>

              <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                <Badge className="bg-primary text-primary-foreground">
                  <Zap className="w-3 h-3 mr-1" />
                  {totalEnergyTokens.toLocaleString()} Energy
                </Badge>
                <Badge className="bg-secondary text-secondary-foreground">
                  <Activity className="w-3 h-3 mr-1" />
                  {totalWorkouts} Entrenamientos
                </Badge>
                <Badge className="bg-accent text-accent-foreground">
                  <Trophy className="w-3 h-3 mr-1" />
                  {unlockedAchievements} Logros
                </Badge>
              </div>

              <Button variant="outline" className="mt-4 bg-transparent">
                <Settings className="w-4 h-4 mr-2" />
                Configuración
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Energy</CardTitle>
            <Zap className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{totalEnergyTokens.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Tokens acumulados</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Entrenamientos</CardTitle>
            <Activity className="h-4 w-4 text-secondary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-secondary">{totalWorkouts}</div>
            <p className="text-xs text-muted-foreground">Sesiones completadas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Días Activos</CardTitle>
            <Calendar className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-accent">{uniqueDays}</div>
            <p className="text-xs text-muted-foreground">Días entrenados</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Promedio</CardTitle>
            <TrendingUp className="h-4 w-4 text-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgEnergyPerWorkout}</div>
            <p className="text-xs text-muted-foreground">Energy por sesión</p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Stats */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Lifetime Stats */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="w-5 h-5 text-primary" />
              Estadísticas Totales
            </CardTitle>
            <CardDescription>Tu trayectoria completa en Tinergy</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Total de Ejercicios</span>
              <span className="font-bold text-lg">{totalExercises}</span>
            </div>
            <Separator />

            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Peso Total Levantado</span>
              <span className="font-bold text-lg">{totalWeight.toLocaleString()} kg</span>
            </div>
            <Separator />

            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Días desde el inicio</span>
              <span className="font-bold text-lg">{daysSinceStart}</span>
            </div>
            <Separator />

            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Logros Desbloqueados</span>
              <span className="font-bold text-lg">
                {unlockedAchievements}/{achievements.length}
              </span>
            </div>
            <Separator />

            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Tasa de Actividad</span>
              <span className="font-bold text-lg">
                {daysSinceStart > 0 ? Math.round((uniqueDays / daysSinceStart) * 100) : 0}%
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Top Exercises */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-secondary" />
              Ejercicios Favoritos
            </CardTitle>
            <CardDescription>Tus ejercicios más realizados</CardDescription>
          </CardHeader>
          <CardContent>
            {topExercises.length > 0 ? (
              <div className="space-y-4">
                {topExercises.map(([name, count], index) => (
                  <div key={name} className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center font-bold text-white text-sm">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{name}</p>
                      <p className="text-sm text-muted-foreground">{count} veces realizado</p>
                    </div>
                    <div className="text-right">
                      <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-primary to-secondary"
                          style={{ width: `${(count / topExercises[0][1]) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Activity className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No hay ejercicios registrados aún</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-accent" />
            Actividad Reciente
          </CardTitle>
          <CardDescription>Tus últimos 10 entrenamientos</CardDescription>
        </CardHeader>
        <CardContent>
          {recentWorkouts.length > 0 ? (
            <div className="space-y-3">
              {recentWorkouts.map((workout) => (
                <div
                  key={workout.id}
                  className="flex items-center justify-between p-4 rounded-lg bg-card/50 border border-border/50 hover:border-primary/30 transition-colors"
                >
                  <div className="flex-1">
                    <p className="font-medium">
                      {new Date(workout.date).toLocaleDateString("es-ES", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {workout.exercises.length} ejercicio{workout.exercises.length !== 1 ? "s" : ""} •{" "}
                      {workout.exercises.map((e) => e.name).join(", ")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-primary font-bold">
                    <Zap className="w-5 h-5" />
                    {workout.totalEnergy}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Calendar className="w-16 h-16 mx-auto mb-4 opacity-20" />
              <p className="text-lg font-medium">No hay actividad reciente</p>
              <p className="text-sm">Comienza a entrenar para ver tu historial aquí</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Blockchain Info */}
      <Card className="border-accent/30 bg-gradient-to-br from-accent/5 to-transparent">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-accent" />
            Proof of Energy
          </CardTitle>
          <CardDescription>Tu energía certificada en blockchain</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground leading-relaxed">
          <p>
            Todos tus Energy Tokens están respaldados por tu esfuerzo físico real y certificados en blockchain bajo el
            modelo Proof of Energy.
          </p>
          <p>
            Cada entrenamiento genera tokens verificables que te pertenecen completamente. Tu energía, tus datos, tu
            patrimonio digital.
          </p>
          <div className="pt-2">
            <Badge variant="outline" className="font-mono text-xs">
              Wallet: 0x7a8f...9c2e
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
