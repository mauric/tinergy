"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Zap, Activity, Trophy, Coins, Shield, TrendingUp } from "lucide-react"

interface LandingPageProps {
  onLogin: () => void
}

export function LandingPage({ onLogin }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-lg">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-8 h-8 text-primary" />
            <span className="text-2xl font-bold">Tinergy</span>
          </div>
          <Button onClick={onLogin} className="bg-primary hover:bg-primary/90">
            Iniciar Sesión
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/30 bg-primary/10 text-sm text-primary">
              <Zap className="w-4 h-4" />
              <span>Proof of Energy</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold leading-tight text-balance">
              Tokenizando la <span className="gradient-electric text-gradient">Energía Humana</span>
            </h1>

            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto text-pretty leading-relaxed">
              Transforma tu esfuerzo físico en valor digital. Cada movimiento cuenta, cada entrenamiento te pertenece.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
              <Button size="lg" onClick={onLogin} className="bg-primary hover:bg-primary/90 text-lg px-8 py-6">
                Comenzar Ahora
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="text-lg px-8 py-6 border-primary/30 hover:bg-primary/10 bg-transparent"
              >
                Ver Demo
              </Button>
            </div>

            <div className="pt-8 text-sm text-muted-foreground">
              <p className="font-bold text-accent text-lg">Move. Earn. Own.</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 px-4 bg-card/30">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">La Economía del Movimiento</h2>
            <p className="text-xl text-muted-foreground">
              Cuatro pasos para convertir tu actividad en activos digitales
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Activity,
                title: "Registra",
                description: "Trackea tus entrenamientos desde la app o con wearables conectados",
                step: "01",
              },
              {
                icon: Zap,
                title: "Tokeniza",
                description: "Tu esfuerzo se convierte en Energy Tokens certificados en blockchain",
                step: "02",
              },
              {
                icon: Trophy,
                title: "Colecciona",
                description: "Desbloquea NFTs únicos al completar desafíos y alcanzar hitos",
                step: "03",
              },
              {
                icon: Coins,
                title: "Posee",
                description: "Tus datos, tokens y logros te pertenecen completamente",
                step: "04",
              },
            ].map((item, index) => (
              <Card
                key={index}
                className="relative overflow-hidden border-border/50 bg-card hover:border-primary/50 transition-colors"
              >
                <CardContent className="p-6 space-y-4">
                  <div className="absolute top-4 right-4 text-6xl font-bold text-primary/10">{item.step}</div>
                  <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center">
                    <item.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold">{item.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Por qué Tinergy</h2>
            <p className="text-xl text-muted-foreground">Conecta cuerpo, propósito y tecnología</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: TrendingUp,
                title: "Valor Real",
                description:
                  "Convierte tu actividad física en un activo digital tangible con valor real en el ecosistema",
              },
              {
                icon: Trophy,
                title: "Motivación Constante",
                description: "Recompensas tangibles que fomentan la constancia y el compromiso con tu bienestar",
              },
              {
                icon: Shield,
                title: "Transparencia Total",
                description: "Blockchain garantiza trazabilidad y verificación de cada token de energía generado",
              },
              {
                icon: Coins,
                title: "Propiedad Completa",
                description: "Tus datos, tu energía, tus logros. Todo te pertenece y está bajo tu control",
              },
              {
                icon: Activity,
                title: "Bienestar Incentivado",
                description: "Una economía donde cuidar tu salud genera valor y construye patrimonio digital",
              },
              {
                icon: Zap,
                title: "Tecnología Web3",
                description: "Aprovecha el poder de la blockchain para crear una nueva economía del movimiento",
              },
            ].map((benefit, index) => (
              <Card key={index} className="border-border/50 bg-card/50 hover:bg-card transition-colors">
                <CardContent className="p-6 space-y-4">
                  <div className="w-12 h-12 rounded-lg gradient-electric flex items-center justify-center">
                    <benefit.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold">{benefit.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{benefit.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 px-4 bg-card/30">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">El Equipo</h2>
            <p className="text-xl text-muted-foreground">Pasión, conocimiento y propósito unidos</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              {
                name: "Fede",
                role: "Desarrollador de Software",
                description: "Transforma ideas en tecnología, construyendo la base técnica de Tinergy",
              },
              {
                name: "Fabri",
                role: "Project Manager & Finanzas",
                description: "Aporta estrategia y sustentabilidad al proyecto",
              },
              {
                name: "Mauric",
                role: "Ingeniero en Mecatrónica",
                description: "Creador de la visión de tokenizar la energía humana para mejorar vidas",
              },
            ].map((member, index) => (
              <Card key={index} className="border-border/50 bg-card text-center">
                <CardContent className="p-8 space-y-4">
                  <div className="w-24 h-24 rounded-full gradient-energy mx-auto flex items-center justify-center text-4xl font-bold">
                    {member.name[0]}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold mb-1">{member.name}</h3>
                    <p className="text-primary font-semibold mb-3">{member.role}</p>
                    <p className="text-muted-foreground leading-relaxed">{member.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <Card className="border-primary/30 bg-gradient-to-br from-primary/10 to-secondary/10">
            <CardContent className="p-12 text-center space-y-6">
              <h2 className="text-4xl md:text-5xl font-bold">Comienza a Generar Valor</h2>
              <p className="text-xl text-muted-foreground">
                Únete a la revolución de la energía humana. Cada movimiento cuenta.
              </p>
              <Button size="lg" onClick={onLogin} className="bg-primary hover:bg-primary/90 text-lg px-8 py-6">
                Iniciar Sesión
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/40 py-12 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <Zap className="w-6 h-6 text-primary" />
              <span className="text-xl font-bold">Tinergy</span>
            </div>
            <p className="text-muted-foreground text-center">Energy is the new currency</p>
            <p className="text-sm text-muted-foreground">© 2025 Tinergy. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
