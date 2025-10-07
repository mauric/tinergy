"use client"

import { useState } from "react"
import { LandingPage } from "@/components/landing-page"
import { LoginModal } from "@/components/login-modal"
import { Header } from "@/components/header"
import { Dashboard } from "@/components/dashboard"
import { WorkoutTracker } from "@/components/workout-tracker"
import { Progress } from "@/components/progress"
import { Achievements } from "@/components/achievements"
import { Profile } from "@/components/profile"
import type { Workout, Achievement } from "@/types"
import { useToast } from "@/hooks/use-toast"
import { Toaster } from "@/components/ui/toaster"

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [activeTab, setActiveTab] = useState("dashboard")
  const [totalEnergyTokens, setTotalEnergyTokens] = useState(1250)
  const { toast } = useToast()

  const [workouts, setWorkouts] = useState<Workout[]>([
    {
      id: "1",
      date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      exercises: [
        { id: "1", name: "Press Banca", sets: 3, reps: 10, weight: 80, energy: 240 },
        { id: "2", name: "Sentadillas", sets: 4, reps: 12, weight: 100, energy: 480 },
      ],
      totalEnergy: 720,
    },
    {
      id: "2",
      date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      exercises: [
        { id: "3", name: "Dominadas", sets: 3, reps: 8, weight: 0, energy: 192 },
        { id: "4", name: "Peso Muerto", sets: 3, reps: 8, weight: 120, energy: 288 },
      ],
      totalEnergy: 480,
    },
    {
      id: "3",
      date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      exercises: [{ id: "5", name: "Running", sets: 1, reps: 30, weight: 0, energy: 300 }],
      totalEnergy: 300,
    },
  ])

  const [achievements, setAchievements] = useState<Achievement[]>([
    {
      id: "1",
      title: "Primera Sesión",
      description: "Completa tu primer entrenamiento",
      icon: "trophy",
      unlocked: true,
      progress: 1,
      maxProgress: 1,
      energyReward: 100,
    },
    {
      id: "2",
      title: "Racha de 7 Días",
      description: "Entrena 7 días consecutivos",
      icon: "flame",
      unlocked: false,
      progress: 3,
      maxProgress: 7,
      energyReward: 500,
    },
    {
      id: "3",
      title: "100 Entrenamientos",
      description: "Alcanza 100 sesiones totales",
      icon: "star",
      unlocked: false,
      progress: 3,
      maxProgress: 100,
      energyReward: 1000,
    },
    {
      id: "4",
      title: "Maestro del Energy",
      description: "Acumula 10,000 Energy Tokens",
      icon: "zap",
      unlocked: false,
      progress: 1250,
      maxProgress: 10000,
      energyReward: 2000,
    },
    {
      id: "5",
      title: "Guerrero Constante",
      description: "Entrena 30 días en un mes",
      icon: "target",
      unlocked: false,
      progress: 3,
      maxProgress: 30,
      energyReward: 1500,
    },
    {
      id: "6",
      title: "Leyenda del Fitness",
      description: "Alcanza 50,000 Energy Tokens",
      icon: "award",
      unlocked: false,
      progress: 1250,
      maxProgress: 50000,
      energyReward: 5000,
    },
  ])

  const handleLogin = () => {
    setIsLoggedIn(true)
    setShowLoginModal(false)
  }

  const handleSaveWorkout = (workout: Workout) => {
    setWorkouts([...workouts, workout])
    setTotalEnergyTokens(totalEnergyTokens + workout.totalEnergy)

    setAchievements((prev) =>
      prev.map((achievement) => {
        if (achievement.id === "3") {
          return { ...achievement, progress: workouts.length + 1 }
        }
        if (achievement.id === "4" || achievement.id === "6") {
          return { ...achievement, progress: totalEnergyTokens + workout.totalEnergy }
        }
        return achievement
      }),
    )

    toast({
      title: "Entrenamiento Guardado!",
      description: `Has ganado ${workout.totalEnergy} Energy Tokens`,
    })

    setActiveTab("dashboard")
  }

  if (!isLoggedIn) {
    return (
      <>
        <LandingPage onLogin={() => setShowLoginModal(true)} />
        {showLoginModal && <LoginModal onLogin={handleLogin} onClose={() => setShowLoginModal(false)} />}
      </>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header activeTab={activeTab} onTabChange={setActiveTab} energyTokens={totalEnergyTokens} />

      <main className="container mx-auto px-4 py-8">
        {activeTab === "dashboard" && (
          <Dashboard totalEnergyTokens={totalEnergyTokens} workouts={workouts} achievements={achievements} />
        )}

        {activeTab === "workout" && <WorkoutTracker onSaveWorkout={handleSaveWorkout} />}

        {activeTab === "progress" && <Progress workouts={workouts} totalEnergyTokens={totalEnergyTokens} />}

        {activeTab === "achievements" && <Achievements achievements={achievements} />}

        {activeTab === "profile" && (
          <Profile totalEnergyTokens={totalEnergyTokens} workouts={workouts} achievements={achievements} />
        )}
      </main>
      <Toaster />
    </div>
  )
}
