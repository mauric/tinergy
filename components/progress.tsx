"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TrendingUp, Activity, Zap, Calendar, BarChart3 } from "lucide-react"
import type { Workout } from "@/types"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts"

interface ProgressProps {
  workouts: Workout[]
  totalEnergyTokens: number
}

export function Progress({ workouts, totalEnergyTokens }: ProgressProps) {
  const [timeRange, setTimeRange] = useState<"week" | "month" | "all">("month")

  // Filter workouts by time range
  const getFilteredWorkouts = () => {
    const now = new Date()
    return workouts.filter((w) => {
      const workoutDate = new Date(w.date)
      if (timeRange === "week") {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        return workoutDate >= weekAgo
      }
      if (timeRange === "month") {
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
        return workoutDate >= monthAgo
      }
      return true
    })
  }

  const filteredWorkouts = getFilteredWorkouts()

  // Generate timeline data
  const generateTimelineData = () => {
    const days = timeRange === "week" ? 7 : timeRange === "month" ? 30 : 90
    return Array.from({ length: days }, (_, i) => {
      const date = new Date()
      date.setDate(date.getDate() - (days - 1 - i))
      const dateStr = date.toISOString().split("T")[0]

      const dayWorkouts = workouts.filter((w) => w.date === dateStr)
      const energy = dayWorkouts.reduce((sum, w) => sum + w.totalEnergy, 0)
      const workoutCount = dayWorkouts.length

      return {
        date: date.toLocaleDateString("es-ES", { day: "2-digit", month: "short" }),
        energy,
        workouts: workoutCount,
      }
    })
  }

  const timelineData = generateTimelineData()

  // Calculate exercise stats
  const exerciseStats = filteredWorkouts.reduce(
    (acc, workout) => {
      workout.exercises.forEach((ex) => {
        if (!acc[ex.name]) {
          acc[ex.name] = { count: 0, totalEnergy: 0, totalWeight: 0 }
        }
        acc[ex.name].count += ex.sets
        acc[ex.name].totalEnergy += ex.energy
        acc[ex.name].totalWeight += ex.weight * ex.sets * ex.reps
      })
      return acc
    },
    {} as Record<string, { count: number; totalEnergy: number; totalWeight: number }>,
  )

  const topExercises = Object.entries(exerciseStats)
    .sort((a, b) => b[1].totalEnergy - a[1].totalEnergy)
    .slice(0, 5)
    .map(([name, stats]) => ({
      name,
      energy: stats.totalEnergy,
      sets: stats.count,
    }))

  // Calculate stats
  const totalWorkouts = filteredWorkouts.length
  const totalEnergy = filteredWorkouts.reduce((sum, w) => sum + w.totalEnergy, 0)
  const avgEnergyPerWorkout = totalWorkouts > 0 ? Math.round(totalEnergy / totalWorkouts) : 0
  const totalExercises = filteredWorkouts.reduce((sum, w) => sum + w.exercises.length, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold mb-2">Progreso</h1>
          <p className="text-muted-foreground text-lg">Visualiza tu evolución y tendencias</p>
        </div>

        <Tabs value={timeRange} onValueChange={(v) => setTimeRange(v as "week" | "month" | "all")} className="w-auto">
          <TabsList className="bg-card">
            <TabsTrigger value="week">7 Días</TabsTrigger>
            <TabsTrigger value="month">30 Días</TabsTrigger>
            <TabsTrigger value="all">Todo</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-primary/30">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Entrenamientos</CardTitle>
            <Activity className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{totalWorkouts}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {timeRange === "week" ? "Esta semana" : timeRange === "month" ? "Este mes" : "Total"}
            </p>
          </CardContent>
        </Card>

        <Card className="border-secondary/30">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Energy Generado</CardTitle>
            <Zap className="h-4 w-4 text-secondary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-secondary">{totalEnergy.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">Tokens en período</p>
          </CardContent>
        </Card>

        <Card className="border-accent/30">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Promedio</CardTitle>
            <TrendingUp className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-accent">{avgEnergyPerWorkout}</div>
            <p className="text-xs text-muted-foreground mt-1">Energy por sesión</p>
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ejercicios</CardTitle>
            <BarChart3 className="h-4 w-4 text-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalExercises}</div>
            <p className="text-xs text-muted-foreground mt-1">Total realizados</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Energy Timeline */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Evolución de Energy
            </CardTitle>
            <CardDescription>Energy generado a lo largo del tiempo</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={timelineData}>
                <defs>
                  <linearGradient id="colorEnergyLine" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="oklch(0.58 0.19 252)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="oklch(0.58 0.19 252)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.25 0 0)" />
                <XAxis dataKey="date" stroke="oklch(0.65 0 0)" fontSize={12} />
                <YAxis stroke="oklch(0.65 0 0)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "oklch(0.18 0 0)",
                    border: "1px solid oklch(0.25 0 0)",
                    borderRadius: "8px",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="energy"
                  stroke="oklch(0.58 0.19 252)"
                  strokeWidth={3}
                  dot={{ fill: "oklch(0.58 0.19 252)", r: 4 }}
                  activeDot={{ r: 6 }}
                  fill="url(#colorEnergyLine)"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Workout Frequency */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-secondary" />
              Frecuencia de Entrenamientos
            </CardTitle>
            <CardDescription>Número de sesiones por día</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.25 0 0)" />
                <XAxis dataKey="date" stroke="oklch(0.65 0 0)" fontSize={12} />
                <YAxis stroke="oklch(0.65 0 0)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "oklch(0.18 0 0)",
                    border: "1px solid oklch(0.25 0 0)",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="workouts" fill="oklch(0.58 0.22 295)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top Exercises */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-accent" />
            Ejercicios Más Efectivos
          </CardTitle>
          <CardDescription>Top 5 ejercicios por Energy generado</CardDescription>
        </CardHeader>
        <CardContent>
          {topExercises.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topExercises} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.25 0 0)" />
                <XAxis type="number" stroke="oklch(0.65 0 0)" fontSize={12} />
                <YAxis dataKey="name" type="category" stroke="oklch(0.65 0 0)" fontSize={12} width={120} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "oklch(0.18 0 0)",
                    border: "1px solid oklch(0.25 0 0)",
                    borderRadius: "8px",
                  }}
                />
                <Legend />
                <Bar dataKey="energy" fill="oklch(0.85 0.18 166)" radius={[0, 8, 8, 0]} name="Energy" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <BarChart3 className="w-16 h-16 mx-auto mb-4 opacity-20" />
              <p>No hay datos suficientes para mostrar</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Consistency Metrics */}
      <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-transparent">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" />
            Métricas de Consistencia
          </CardTitle>
          <CardDescription>Tu compromiso con el entrenamiento</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Días Activos</p>
              <p className="text-3xl font-bold text-primary">{new Set(filteredWorkouts.map((w) => w.date)).size}</p>
              <p className="text-xs text-muted-foreground">
                {timeRange === "week" ? "de 7 días" : timeRange === "month" ? "de 30 días" : "total"}
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Mejor Racha</p>
              <p className="text-3xl font-bold text-secondary">3</p>
              <p className="text-xs text-muted-foreground">días consecutivos</p>
            </div>

            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Tasa de Actividad</p>
              <p className="text-3xl font-bold text-accent">
                {timeRange === "week"
                  ? Math.round((new Set(filteredWorkouts.map((w) => w.date)).size / 7) * 100)
                  : timeRange === "month"
                    ? Math.round((new Set(filteredWorkouts.map((w) => w.date)).size / 30) * 100)
                    : 100}
                %
              </p>
              <p className="text-xs text-muted-foreground">del período</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
