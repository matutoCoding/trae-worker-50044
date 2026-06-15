import React, { useState, useEffect, useMemo } from 'react'
import { View, Text, Slider, ScrollView, Button, Picker } from '@tarojs/components'
import Taro from '@tarojs/taro'
import styles from './index.module.scss'
import { useApp } from '@/store/AppContext'
import {
  generateProtectionPlan, getIceQualityLabel, getIceQualityColor
} from '@/utils/iceCalculations'
import classNames from 'classnames'
import type { ProtectionPoint } from '@/types'

const getPointTag = (p: ProtectionPoint): { text: string; cls: string; circle: string } => {
  if (p.isBomber) return { text: 'Bomber', cls: styles.tagBomber, circle: styles.bomber }
  if (p.pulloutMargin >= 60) return { text: '安全', cls: styles.tagOk, circle: styles.ok }
  if (p.pulloutMargin >= 20) return { text: '一般', cls: styles.tagWeak, circle: styles.weak }
  return { text: '脆弱', cls: styles.tagDanger, circle: styles.danger }
}

const marginClass = (m: number): string => {
  if (m >= 60) return 'good'
  if (m >= 20) return 'warn'
  return 'bad'
}

const ProtectionPage: React.FC = () => {
  const { waterfalls, getAssessmentByWaterfallId } = useApp()

  const [wfIdx, setWfIdx] = useState(0)
  const [climberWeight, setClimberWeight] = useState(75)
  const [ropeDiameter, setRopeDiameter] = useState(9.8)
  const [points, setPoints] = useState<ProtectionPoint[]>([])

  const currentWf = waterfalls[wfIdx]
  const asmt = currentWf ? getAssessmentByWaterfallId(currentWf.id) : undefined

  const generate = () => {
    if (!currentWf || !asmt) {
      Taro.showToast({ title: '请先选择冰瀑并完成评估', icon: 'none' })
      return
    }
    const pts = generateProtectionPlan(
      currentWf.height, currentWf.angle, asmt.qualityLevel, climberWeight, ropeDiameter
    )
    setPoints(pts)
    console.log('[Protection] 生成保护点方案:', { count: pts.length, wf: currentWf.name })
    Taro.showToast({ title: `生成${pts.length}个保护点`, icon: 'success' })
  }

  useEffect(() => {
    if (currentWf && asmt) {
      const pts = generateProtectionPlan(
        currentWf.height, currentWf.angle, asmt.qualityLevel, climberWeight, ropeDiameter
      )
      setPoints(pts)
    }
  }, [wfIdx])

  const stats = useMemo(() => {
    const maxFF = points.length ? Math.max(...points.map(p => p.fallFactor)) : 0
    const minMargin = points.length ? Math.min(...points.map(p => p.pulloutMargin)) : 0
    const bombers = points.filter(p => p.isBomber).length
    const avgSpacing = points.length
      ? Math.round(points.reduce((s, p) => s + p.spacing, 0) / points.length * 10) / 10
      : 0
    return { maxFF, minMargin, bombers, avgSpacing, total: points.length }
  }, [points])

  const scaleMarks = useMemo(() => {
    if (!currentWf) return []
    const h = currentWf.height
    return [
      { label: '0m', pos: 100 },
      { label: `${Math.round(h*0.25)}m`, pos: 75 },
      { label: `${Math.round(h*0.5)}m`, pos: 50 },
      { label: `${Math.round(h*0.75)}m`, pos: 25 },
      { label: `${h}m`, pos: 0 }
    ]
  }, [currentWf])

  return (
    <ScrollView scrollY className={styles.page}>
      <View className={styles.summaryCard}>
        <View className={styles.summaryTop}>
          <Text className={styles.summaryTitle}>保护点方案总览</Text>
          <Text className={styles.bomberCount}>🔒 {stats.bombers} 个Bomber</Text>
        </View>
        <View className={styles.summaryMetrics}>
          <View className={styles.metric}>
            <Text className={styles.metricVal}>{stats.total}</Text>
            <Text className={styles.metricUnit}>保护点</Text>
          </View>
          <View className={styles.metric}>
            <Text className={styles.metricVal}>{stats.avgSpacing}</Text>
            <Text className={styles.metricUnit}>平均间距(m)</Text>
          </View>
          <View className={styles.metric}>
            <Text className={styles.metricVal}>{stats.maxFF.toFixed(2)}</Text>
            <Text className={styles.metricUnit}>坠落系数</Text>
          </View>
          <View className={styles.metric}>
            <Text className={styles.metricVal}>{stats.minMargin > 0 ? '+' : ''}{stats.minMargin}%</Text>
            <Text className={styles.metricUnit}>最小余量</Text>
          </View>
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionTitle}>
          <View className={styles.titleDot} />
          <Text>场景参数</Text>
        </View>

        <Picker
          mode='selector'
          range={waterfalls.map(w => w.name)}
          value={wfIdx}
          onChange={e => setWfIdx(Number(e.detail.value))}
        >
          <View className={styles.selectPicker}>
            <View className={styles.pickerHeader}>
              <Text className={styles.pickerLabel}>目标冰瀑</Text>
              <View className={styles.pickerValue}>
                <Text>{waterfalls[wfIdx]?.name || '请选择'}</Text>
                <Text style={{ marginLeft: 8, color: '#94A3B8' }}>▼</Text>
              </View>
            </View>
          </View>
        </Picker>

        {asmt && currentWf && (
          <View className={styles.paramGrid}>
            <View className={styles.paramCard}>
              <Text className={styles.paramLabel}>冰质等级</Text>
              <View className={styles.paramValue}>
                <Text style={{ color: getIceQualityColor(asmt.qualityLevel) }}>{asmt.qualityScore}</Text>
                <Text className={styles.paramUnit}>分</Text>
              </View>
              <Text className={styles.paramSub}>{getIceQualityLabel(asmt.qualityLevel)} · {currentWf.height}m/{currentWf.angle}°</Text>
            </View>
            <View className={styles.paramCard}>
              <Text className={styles.paramLabel}>冰层厚度</Text>
              <View className={styles.paramValue}>
                <Text>{asmt.thickness}</Text>
                <Text className={styles.paramUnit}>cm</Text>
              </View>
              <Text className={styles.paramSub}>{asmt.thickness >= 15 ? '厚度达标' : '偏薄，加密打点'}</Text>
            </View>
          </View>
        )}

        <View className={styles.sliderWrap} style={{ marginTop: 24 }}>
          <View className={styles.sliderValue}>
            <Text className={styles.valNum}>{climberWeight} kg</Text>
            <Text className={styles.valUnit}>攀爬者体重（含装备）</Text>
          </View>
          <Slider
            min={40} max={120} step={1} value={climberWeight}
            onChange={e => setClimberWeight(e.detail.value)}
            activeColor='#2563EB' backgroundColor='#E2E8F0' blockColor='#2563EB' blockSize={24}
          />
        </View>

        <View className={styles.sliderWrap}>
          <View className={styles.sliderValue}>
            <Text className={styles.valNum}>{ropeDiameter.toFixed(1)} mm</Text>
            <Text className={styles.valUnit}>绳索直径（单绳）</Text>
          </View>
          <Slider
            min={7.5} max={11} step={0.1} value={ropeDiameter}
            onChange={e => setRopeDiameter(e.detail.value)}
            activeColor='#06B6D4' backgroundColor='#E2E8F0' blockColor='#06B6D4' blockSize={24}
          />
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionTitle}>
          <View className={styles.titleDot} />
          <Text>可视化布置</Text>
        </View>

        <View className={styles.visualizer}>
          <View className={styles.iceWall} />
          <View className={styles.scaleBar}>
            {scaleMarks.map((m, i) => (
              <Text key={i} className={styles.scaleMark} style={{ transform: `translateY(${m.pos - 50}%)` }}>
                {m.label}
              </Text>
            ))}
          </View>
          {points.map(p => {
            const tag = getPointTag(p)
            const h = currentWf?.height || 50
            const heightLabel = `${Math.round(h * p.y / 100)}m`
            return (
              <View key={p.id} className={styles.point} style={{ left: `${8 + p.x * 0.88}%`, top: `${100 - p.y}%` }}>
                <View className={classNames(styles.pointCircle, tag.circle)}>
                  {p.order}
                </View>
                <Text className={styles.pointLabel}>{heightLabel} · {p.iceScrewAngle}°</Text>
              </View>
            )
          })}
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionTitle}>
          <View className={styles.titleDot} />
          <Text>保护点参数明细</Text>
        </View>

        <View className={styles.pointList}>
          {points.map(p => {
            const tag = getPointTag(p)
            const h = currentWf?.height || 50
            return (
              <View
                key={p.id}
                className={styles.pointItem}
                style={{ borderLeftColor: p.isBomber ? '#10B981' : p.pulloutMargin >= 20 ? '#2563EB' : '#EF4444' }}
              >
                <View className={styles.pointHeader}>
                  <View className={styles.pointIdx}>
                    第 {p.order} 号点
                    <Text className={classNames(tag.tag, tag.text === 'Bomber' ? styles.tagBomber : tag.cls)}>
                      {tag.text}
                    </Text>
                  </View>
                  <Text className={styles.pointHeight}>高度 {Math.round(h * p.y / 100)}m</Text>
                </View>
                <View className={styles.pointDetails}>
                  <Text className={styles.detail}>
                    冰锥长度<span className={styles.detailVal}>{p.iceScrewLength}cm</span>
                  </Text>
                  <Text className={styles.detail}>
                    置入角度<span className={styles.detailVal}>{p.iceScrewAngle}°</span>
                  </Text>
                  <Text className={styles.detail}>
                    入冰深度<span className={styles.detailVal}>{p.insertionDepth}cm</span>
                  </Text>
                  <Text className={styles.detail}>
                    抗拔力<span className={styles.detailVal}>{p.pulloutForce}kN</span>
                  </Text>
                  <Text className={styles.detail}>
                    坠落系数<span className={classNames(styles.detailVal, p.fallFactor > 1 ? styles.bad : styles.good)}>
                      {p.fallFactor.toFixed(2)}
                    </span>
                  </Text>
                  <Text className={styles.detail}>
                    安全余量<span className={classNames(styles.detailVal, styles[marginClass(p.pulloutMargin)])}>
                      {p.pulloutMargin > 0 ? '+' : ''}{p.pulloutMargin}%
                    </span>
                  </Text>
                  <Text className={styles.detail}>
                    相邻间距<span className={styles.detailVal}>{p.spacing}m</span>
                  </Text>
                  <Text className={styles.detail}>
                    冲坠距离<span className={classNames(styles.detailVal, p.fallFactor > 1 && styles.bad)}>
                      ≈{(p.spacing * 2.4).toFixed(1)}m
                    </span>
                  </Text>
                </View>
              </View>
            )
          })}
        </View>

        {points.length === 0 && (
          <View style={{ padding: 48, textAlign: 'center', color: '#94A3B8' }}>
            <Text>暂无保护点数据，点击下方按钮生成方案</Text>
          </View>
        )}
      </View>

      <Button className={styles.regenBtn} onClick={generate}>
        🔄 重新计算保护方案
      </Button>
    </ScrollView>
  )
}

export default ProtectionPage
