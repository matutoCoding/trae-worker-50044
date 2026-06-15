import React, { useState, useEffect, useMemo } from 'react'
import { View, Text, Slider, ScrollView, Button, Picker } from '@tarojs/components'
import Taro from '@tarojs/taro'
import styles from './index.module.scss'
import { useApp } from '@/store/AppContext'
import {
  calculateIceQualityScore, getIceQualityLabel, getIceQualityColor
} from '@/utils/iceCalculations'
import { getSeverityColor, getSeverityLabel } from '@/utils/formatters'
import classNames from 'classnames'
import type {
  IceColor, BubbleDensity, HollowSound
} from '@/types'

const COLOR_OPTIONS: { value: IceColor; name: string; color: string }[] = [
  { value: 'deep_blue', name: '深蓝冰', color: '#1E40AF' },
  { value: 'light_blue', name: '浅蓝冰', color: '#3B82F6' },
  { value: 'white', name: '白冰', color: '#F1F5F9' },
  { value: 'milky', name: '乳白冰', color: '#CBD5E1' },
  { value: 'gray', name: '灰冰', color: '#64748B' },
  { value: 'yellow_brown', name: '黄褐冰', color: '#A16207' }
]

const BUBBLE_OPTIONS: { value: BubbleDensity; label: string; desc: string }[] = [
  { value: 'none', label: '无气泡', desc: '冰层纯净透明' },
  { value: 'sparse', label: '稀疏气泡', desc: '少量分布，无影响' },
  { value: 'medium', label: '中等气泡', desc: '可见分布，轻微影响' },
  { value: 'dense', label: '密集气泡', desc: '大量分布，强度降低' },
  { value: 'very_dense', label: '极密气泡', desc: '蜂窝状，强度显著降低' }
]

const HOLLOW_OPTIONS: { value: HollowSound; label: string; desc: string }[] = [
  { value: 'solid', label: '实心冰', desc: '敲击声沉闷，结构扎实' },
  { value: 'slight', label: '微空声', desc: '轻微空洞，不影响' },
  { value: 'medium', label: '中空声', desc: '部分空鼓，需注意' },
  { value: 'hollow', label: '空鼓声', desc: '明显空鼓，谨慎使用' },
  { value: 'very_hollow', label: '极空声', desc: '大面积空洞，危险' }
]

const AssessmentPage: React.FC = () => {
  const { waterfalls, assessments, getAssessmentByWaterfallId, addAssessment } = useApp()

  const [waterfallIdx, setWaterfallIdx] = useState(0)
  const [iceColor, setIceColor] = useState<IceColor>('deep_blue')
  const [bubbles, setBubbles] = useState<BubbleDensity>('sparse')
  const [hollow, setHollow] = useState<HollowSound>('solid')
  const [thickness, setThickness] = useState(25)

  const currentWf = waterfalls[waterfallIdx]
  const existingAsmt = currentWf ? getAssessmentByWaterfallId(currentWf.id) : undefined

  useEffect(() => {
    if (existingAsmt) {
      setIceColor(existingAsmt.iceColor)
      setBubbles(existingAsmt.bubbleDensity)
      setHollow(existingAsmt.hollowSound)
      setThickness(existingAsmt.thickness)
      console.log('[Assessment] 加载已有评估数据:', existingAsmt.id)
    }
  }, [waterfallIdx, existingAsmt])

  const result = useMemo(
    () => calculateIceQualityScore(iceColor, bubbles, hollow, thickness),
    [iceColor, bubbles, hollow, thickness]
  )

  const gaugeColor = getIceQualityColor(result.level)

  const handleSave = () => {
    if (!currentWf) {
      Taro.showToast({ title: '请先选择冰瀑', icon: 'none' })
      return
    }
    const wfId = currentWf.id
    const newZones = [
      { id: `bz_${Date.now()}`, name: '顶部脆冰区', x: 30, y: 5, width: 40, height: 12, severity: 'medium' as const, description: '顶部风化带冰层易脆' }
    ]
    const thinZ = thickness < 15
      ? [{ id: `tz_${Date.now()}`, name: '薄冰区', x: 45, y: 50, width: 25, height: 18, severity: 'high' as const, description: '冰层厚度不足' }]
      : []
    const icicles = [
      { id: `ic_${Date.now()}`, name: '边缘冰柱群', rootConnectionQuality: thickness > 20 ? 'good' as const : 'fair' as const, size: 'medium' as const, x: 12, y: 30, riskLevel: thickness > 20 ? 'low' as const : 'medium' as const, description: '根部定期检查' }
    ]
    const hanging = hollow === 'hollow' || hollow === 'very_hollow'
      ? [{ id: `hi_${Date.now()}`, name: '悬垂冰体', size: 'medium' as const, attachmentQuality: hollow === 'very_hollow' ? 'precarious' as const : 'weak' as const, estimatedWeight: 60, x: 65, y: 72, fallProbability: hollow === 'very_hollow' ? 0.55 : 0.3 }]
      : []
    const noStop = [
      { id: `ns_${Date.now()}`, name: '冰柱坠落区', x: 5, y: 15, width: 25, height: 30, severity: 'critical' as const, description: '严禁停留，快速通过' }
    ]

    addAssessment({
      waterfallId: wfId,
      iceColor, bubbleDensity: bubbles, hollowSound: hollow, thickness,
      qualityLevel: result.level, qualityScore: result.score,
      brittleZones: newZones, thinZones: thinZ, icicleRisks: icicles,
      hangingIceRisks: hanging, noStopZones: noStop
    })
    Taro.showToast({ title: '评估已保存', icon: 'success' })
    console.log('[Assessment] 保存冰质评估:', { wfId, score: result.score, level: result.level })
  }

  const mergedDisplay = existingAsmt || {
    brittleZones: [], thinZones: [], icicleRisks: [], hangingIceRisks: [], noStopZones: []
  }

  return (
    <ScrollView scrollY className={styles.page}>
      <View className={styles.scoreGauge}>
        <View className={styles.gaugeHeader}>
          <Text className={styles.gaugeTitle}>冰质综合评分</Text>
          <Text style={{ fontSize: 24, opacity: 0.7 }}>{currentWf?.name || '未选择'}</Text>
        </View>
        <View className={styles.gaugeBody}>
          <View className={styles.scoreMain}>
            <Text className={styles.scoreNum}>{result.score}</Text>
            <Text className={styles.scoreMax}>/100</Text>
          </View>
          <View
            className={styles.levelBadge}
            style={{ background: gaugeColor, boxShadow: `0 4rpx 16rpx ${gaugeColor}66` }}
          >
            {getIceQualityLabel(result.level)}
          </View>
        </View>
        <View className={styles.gaugeBar}>
          <View
            className={styles.gaugeFill}
            style={{ width: `${result.score}%`, background: gaugeColor }}
          />
        </View>
        <View className={styles.gaugeLabels}>
          <Text>危险 0</Text>
          <Text>较差 35</Text>
          <Text>良好 70</Text>
          <Text>优质 85</Text>
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionTitle}>
          <View className={styles.titleDot} />
          <Text>选择冰瀑</Text>
        </View>
        <Picker
          mode='selector'
          range={waterfalls.map(w => w.name)}
          value={waterfallIdx}
          onChange={e => setWaterfallIdx(Number(e.detail.value))}
        >
          <View className={styles.selectPicker}>
            <View className={styles.pickerHeader}>
              <Text className={styles.pickerLabel}>冰瀑对象</Text>
              <View className={styles.pickerValue}>
                <Text>{waterfalls[waterfallIdx]?.name || '请选择'}</Text>
                <Text style={{ marginLeft: 8, color: '#94A3B8' }}>▼</Text>
              </View>
            </View>
          </View>
        </Picker>

        {currentWf && (
          <View className={styles.metricGrid} style={{ marginTop: 24 }}>
            <View className={styles.metricCard}>
              <Text className={styles.metricLabel}>冰瀑高度</Text>
              <View className={styles.metricValue}>
                <Text>{currentWf.height}</Text>
                <Text className={styles.metricUnit}>米</Text>
              </View>
            </View>
            <View className={styles.metricCard}>
              <Text className={styles.metricLabel}>倾角</Text>
              <View className={styles.metricValue}>
                <Text>{currentWf.angle}</Text>
                <Text className={styles.metricUnit}>°</Text>
              </View>
            </View>
            <View className={styles.metricCard}>
              <Text className={styles.metricLabel}>近期气温</Text>
              <View className={styles.metricValue}>
                <Text>{currentWf.recentTemp > 0 ? '+' : ''}{currentWf.recentTemp}</Text>
                <Text className={styles.metricUnit}>°C</Text>
              </View>
            </View>
            <View className={styles.metricCard}>
              <Text className={styles.metricLabel}>日照时长</Text>
              <View className={styles.metricValue}>
                <Text>{currentWf.sunHours}</Text>
                <Text className={styles.metricUnit}>小时</Text>
              </View>
            </View>
          </View>
        )}
      </View>

      <View className={styles.section}>
        <View className={styles.sectionTitle}>
          <View className={styles.titleDot} />
          <Text>冰层颜色</Text>
        </View>
        <View className={styles.selectorGrid}>
          {COLOR_OPTIONS.map(opt => (
            <View
              key={opt.value}
              className={classNames(styles.colorOption, iceColor === opt.value && styles.active)}
              onClick={() => setIceColor(opt.value)}
            >
              <View
                className={styles.colorBlock}
                style={{ background: opt.color }}
              />
              <Text className={styles.colorName}>{opt.name}</Text>
            </View>
          ))}
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionTitle}>
          <View className={styles.titleDot} />
          <Text>气泡密度</Text>
        </View>
        <View className={styles.optionRow}>
          {BUBBLE_OPTIONS.map(opt => (
            <View
              key={opt.value}
              className={classNames(styles.optionItem, bubbles === opt.value && styles.active)}
              onClick={() => setBubbles(opt.value)}
            >
              <View className={styles.optionCheck} />
              <View className={styles.optionContent}>
                <Text className={styles.optionLabel}>{opt.label}</Text>
                <Text className={styles.optionDesc}>{opt.desc}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionTitle}>
          <View className={styles.titleDot} />
          <Text>空鼓检测</Text>
        </View>
        <View className={styles.optionRow}>
          {HOLLOW_OPTIONS.map(opt => (
            <View
              key={opt.value}
              className={classNames(styles.optionItem, hollow === opt.value && styles.active)}
              onClick={() => setHollow(opt.value)}
            >
              <View className={styles.optionCheck} />
              <View className={styles.optionContent}>
                <Text className={styles.optionLabel}>{opt.label}</Text>
                <Text className={styles.optionDesc}>{opt.desc}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionTitle}>
          <View className={styles.titleDot} />
          <Text>冰层厚度</Text>
        </View>
        <View className={styles.sliderWrap}>
          <View className={styles.sliderValue}>
            <Text className={styles.valNum}>{thickness} cm</Text>
            <Text className={styles.valUnit}>建议 ≥15cm</Text>
          </View>
          <Slider
            min={3} max={40} step={1} value={thickness}
            onChange={e => setThickness(e.detail.value)}
            activeColor={thickness >= 15 ? '#2563EB' : '#EF4444'}
            backgroundColor='#E2E8F0'
            blockColor={thickness >= 15 ? '#2563EB' : '#EF4444'}
            blockSize={24}
          />
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionTitle}>
          <View className={styles.titleDot} />
          <Text>风险区域标识</Text>
        </View>

        <View className={styles.zoneSection}>
          <View className={styles.zoneTitle}>
            脆冰区
            <Text className={styles.zoneCount} style={{ background: '#FEF3C7', color: '#92400E' }}>
              {mergedDisplay.brittleZones.length}
            </Text>
          </View>
          {mergedDisplay.brittleZones.map(z => (
            <View key={z.id} className={styles.zoneCard} style={{ borderLeftColor: getSeverityColor(z.severity) }}>
              <View className={styles.zoneInfo}>
                <Text className={styles.zoneName}>{z.name}</Text>
                <Text className={styles.zoneDesc}>{z.description}</Text>
                <Text className={styles.zonePos}>位置: 顶部{z.y}% | 宽度 {z.width}%</Text>
              </View>
              <View className={styles.severityBadge} style={{ background: getSeverityColor(z.severity) }}>
                {getSeverityLabel(z.severity)}
              </View>
            </View>
          ))}
        </View>

        {mergedDisplay.thinZones.length > 0 && (
          <View className={styles.zoneSection}>
            <View className={styles.zoneTitle}>
              薄冰区
              <Text className={styles.zoneCount} style={{ background: '#FEE2E2', color: '#991B1B' }}>
                {mergedDisplay.thinZones.length}
              </Text>
            </View>
            {mergedDisplay.thinZones.map(z => (
              <View key={z.id} className={styles.zoneCard} style={{ borderLeftColor: getSeverityColor(z.severity) }}>
                <View className={styles.zoneInfo}>
                  <Text className={styles.zoneName}>{z.name}</Text>
                  <Text className={styles.zoneDesc}>{z.description}</Text>
                </View>
                <View className={styles.severityBadge} style={{ background: getSeverityColor(z.severity) }}>
                  {getSeverityLabel(z.severity)}
                </View>
              </View>
            ))}
          </View>
        )}

        <View className={styles.zoneSection}>
          <View className={styles.zoneTitle}>
            冰柱风险
            <Text className={styles.zoneCount} style={{ background: '#FFEDD5', color: '#9A3412' }}>
              {mergedDisplay.icicleRisks.length}
            </Text>
          </View>
          {mergedDisplay.icicleRisks.map(r => (
            <View key={r.id} className={styles.zoneCard} style={{ borderLeftColor: getSeverityColor(r.riskLevel) }}>
              <View className={styles.zoneInfo}>
                <Text className={styles.zoneName}>{r.name} · 根部{r.rootConnectionQuality === 'excellent' ? '优' : r.rootConnectionQuality === 'good' ? '良' : r.rootConnectionQuality === 'fair' ? '中' : '差'}</Text>
                <Text className={styles.zoneDesc}>{r.description} · 尺寸:{r.size === 'small' ? '小' : r.size === 'medium' ? '中' : r.size === 'large' ? '大' : '巨'}</Text>
              </View>
              <View className={styles.severityBadge} style={{ background: getSeverityColor(r.riskLevel) }}>
                {getSeverityLabel(r.riskLevel)}
              </View>
            </View>
          ))}
        </View>

        {mergedDisplay.hangingIceRisks.length > 0 && (
          <View className={styles.zoneSection}>
            <View className={styles.zoneTitle}>
              悬挂冰风险
              <Text className={styles.zoneCount} style={{ background: '#FEE2E2', color: '#991B1B' }}>
                {mergedDisplay.hangingIceRisks.length}
              </Text>
            </View>
            {mergedDisplay.hangingIceRisks.map(r => (
              <View key={r.id} className={styles.zoneCard} style={{ borderLeftColor: r.fallProbability > 0.4 ? '#EF4444' : '#F59E0B' }}>
                <View className={styles.zoneInfo}>
                  <Text className={styles.zoneName}>{r.name} · 约{r.estimatedWeight}kg</Text>
                  <Text className={styles.zoneDesc}>连接状态:{r.attachmentQuality === 'secure' ? '牢固' : r.attachmentQuality === 'weak' ? '薄弱' : '危险'} · 脱落概率{Math.round(r.fallProbability * 100)}%</Text>
                </View>
                <View className={styles.severityBadge} style={{ background: r.fallProbability > 0.4 ? '#EF4444' : '#F59E0B' }}>
                  {r.fallProbability > 0.4 ? '高' : '中'}
                </View>
              </View>
            ))}
          </View>
        )}

        <View className={styles.zoneSection}>
          <View className={styles.zoneTitle}>
            禁停区域
            <Text className={styles.zoneCount} style={{ background: '#FECACA', color: '#7F1D1D' }}>
              {mergedDisplay.noStopZones.length}
            </Text>
          </View>
          {mergedDisplay.noStopZones.map(z => (
            <View key={z.id} className={styles.zoneCard} style={{ borderLeftColor: '#DC2626' }}>
              <View className={styles.zoneInfo}>
                <Text className={styles.zoneName}>⚠️ {z.name}</Text>
                <Text className={styles.zoneDesc}>{z.description}</Text>
              </View>
              <View className={styles.severityBadge} style={{ background: '#DC2626' }}>
                严禁
              </View>
            </View>
          ))}
        </View>
      </View>

      <Button className={styles.saveBtn} onClick={handleSave}>
        保存冰质评估报告
      </Button>
    </ScrollView>
  )
}

export default AssessmentPage
