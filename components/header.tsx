"use client"

import { Button } from "@/components/ui/button"
import { Zap, Menu, X } from "lucide-react"
import { useState } from "react"

interface HeaderProps {
  activeTab: string
  onTabChange: (tab: string) => void
  energyTokens: number
}

export function Header({ activeTab, onTabChange, energyTokens }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const tabs = [
    { id: "dashboard", label: "Dashboard" },
    { id: "workout", label: "Entrenar" },
    { id: "progress", label: "Progreso" },
    { id: "achievements", label: "Logros" },
    { id: "profile", label: "Perfil" },
  ]

  return (
    <header className="sticky top-0 z-40 border-b border-border/40 bg-background/95 backdrop-blur-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <Zap className="w-7 h-7 text-primary" />
            <span className="text-xl font-bold">Tinergy</span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {tabs.map((tab) => (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? "default" : "ghost"}
                onClick={() => onTabChange(tab.id)}
                className={activeTab === tab.id ? "bg-primary hover:bg-primary/90" : ""}
              >
                {tab.label}
              </Button>
            ))}
          </nav>

          {/* Energy Tokens Display */}
          <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full bg-primary/20 border border-primary/30">
            <Zap className="w-5 h-5 text-primary" />
            <span className="font-bold text-primary">{energyTokens.toLocaleString()}</span>
            <span className="text-sm text-muted-foreground">Energy</span>
          </div>

          {/* Mobile Menu Button */}
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </Button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <nav className="md:hidden py-4 space-y-2 border-t border-border/40">
            {tabs.map((tab) => (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? "default" : "ghost"}
                onClick={() => {
                  onTabChange(tab.id)
                  setMobileMenuOpen(false)
                }}
                className={`w-full justify-start ${activeTab === tab.id ? "bg-primary hover:bg-primary/90" : ""}`}
              >
                {tab.label}
              </Button>
            ))}
            <div className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-primary/20 border border-primary/30 mt-4">
              <Zap className="w-5 h-5 text-primary" />
              <span className="font-bold text-primary">{energyTokens.toLocaleString()}</span>
              <span className="text-sm text-muted-foreground">Energy Tokens</span>
            </div>
          </nav>
        )}
      </div>
    </header>
  )
}
