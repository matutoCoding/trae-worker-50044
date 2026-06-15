import React, { createContext, useContext, useState, useMemo } from 'react'
import type {
  Waterfall, IceAssessment, RouteArchive, TempWarning,
  ProtectionPoint
} from '@/types'
import {
  mockWaterfalls, mockAssessments, mockRouteArchives, mockWarnings,
  buildProtectionPlan
} from '@/data/mockData'

interface AppContextValue {
  waterfalls: Waterfall[]
  assessments: IceAssessment[]
  archives: RouteArchive[]
  warnings: TempWarning[]
  addWaterfall: (wf: Omit<Waterfall, 'id' | 'createdAt'>) => void
  addAssessment: (asmt: Omit<IceAssessment, 'id' | 'createdAt'>) => void
  addArchive: (archive: Omit<RouteArchive, 'id' | 'createdAt' | 'lastUpdated'>) => void
  getWaterfallById: (id: string) => Waterfall | undefined
  getAssessmentByWaterfallId: (id: string) => IceAssessment | undefined
  getArchiveById: (id: string) => RouteArchive | undefined
  getWarningByWaterfallId: (id: string) => TempWarning | undefined
  generatePoints: (waterfallId: string, climberWeight: number) => ProtectionPoint[]
}

const AppContext = createContext<AppContextValue | null>(null)

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [waterfalls, setWaterfalls] = useState<Waterfall[]>(mockWaterfalls)
  const [assessments, setAssessments] = useState<IceAssessment[]>(mockAssessments)
  const [archives, setArchives] = useState<RouteArchive[]>(mockRouteArchives)
  const [warnings] = useState<TempWarning[]>(mockWarnings)

  const genId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

  const value = useMemo<AppContextValue>(() => ({
    waterfalls,
    assessments,
    archives,
    warnings,
    addWaterfall: (wf) => {
      const newWf: Waterfall = { ...wf, id: genId(), createdAt: new Date().toISOString() }
      setWaterfalls(prev => [newWf, ...prev])
    },
    addAssessment: (asmt) => {
      const newAsmt: IceAssessment = { ...asmt, id: genId(), createdAt: new Date().toISOString() }
      setAssessments(prev => [newAsmt, ...prev])
    },
    addArchive: (archive) => {
      const now = new Date().toISOString()
      const newArchive: RouteArchive = { ...archive, id: genId(), createdAt: now, lastUpdated: now }
      setArchives(prev => [newArchive, ...prev])
    },
    getWaterfallById: (id) => waterfalls.find(w => w.id === id),
    getAssessmentByWaterfallId: (id) => assessments.find(a => a.waterfallId === id),
    getArchiveById: (id) => archives.find(a => a.id === id),
    getWarningByWaterfallId: (id) => warnings.find(w => w.waterfallId === id),
    generatePoints: (waterfallId, climberWeight) => {
      const wf = waterfalls.find(w => w.id === waterfallId)
      const asmt = assessments.find(a => a.waterfallId === waterfallId)
      if (!wf || !asmt) return []
      return buildProtectionPlan(wf, asmt, climberWeight)
    }
  }), [waterfalls, assessments, archives, warnings])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export const useApp = (): AppContextValue => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
