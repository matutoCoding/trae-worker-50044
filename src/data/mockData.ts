import type {
  Waterfall, IceAssessment, RouteArchive, TempWarning
} from '@/types'
import {
  calculateIceQualityScore, generateProtectionPlan,
  calculateMeltingWindow, calculateCollapseRisk, classifyRouteByTemp
} from '@/utils/iceCalculations'

const genId = (): string => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

const now = new Date().toISOString()

export const mockWaterfalls: Waterfall[] = [
  {
    id: 'wf_001',
    name: '双桥沟·人参果坪冰瀑',
    height: 45,
    angle: 78,
    recentTemp: -8,
    lowTemp: -14,
    highTemp: -3,
    sunHours: 6.5,
    orientation: 'SW',
    location: '四川·四姑娘山双桥沟',
    photos: ['https://picsum.photos/id/1015/750/500', 'https://picsum.photos/id/1018/750/500'],
    createdAt: now,
    notes: '经典攀冰线路，客流量大'
  },
  {
    id: 'wf_002',
    name: '双桥沟·红杉林冰瀑',
    height: 62,
    angle: 85,
    recentTemp: -11,
    lowTemp: -18,
    highTemp: -5,
    sunHours: 4,
    orientation: 'N',
    location: '四川·四姑娘山双桥沟',
    photos: ['https://picsum.photos/id/1036/750/500'],
    createdAt: now,
    notes: '北坡背阴，冰质稳定'
  },
  {
    id: 'wf_003',
    name: '玉龙·大峡谷冰壁',
    height: 38,
    angle: 72,
    recentTemp: -5,
    lowTemp: -10,
    highTemp: 1,
    sunHours: 8,
    orientation: 'S',
    location: '云南·玉龙雪山',
    photos: ['https://picsum.photos/id/1039/750/500'],
    createdAt: now,
    notes: '南坡日照充足，午后需注意融水'
  },
  {
    id: 'wf_004',
    name: '桃源仙谷·冰长城',
    height: 52,
    angle: 80,
    recentTemp: -12,
    lowTemp: -20,
    highTemp: -6,
    sunHours: 5.5,
    orientation: 'NW',
    location: '北京·密云桃源仙谷',
    photos: ['https://picsum.photos/id/1044/750/500'],
    createdAt: now,
    notes: '北方冰瀑，温度低稳定性好'
  }
]

const buildAssessment = (wf: Waterfall, idx: number): IceAssessment => {
  const scenarios = [
    { color: 'deep_blue' as const, bubbles: 'sparse' as const, hollow: 'solid' as const, thick: 28 },
    { color: 'light_blue' as const, bubbles: 'medium' as const, hollow: 'slight' as const, thick: 22 },
    { color: 'white' as const, bubbles: 'dense' as const, hollow: 'medium' as const, thick: 16 },
    { color: 'milky' as const, bubbles: 'medium' as const, hollow: 'hollow' as const, thick: 12 }
  ]
  const s = scenarios[idx % scenarios.length]
  const result = calculateIceQualityScore(s.color, s.bubbles, s.hollow, s.thick)

  return {
    id: `as_${idx}_${genId()}`,
    waterfallId: wf.id,
    iceColor: s.color,
    bubbleDensity: s.bubbles,
    hollowSound: s.hollow,
    thickness: s.thick,
    qualityLevel: result.level,
    qualityScore: result.score,
    brittleZones: [
      { id: genId(), name: '顶部脆冰区', x: 30, y: 5, width: 40, height: 12, severity: idx === 3 ? 'high' as const : 'medium' as const, description: '日照风化导致冰层脆化' },
      { id: genId(), name: '右侧裂缝带', x: 70, y: 40, width: 20, height: 25, severity: 'medium' as const, description: '岩石交界裂缝需注意' }
    ],
    thinZones: idx === 3 ? [
      { id: genId(), name: '中腹薄冰区', x: 40, y: 45, width: 25, height: 18, severity: 'high' as const, description: '冰层厚度不足10cm' }
    ] : [],
    icicleRisks: [
      { id: genId(), name: '左侧大冰柱', rootConnectionQuality: idx === 0 ? 'good' as const : 'fair' as const, size: 'large' as const, x: 15, y: 20, riskLevel: idx === 3 ? 'high' as const : 'medium' as const, description: '根部连接需检查' }
    ],
    hangingIceRisks: idx > 1 ? [
      { id: genId(), name: '悬垂冰帘', size: 'medium' as const, attachmentQuality: idx === 3 ? 'precarious' as const : 'weak' as const, estimatedWeight: 80 + idx * 20, x: 60, y: 70, fallProbability: idx === 3 ? 0.6 : 0.3 }
    ] : [],
    noStopZones: [
      { id: genId(), name: '冰柱坠落区', x: 5, y: 10, width: 25, height: 25, severity: 'critical' as const, description: '严禁在此站立或休息' }
    ],
    createdAt: now,
    notes: '现场评估'
  }
}

export const mockAssessments: IceAssessment[] = mockWaterfalls.map(buildAssessment)

export const buildProtectionPlan = (wf: Waterfall, assessment: IceAssessment, climberWeight: number = 75) => {
  return generateProtectionPlan(wf.height, wf.angle, assessment.qualityLevel, climberWeight)
}

export const mockRouteArchives: RouteArchive[] = [
  {
    id: 'rt_001',
    name: '人参果坪·WI4 主线',
    waterfallId: 'wf_001',
    difficulty: 'WI4',
    grade: 'R',
    protectionPlanId: 'pp_001',
    assessmentId: 'as_0',
    pointPositions: [
      { x: 48, y: 15, order: 1 }, { x: 55, y: 32, order: 2 },
      { x: 42, y: 50, order: 3 }, { x: 50, y: 68, order: 4 },
      { x: 58, y: 85, order: 5 }
    ],
    iceImages: ['https://picsum.photos/id/1015/750/500', 'https://picsum.photos/id/1018/750/500'],
    stableTempRange: { min: -18, max: -3 },
    tags: classifyRouteByTemp(-18, -3),
    createdAt: now,
    lastUpdated: now,
    notes: '经典线路，保护点充足'
  },
  {
    id: 'rt_002',
    name: '红杉林·WI5 北壁直上',
    waterfallId: 'wf_002',
    difficulty: 'WI5',
    grade: 'R',
    protectionPlanId: 'pp_002',
    assessmentId: 'as_1',
    pointPositions: [
      { x: 50, y: 10, order: 1 }, { x: 45, y: 25, order: 2 },
      { x: 52, y: 40, order: 3 }, { x: 48, y: 55, order: 4 },
      { x: 55, y: 70, order: 5 }, { x: 50, y: 88, order: 6 }
    ],
    iceImages: ['https://picsum.photos/id/1036/750/500'],
    stableTempRange: { min: -22, max: -5 },
    tags: classifyRouteByTemp(-22, -5),
    createdAt: now,
    lastUpdated: now,
    notes: '北坡背阴，温度稳定，适合上午攀爬'
  },
  {
    id: 'rt_003',
    name: '玉龙·WI3+ 大峡谷',
    waterfallId: 'wf_003',
    difficulty: 'WI3+',
    grade: 'PG',
    protectionPlanId: 'pp_003',
    assessmentId: 'as_2',
    pointPositions: [
      { x: 50, y: 20, order: 1 }, { x: 45, y: 45, order: 2 },
      { x: 52, y: 70, order: 3 }, { x: 48, y: 90, order: 4 }
    ],
    iceImages: ['https://picsum.photos/id/1039/750/500'],
    stableTempRange: { min: -14, max: 0 },
    tags: classifyRouteByTemp(-14, 0),
    createdAt: now,
    lastUpdated: now,
    notes: '午后融化快，建议上午完成'
  },
  {
    id: 'rt_004',
    name: '桃源仙谷·WI4 冰长城中央',
    waterfallId: 'wf_004',
    difficulty: 'WI4',
    grade: 'PG',
    protectionPlanId: 'pp_004',
    assessmentId: 'as_3',
    pointPositions: [
      { x: 50, y: 12, order: 1 }, { x: 46, y: 28, order: 2 },
      { x: 54, y: 44, order: 3 }, { x: 48, y: 60, order: 4 },
      { x: 52, y: 76, order: 5 }, { x: 50, y: 92, order: 6 }
    ],
    iceImages: ['https://picsum.photos/id/1044/750/500'],
    stableTempRange: { min: -25, max: -5 },
    tags: classifyRouteByTemp(-25, -5),
    createdAt: now,
    lastUpdated: now,
    notes: '温度极低，冰质坚硬可靠'
  }
]

export const buildWarnings = (): TempWarning[] => {
  return mockWaterfalls.map((wf, idx) => {
    const assessment = mockAssessments[idx]
    const melt = calculateMeltingWindow(wf.orientation, wf.sunHours, wf.recentTemp, wf.highTemp)
    const tempChange = idx === 2 ? 6 : idx === 0 ? 3 : 1.5
    const collapse = calculateCollapseRisk(tempChange, wf.highTemp, assessment.qualityLevel, assessment.thickness)

    let level: TempWarning['warningLevel'] = 'normal'
    if (tempChange >= 8 || collapse === 'extreme') level = 'critical'
    else if (tempChange >= 5 || collapse === 'high') level = 'danger'
    else if (tempChange >= 3 || collapse === 'medium') level = 'warning'
    else if (tempChange >= 1.5 || collapse === 'low') level = 'attention'

    const actions: string[] = []
    if (level === 'attention') actions.push('上午攀爬，午后撤离')
    if (level === 'warning') {
      actions.push('缩短攀爬时间')
      actions.push('增加保护点密度')
    }
    if (level === 'danger' || level === 'critical') {
      actions.push('考虑放弃本次攀登')
      actions.push('严禁在午后时段作业')
      actions.push('撤离至安全距离外')
    }

    return {
      id: `warn_${idx}`,
      waterfallId: wf.id,
      routeId: mockRouteArchives[idx]?.id,
      warningLevel: level,
      currentTemp: wf.recentTemp,
      tempChangeRate: tempChange,
      forecastHigh: wf.highTemp,
      meltingWindowStart: melt.start,
      meltingWindowEnd: melt.end,
      collapseRisk: collapse !== 'none' && collapse !== 'low',
      collapseRiskLevel: collapse,
      recommendedActions: actions,
      createdAt: now
    }
  })
}

export const mockWarnings: TempWarning[] = buildWarnings()
