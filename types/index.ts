export interface Workout {
  id: string
  date: string
  exercises: Exercise[]
  totalEnergy: number
}

export interface Exercise {
  id: string
  name: string
  sets: number
  reps: number
  weight: number
  energy: number
}

export interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  unlocked: boolean
  progress: number
  maxProgress: number
  energyReward: number
}

export interface UserStats {
  totalWorkouts: number
  totalEnergy: number
  currentStreak: number
  totalWeight: number
  activeDays: number
}
