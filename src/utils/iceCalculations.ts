import type {
  IceColor, BubbleDensity, HollowSound, IceQualityLevel,
  ProtectionPoint, ProtectionPlan
} from '@/types'

const ICE_COLOR_SCORE: Record<IceColor, number> = {
  deep_blue: 95,
  light_blue: 85,
  white: 70,
  milky: 55,
  gray: 40,
  yellow_brown: 20
}

const BUBBLE_DENSITY_SCORE: Record<BubbleDensity, number> = {
  none: 100,
  sparse: 85,
  medium: 70,
  dense: 50,
  very_dense: 30
}

const HOLLOW_SOUND_SCORE: Record<HollowSound, number> = {
  solid: 100,
  slight: 85,
  medium: 65,
  hollow: 40,
  very_hollow: 20
}

export const calculateIceQualityScore = (
  color: IceColor,
  bubbles: BubbleDensity,
  hollow: HollowSound,
  thickness: number
): { score: number; level: IceQualityLevel } => {
  const colorScore = ICE_COLOR_SCORE[color] * 0.35
  const bubbleScore = BUBBLE_DENSITY_SCORE[bubbles] * 0.3
  const hollowScore = HOLLOW_SOUND_SCORE[hollow] * 0.25
  const thicknessBonus = Math.min(thickness / 30, 1) * 100 * 0.1
  const total = Math.round(colorScore + bubbleScore + hollowScore + thicknessBonus)

  let level: IceQualityLevel
  if (total >= 85) level = 'excellent'
  else if (total >= 70) level = 'good'
  else if (total >= 55) level = 'fair'
  else if (total >= 35) level = 'poor'
  else level = 'danger'

  return { score: total, level }
}

export const getIceQualityLabel = (level: IceQualityLevel): string => {
  const map: Record<IceQualityLevel, string> = {
    excellent: '优质冰',
    good: '良好冰',
    fair: '一般冰',
    poor: '较差冰',
    danger: '危险冰'
  }
  return map[level]
}

export const getIceQualityColor = (level: IceQualityLevel): string => {
  const map: Record<IceQualityLevel, string> = {
    excellent: '#06B6D4',
    good: '#10B981',
    fair: '#F59E0B',
    poor: '#F97316',
    danger: '#EF4444'
  }
  return map[level]
}

export const calculateOptimalScrewAngle = (
  iceAngle: number,
  iceQuality: IceQualityLevel
): number => {
  const baseAngle = 90 - iceAngle
  const qualityAdjust: Record<IceQualityLevel, number> = {
    excellent: 0,
    good: 5,
    fair: 10,
    poor: 15,
    danger: 20
  }
  return Math.max(30, Math.min(75, baseAngle - qualityAdjust[iceQuality]))
}

export const calculateFallFactor = (
  fallDistance: number,
  ropeLength: number
): number => {
  if (ropeLength <= 0) return 0
  return Math.min(2, Math.round((fallDistance / ropeLength) * 100) / 100)
}

export const calculateImpactForce = (
  fallFactor: number,
  climberWeight: number,
  ropeModulus: number = 20
): number => {
  const g = 9.81
  const weight = climberWeight * g
  return Math.round(weight * (1 + Math.sqrt(1 + 2 * fallFactor * ropeModulus)) / 100)
}

export const calculateRopeStretch = (
  impactForce: number,
  ropeLength: number,
  ropeDiameter: number = 9.8
): number => {
  const stretchFactor = 0.008 * (impactForce / 10) / (ropeDiameter / 9.8)
  return Math.round(ropeLength * stretchFactor * 100) / 100
}

export const calculatePulloutForce = (
  screwLength: number,
  insertionDepth: number,
  iceQuality: IceQualityLevel,
  screwAngle: number
): number => {
  const qualityFactor: Record<IceQualityLevel, number> = {
    excellent: 1.2,
    good: 1.0,
    fair: 0.75,
    poor: 0.5,
    danger: 0.25
  }
  const angleFactor = Math.sin((screwAngle * Math.PI) / 180)
  const depthRatio = insertionDepth / screwLength
  const baseForce = screwLength * 0.8
  return Math.round(baseForce * qualityFactor[iceQuality] * angleFactor * (0.5 + depthRatio * 0.5) * 10) / 10
}

export const calculatePulloutMargin = (
  pulloutForce: number,
  impactForce: number
): number => {
  if (impactForce <= 0) return 100
  return Math.round((pulloutForce / impactForce - 1) * 100)
}

export const generateProtectionPlan = (
  totalHeight: number,
  iceAngle: number,
  iceQuality: IceQualityLevel,
  climberWeight: number,
  ropeDiameter: number = 9.8
): ProtectionPoint[] => {
  const points: ProtectionPoint[] = []
  const qualitySpacing: Record<IceQualityLevel, number> = {
    excellent: 6,
    good: 5,
    fair: 4,
    poor: 3,
    danger: 2
  }
  const spacing = qualitySpacing[iceQuality]
  const numPoints = Math.max(3, Math.ceil(totalHeight / spacing))
  const actualSpacing = totalHeight / (numPoints + 1)

  for (let i = 1; i <= numPoints; i++) {
    const y = actualSpacing * i
    const screwLength = iceQuality === 'danger' ? 22 : iceQuality === 'poor' ? 20 : 16
    const insertionDepth = Math.round(screwLength * (0.85 + Math.random() * 0.1))
    const screwAngle = calculateOptimalScrewAngle(iceAngle, iceQuality)
    const fallDist = Math.min(actualSpacing * 1.2, 6)
    const ropeLen = y
    const fallFactor = calculateFallFactor(fallDist, ropeLen)
    const impactForce = calculateImpactForce(fallFactor, climberWeight)
    const pulloutForce = calculatePulloutForce(screwLength, insertionDepth, iceQuality, screwAngle)
    const pulloutMargin = calculatePulloutMargin(pulloutForce, impactForce)

    points.push({
      id: `pp_${i}_${Date.now()}`,
      order: i,
      x: 50 + (Math.random() - 0.5) * 30,
      y: Math.round((y / totalHeight) * 100),
      iceScrewAngle: screwAngle,
      iceScrewLength: screwLength,
      insertionDepth,
      pulloutForce,
      pulloutMargin,
      spacing: Math.round(actualSpacing * 10) / 10,
      fallFactor,
      isBomber: pulloutMargin >= 100 && iceQuality !== 'danger' && iceQuality !== 'poor'
    })
  }

  return points
}

export const calculateMeltingWindow = (
  orientation: string,
  sunHours: number,
  currentTemp: number,
  forecastHigh: number
): { start: string; end: string; duration: number } => {
  const orientOffset: Record<string, number> = {
    'S': 0, 'SW': -0.5, 'SE': 0.5,
    'W': -1, 'E': 1,
    'NW': -1.5, 'NE': 1.5, 'N': 2
  }
  const baseStart = 11 + (orientOffset[orientation] || 0)
  const tempFactor = Math.max(0, Math.min(1, (forecastHigh + 2) / 15))
  const sunFactor = Math.max(0, Math.min(1, sunHours / 8))
  const duration = 3 + tempFactor * 3 + sunFactor * 1
  const actualStart = Math.max(9, baseStart - tempFactor * 1)
  const actualEnd = Math.min(19, actualStart + duration)

  const formatTime = (h: number): string => {
    const hour = Math.floor(h)
    const min = Math.round((h - hour) * 60)
    return `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`
  }

  return {
    start: formatTime(actualStart),
    end: formatTime(actualEnd),
    duration: Math.round(duration * 10) / 10
  }
}

export const calculateCollapseRisk = (
  tempChangeRate: number,
  forecastHigh: number,
  iceQuality: IceQualityLevel,
  thickness: number
): 'none' | 'low' | 'medium' | 'high' | 'extreme' => {
  let score = 0
  score += Math.min(tempChangeRate * 2, 10)
  score += Math.max(0, (forecastHigh + 2) * 1.5)
  const qualityPenalty: Record<IceQualityLevel, number> = {
    excellent: 0, good: 5, fair: 12, poor: 20, danger: 30
  }
  score += qualityPenalty[iceQuality]
  score += Math.max(0, (30 - thickness) * 0.5)

  if (score >= 50) return 'extreme'
  if (score >= 38) return 'high'
  if (score >= 25) return 'medium'
  if (score >= 12) return 'low'
  return 'none'
}

export const classifyRouteByTemp = (
  stableMin: number,
  stableMax: number
): string[] => {
  const tags: string[] = []
  if (stableMax <= -10) tags.push('极寒稳定')
  else if (stableMax <= -5) tags.push('寒区稳定')
  else if (stableMax <= 0) tags.push('零度稳定')
  else tags.push('暖区稳定')

  if (stableMin <= -15) tags.push('低温可靠')
  if (stableMax > 0) tags.push('融点临界')
  if (stableMax - stableMin <= 5) tags.push('温差稳定')
  return tags
}
