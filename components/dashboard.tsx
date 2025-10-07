"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Activity, Zap, Trophy, TrendingUp, Calendar, Target } from "lucide-react"
import type { Workout, Achievement } from "@/types"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface DashboardProps {
  totalEnergyTokens: number
  workouts: Workout[]
  achievements: Achievement[]
}

export function Dashboard({ totalEnergyTokens, workouts, achievements }: DashboardProps) {
  // Calculate stats
  const totalWorkouts = workouts.length
  const thisWeekEnergy = workouts
    .filter((w) => {
      const workoutDate = new Date(w.date)
      const weekAgo = new Date()
      weekAgo.setDate(weekAgo.getDate() - 7)
      return workoutDate >= weekAgo
    })
    .reduce((sum, w) => sum + w.totalEnergy, 0)

  const thisMonthWorkouts = workouts.filter((w) => {
    const workoutDate = new Date(w.date)
    const monthAgo = new Date()
    monthAgo.setDate(monthAgo.getDate() - 30)
    return workoutDate >= monthAgo
  }).length

  const unlockedAchievements = achievements.filter((a) => a.unlocked).length

  // Generate chart data for last 7 days
  const chartData = Array.from({ length: 7 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - i))
    const dateStr = date.toISOString().split("T")[0]

    const dayWorkouts = workouts.filter((w) => w.date === dateStr)
    const energy = dayWorkouts.reduce((sum, w) => sum + w.totalEnergy, 0)

    return {
      date: date.toLocaleDateString("es-ES", { weekday: "short" }),
      energy,
    }
  })

  // Recent workouts (last 3)
  const recentWorkouts = [...workouts].reverse().slice(0, 3)

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
        <p className="text-muted-foreground text-lg">Resumen de tu actividad y progreso</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-primary/30 bg-gradient-to-br from-primary/10 to-transparent">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Energy Total</CardTitle>
            <Zap className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{totalEnergyTokens.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">Tokens acumulados</p>
          </CardContent>
        </Card>

        <Card className="border-secondary/30 bg-gradient-to-br from-secondary/10 to-transparent">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Esta Semana</CardTitle>
            <Activity className="h-4 w-4 text-secondary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-secondary">{thisWeekEnergy}</div>
            <p className="text-xs text-muted-foreground mt-1">Energy generado</p>
          </CardContent>
        </Card>

        <Card className="border-accent/30 bg-gradient-to-br from-accent/10 to-transparent">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Este Mes</CardTitle>
            <Calendar className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-accent">{thisMonthWorkouts}</div>
            <p className="text-xs text-muted-foreground mt-1">Entrenamientos</p>
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Logros</CardTitle>
            <Trophy className="h-4 w-4 text-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {unlockedAchievements}/{achievements.length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Desbloqueados</p>
          </CardContent>
        </Card>
      </div>

      {/* Chart Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Energy Semanal
          </CardTitle>
          <CardDescription>Energía generada en los últimos 7 días</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorEnergy" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="oklch(0.58 0.19 252)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="oklch(0.58 0.19 252)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.25 0 0)" />
              <XAxis dataKey="date" stroke="oklch(0.65 0 0)" />
              <YAxis stroke="oklch(0.65 0 0)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "oklch(0.18 0 0)",
                  border: "1px solid oklch(0.25 0 0)",
                  borderRadius: "8px",
                }}
              />
              <Area
                type="monotone"
                dataKey="energy"
                stroke="oklch(0.58 0.19 252)"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorEnergy)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Recent Activity & Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Recent Workouts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-secondary" />
              Entrenamientos Recientes
            </CardTitle>
            <CardDescription>Tus últimas sesiones</CardDescription>
          </CardHeader>
          <CardContent>
            {recentWorkouts.length > 0 ? (
              <div className="space-y-4">
                {recentWorkouts.map((workout) => (
                  <div
                    key={workout.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-card/50 border border-border/50"
                  >
                    <div>
                      <p className="font-medium">{new Date(workout.date).toLocaleDateString("es-ES")}</p>
                      <p className="text-sm text-muted-foreground">{workout.exercises.length} ejercicios</p>
                    </div>
                    <div className="flex items-center gap-1 text-primary font-bold">
                      <Zap className="w-4 h-4" />
                      {workout.totalEnergy}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Activity className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No hay entrenamientos registrados</p>
                <p className="text-sm">Comienza a entrenar para ver tu actividad aquí</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Progress Towards Goals */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-accent" />
              Progreso de Logros
            </CardTitle>
            <CardDescription>Próximos objetivos</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {achievements.slice(0, 3).map((achievement) => (
                <div key={achievement.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-sm">{achievement.title}</p>
                    <span className="text-xs text-muted-foreground">
                      {achievement.progress}/{achievement.maxProgress}
                    </span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-secondary transition-all"
                      style={{ width: `${(achievement.progress / achievement.maxProgress) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
