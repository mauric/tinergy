"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Trash2, Zap, Save } from "lucide-react"
import type { Exercise, Workout } from "@/types"

interface WorkoutTrackerProps {
  onSaveWorkout: (workout: Workout) => void
}

export function WorkoutTracker({ onSaveWorkout }: WorkoutTrackerProps) {
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [currentExercise, setCurrentExercise] = useState({
    name: "",
    sets: 1,
    reps: 1,
    weight: 0,
  })

  const exerciseTypes = [
    "Press Banca",
    "Sentadillas",
    "Peso Muerto",
    "Dominadas",
    "Press Militar",
    "Remo con Barra",
    "Curl de Bíceps",
    "Extensiones de Tríceps",
    "Running",
    "Ciclismo",
    "Natación",
    "Yoga",
    "Otro",
  ]

  // Calculate energy for an exercise: sets * reps * (weight + 1)
  const calculateEnergy = (sets: number, reps: number, weight: number) => {
    return sets * reps * (weight + 1)
  }

  const addExercise = () => {
    if (!currentExercise.name) return

    const energy = calculateEnergy(currentExercise.sets, currentExercise.reps, currentExercise.weight)

    const newExercise: Exercise = {
      id: Date.now().toString(),
      name: currentExercise.name,
      sets: currentExercise.sets,
      reps: currentExercise.reps,
      weight: currentExercise.weight,
      energy,
    }

    setExercises([...exercises, newExercise])
    setCurrentExercise({
      name: "",
      sets: 1,
      reps: 1,
      weight: 0,
    })
  }

  const removeExercise = (id: string) => {
    setExercises(exercises.filter((ex) => ex.id !== id))
  }

  const totalEnergy = exercises.reduce((sum, ex) => sum + ex.energy, 0)

  const saveWorkout = () => {
    if (exercises.length === 0) return

    const workout: Workout = {
      id: Date.now().toString(),
      date: new Date().toISOString().split("T")[0],
      exercises,
      totalEnergy,
    }

    onSaveWorkout(workout)
    setExercises([])
  }

  const previewEnergy = calculateEnergy(currentExercise.sets, currentExercise.reps, currentExercise.weight)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold mb-2">Workout Tracker</h1>
        <p className="text-muted-foreground text-lg">Registra tu entrenamiento y genera Energy Tokens</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Add Exercise Form */}
        <Card className="border-primary/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-primary" />
              Agregar Ejercicio
            </CardTitle>
            <CardDescription>Completa los detalles de tu ejercicio</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="exercise-name">Ejercicio</Label>
              <Select
                value={currentExercise.name}
                onValueChange={(value) => setCurrentExercise({ ...currentExercise, name: value })}
              >
                <SelectTrigger id="exercise-name" className="bg-background">
                  <SelectValue placeholder="Selecciona un ejercicio" />
                </SelectTrigger>
                <SelectContent>
                  {exerciseTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="sets">Series</Label>
                <Input
                  id="sets"
                  type="number"
                  min="1"
                  value={currentExercise.sets}
                  onChange={(e) =>
                    setCurrentExercise({ ...currentExercise, sets: Number.parseInt(e.target.value) || 1 })
                  }
                  className="bg-background"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reps">Reps</Label>
                <Input
                  id="reps"
                  type="number"
                  min="1"
                  value={currentExercise.reps}
                  onChange={(e) =>
                    setCurrentExercise({ ...currentExercise, reps: Number.parseInt(e.target.value) || 1 })
                  }
                  className="bg-background"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="weight">Peso (kg)</Label>
                <Input
                  id="weight"
                  type="number"
                  min="0"
                  value={currentExercise.weight}
                  onChange={(e) =>
                    setCurrentExercise({ ...currentExercise, weight: Number.parseInt(e.target.value) || 0 })
                  }
                  className="bg-background"
                />
              </div>
            </div>

            {/* Energy Preview */}
            <div className="p-4 rounded-lg bg-primary/10 border border-primary/30">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Energy que ganarás:</span>
                <div className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-primary" />
                  <span className="text-2xl font-bold text-primary">{previewEnergy}</span>
                </div>
              </div>
            </div>

            <Button
              onClick={addExercise}
              disabled={!currentExercise.name}
              className="w-full bg-primary hover:bg-primary/90"
            >
              <Plus className="w-4 h-4 mr-2" />
              Agregar Ejercicio
            </Button>
          </CardContent>
        </Card>

        {/* Current Workout Summary */}
        <Card className="border-secondary/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-secondary" />
              Sesión Actual
            </CardTitle>
            <CardDescription>Ejercicios de tu entrenamiento de hoy</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {exercises.length > 0 ? (
              <>
                <div className="space-y-2 max-h-[400px] overflow-y-auto">
                  {exercises.map((exercise) => (
                    <div
                      key={exercise.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-card/50 border border-border/50"
                    >
                      <div className="flex-1">
                        <p className="font-medium">{exercise.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {exercise.sets} x {exercise.reps} {exercise.weight > 0 && `@ ${exercise.weight}kg`}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1 text-primary font-bold">
                          <Zap className="w-4 h-4" />
                          {exercise.energy}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeExercise(exercise.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Total Energy */}
                <div className="p-4 rounded-lg gradient-electric">
                  <div className="flex items-center justify-between text-white">
                    <span className="text-lg font-semibold">Energy Total:</span>
                    <div className="flex items-center gap-2">
                      <Zap className="w-6 h-6" />
                      <span className="text-3xl font-bold">{totalEnergy}</span>
                    </div>
                  </div>
                </div>

                <Button onClick={saveWorkout} className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
                  <Save className="w-4 h-4 mr-2" />
                  Guardar Entrenamiento
                </Button>
              </>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <Zap className="w-16 h-16 mx-auto mb-4 opacity-20" />
                <p className="text-lg font-medium">No hay ejercicios agregados</p>
                <p className="text-sm">Comienza agregando ejercicios a tu sesión</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Info Card */}
      <Card className="border-accent/30 bg-accent/5">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center flex-shrink-0">
              <Zap className="w-5 h-5 text-accent" />
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold text-accent">Cómo se calcula el Energy</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                El Energy se calcula multiplicando las series × repeticiones × (peso + 1). Cada movimiento cuenta y se
                convierte en tokens verificables en blockchain bajo el modelo Proof of Energy.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
