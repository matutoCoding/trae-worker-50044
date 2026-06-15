export interface Waterfall {
  id: string
  name: string
  height: number
  angle: number
  recentTemp: number
  lowTemp: number
  highTemp: number
  sunHours: number
  orientation: 'N' | 'S' | 'E' | 'W' | 'NE' | 'NW' | 'SE' | 'SW'
  location: string
  gps?: { lat: number; lng: number }
  photos: string[]
  createdAt: string
  notes?: string
}

export type IceColor = 'deep_blue' | 'light_blue' | 'white' | 'milky' | 'gray' | 'yellow_brown'
export type BubbleDensity = 'none' | 'sparse' | 'medium' | 'dense' | 'very_dense'
export type HollowSound = 'solid' | 'slight' | 'medium' | 'hollow' | 'very_hollow'
export type IceQualityLevel = 'excellent' | 'good' | 'fair' | 'poor' | 'danger'

export interface IceAssessment {
  id: string
  waterfallId: string
  iceColor: IceColor
  bubbleDensity: BubbleDensity
  hollowSound: HollowSound
  thickness: number
  qualityLevel: IceQualityLevel
  qualityScore: number
  brittleZones: DangerZone[]
  thinZones: DangerZone[]
  icicleRisks: IcicleRisk[]
  hangingIceRisks: HangingIceRisk[]
  noStopZones: DangerZone[]
  createdAt: string
  notes?: string
}

export interface DangerZone {
  id: string
  name: string
  x: number
  y: number
  width: number
  height: number
  severity: 'low' | 'medium' | 'high' | 'critical'
  description: string
}

export interface IcicleRisk {
  id: string
  name: string
  rootConnectionQuality: 'excellent' | 'good' | 'fair' | 'poor'
  size: 'small' | 'medium' | 'large' | 'huge'
  x: number
  y: number
  riskLevel: 'low' | 'medium' | 'high' | 'critical'
  description: string
}

export interface HangingIceRisk {
  id: string
  name: string
  size: 'small' | 'medium' | 'large'
  attachmentQuality: 'secure' | 'weak' | 'precarious'
  estimatedWeight: number
  x: number
  y: number
  fallProbability: number
}

export interface ProtectionPoint {
  id: string
  order: number
  x: number
  y: number
  iceScrewAngle: number
  iceScrewLength: number
  insertionDepth: number
  pulloutForce: number
  pulloutMargin: number
  spacing: number
  fallFactor: number
  isBomber: boolean
}

export interface ProtectionPlan {
  id: string
  waterfallId: string
  assessmentId: string
  climberWeight: number
  ropeDiameter: number
  ropeStretchFactor: number
  totalHeight: number
  protectionPoints: ProtectionPoint[]
  maxFallDistance: number
  maxImpactForce: number
  ropeStretch: number
  safetyMargin: number
  createdAt: string
}

export interface RouteArchive {
  id: string
  name: string
  waterfallId: string
  difficulty: string
  grade: string
  protectionPlanId: string
  assessmentId: string
  pointPositions: { x: number; y: number; order: number }[]
  iceImages: string[]
  stableTempRange: { min: number; max: number }
  tags: string[]
  createdAt: string
  lastUpdated: string
  notes?: string
}

export interface TempWarning {
  id: string
  waterfallId: string
  routeId?: string
  warningLevel: 'normal' | 'attention' | 'warning' | 'danger' | 'critical'
  currentTemp: number
  tempChangeRate: number
  forecastHigh: number
  meltingWindowStart: string
  meltingWindowEnd: string
  collapseRisk: boolean
  collapseRiskLevel: 'none' | 'low' | 'medium' | 'high' | 'extreme'
  recommendedActions: string[]
  createdAt: string
}

export type WarningLevel = 'normal' | 'attention' | 'warning' | 'danger' | 'critical'
