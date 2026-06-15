import React, { useMemo } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import styles from './index.module.scss'
import { useApp } from '@/store/AppContext'
import {
  getWarningLevelColor, getWarningLevelLabel, formatTemp
} from '@/utils/formatters'
import classNames from 'classnames'

const getCollapseText = (l: string): { text: string; color: string; show: boolean } => {
  if (l === 'extreme') return { text: '极危崩塌风险', color: '#DC2626', show: true }
  if (l === 'high') return { text: '高危崩塌风险', color: '#EF4444', show: true }
  if (l === 'medium') return { text: '中危崩塌风险', color: '#F97316', show: true }
  if (l === 'low') return { text: '低危崩塌风险', color: '#F59E0B', show: true }
  return { text: '无崩塌风险', color: '#10B981', show: false }
}

const WarningPage: React.FC = () => {
  const { warnings, waterfalls, getWaterfallById } = useApp()

  const stats = useMemo(() => {
    const sorted = [...warnings].sort((a, b) => {
      const order = { critical: 0, danger: 1, warning: 2, attention: 3, normal: 4 }
      return order[a.warningLevel] - order[b.warningLevel]
    })
    const critical = warnings.filter(w => w.warningLevel === 'critical' || w.warningLevel === 'danger').length
    const melting = warnings.filter(w => w.collapseRisk).length
    const avgTemp = warnings.length
      ? Math.round(warnings.reduce((s, w) => s + w.currentTemp, 0) / warnings.length * 10) / 10
      : 0
    return { sorted, critical, melting, avgTemp, total: warnings.length }
  }, [warnings])

  return (
    <ScrollView scrollY className={styles.page}>
      {stats.critical > 0 && (
        <View className={styles.topAlert}>
          <View className={styles.alertTop}>
            <View className={styles.alertIcon}>⚠️</View>
            <View>
              <Text className={styles.alertTitle}>高危天气预警</Text>
              <Text style={{ fontSize: 24, opacity: 0.9, display: 'block', marginTop: 4 }}>
                {stats.critical} 条线路存在气温骤升崩塌风险
              </Text>
            </View>
            <Text className={styles.alertBadge}>红色预警</Text>
          </View>
          <View className={styles.alertStats}>
            <View className={styles.as}>
              <Text className={styles.asVal}>{stats.total}</Text>
              <Text className={styles.asLbl}>监测冰瀑</Text>
            </View>
            <View className={styles.as}>
              <Text className={styles.asVal}>{stats.melting}</Text>
              <Text className={styles.asLbl}>崩塌风险</Text>
            </View>
            <View className={styles.as}>
              <Text className={styles.asVal}>{formatTemp(stats.avgTemp)}</Text>
              <Text className={styles.asLbl}>平均气温</Text>
            </View>
          </View>
        </View>
      )}

      <View className={styles.section}>
        <View className={styles.sectionTitle}>
          <View className={styles.titleDot} />
          <Text>综合监测概览</Text>
        </View>

        <View className={styles.summaryGrid}>
          <View className={styles.summaryBox}>
            <Text className={styles.sbVal} style={{ color: '#10B981' }}>
              {warnings.filter(w => w.warningLevel === 'normal').length}
            </Text>
            <Text className={styles.sbLbl}>安全线路</Text>
          </View>
          <View className={styles.summaryBox}>
            <Text className={styles.sbVal} style={{ color: '#F59E0B' }}>
              {warnings.filter(w => w.warningLevel === 'attention' || w.warningLevel === 'warning').length}
            </Text>
            <Text className={styles.sbLbl}>注意线路</Text>
          </View>
          <View className={styles.summaryBox}>
            <Text className={styles.sbVal} style={{ color: '#EF4444' }}>
              {warnings.filter(w => w.warningLevel === 'danger' || w.warningLevel === 'critical').length}
            </Text>
            <Text className={styles.sbLbl}>高危线路</Text>
          </View>
          <View className={styles.summaryBox}>
            <Text className={styles.sbVal} style={{ color: '#0891B2' }}>
              {stats.melting}
            </Text>
            <Text className={styles.sbLbl}>午后融化</Text>
          </View>
        </View>
      </View>

      {stats.sorted.map(w => {
        const wf = getWaterfallById(w.waterfallId)
        const levelColor = getWarningLevelColor(w.warningLevel)
        const collapseInfo = getCollapseText(w.collapseRiskLevel)

        const parseTime = (t: string) => {
          const [h, m] = t.split(':').map(Number)
          return h + m / 60
        }
        const startH = parseTime(w.meltingWindowStart)
        const endH = parseTime(w.meltingWindowEnd)
        const dayLen = 24
        const left = (startH / dayLen) * 100
        const width = Math.max(5, ((endH - startH) / dayLen) * 100)
        const nowH = 10.5
        const nowLeft = (nowH / dayLen) * 100

        return (
          <View
            key={w.id}
            className={classNames(styles.warningCard, `level-${w.warningLevel}`)}
          >
            <View className={styles.wcTop}>
              <Text className={styles.wcName}>🗻 {wf?.name || '未知冰瀑'}</Text>
              <View
                className={styles.wcLevel}
                style={{ background: levelColor, boxShadow: `0 4rpx 12rpx ${levelColor}44` }}
              >
                {getWarningLevelLabel(w.warningLevel)}
              </View>
            </View>

            <View className={styles.wcMetrics}>
              <View className={styles.wm}>
                <Text className={styles.wmVal} style={{ color: w.currentTemp > 0 ? '#EA580C' : '#0891B2' }}>
                  {formatTemp(w.currentTemp)}
                </Text>
                <Text className={styles.wmLbl}>当前气温</Text>
              </View>
              <View className={styles.wm}>
                <Text className={styles.wmVal} style={{ color: w.tempChangeRate >= 5 ? '#DC2626' : w.tempChangeRate >= 3 ? '#F97316' : '#10B981' }}>
                  +{w.tempChangeRate}°C
                </Text>
                <Text className={styles.wmLbl}>升温速率</Text>
              </View>
              <View className={styles.wm}>
                <Text className={styles.wmVal} style={{ color: w.forecastHigh > 0 ? '#EA580C' : '#2563EB' }}>
                  {formatTemp(w.forecastHigh)}
                </Text>
                <Text className={styles.wmLbl}>预报最高</Text>
              </View>
              <View className={styles.wm}>
                <Text className={styles.wmVal} style={{ color: levelColor }}>
                  {collapseInfo.show ? '⚠是' : '✓否'}
                </Text>
                <Text className={styles.wmLbl}>崩塌风险</Text>
              </View>
            </View>

            <View className={styles.timeline}>
              <View className={styles.timeLabels}>
                <Text className={styles.timeLbl}>00:00</Text>
                <Text className={styles.timeLbl}>06:00</Text>
                <Text className={styles.timeLbl}>12:00</Text>
                <Text className={styles.timeLbl}>18:00</Text>
                <Text className={styles.timeLbl}>24:00</Text>
              </View>
              <View className={styles.timeBar}>
                <View className={styles.meltRange} style={{ left: `${left}%`, width: `${width}%` }}>
                  <Text className={styles.meltLabel}>融化失效期 {w.meltingWindowStart}-{w.meltingWindowEnd}</Text>
                </View>
                <View className={styles.nowMark} style={{ left: `${nowLeft}%` }} />
              </View>
              <View className={styles.timeLegend}>
                <View className={styles.lgItem}>
                  <View className={styles.lgDot} style={{ background: '#CBD5E1' }} />
                  安全时段
                </View>
                <View className={styles.lgItem}>
                  <View className={styles.lgDot} style={{ background: 'linear-gradient(90deg,#FDE68A,#DC2626)' }} />
                  融化失效窗
                </View>
                <View className={styles.lgItem}>
                  <View className={styles.lgDot} style={{ background: '#1D4ED8' }} />
                  当前时间
                </View>
              </View>
            </View>

            {collapseInfo.show && (
              <View className={styles.wcRisk}>
                <View className={styles.riskFlag} style={{ background: collapseInfo.color }}>
                  {collapseInfo.text}
                </View>
                <Text className={styles.riskText}>
                  气温骤升可能导致整幕冰层开裂脱落，请高度警惕
                </Text>
              </View>
            )}

            {w.recommendedActions.length > 0 && (
              <View className={styles.wcActions}>
                <View className={styles.actTitle}>
                  <Text>🛡️</Text>
                  <Text>推荐应对措施</Text>
                </View>
                <View className={styles.actList}>
                  {w.recommendedActions.map((act, i) => (
                    <Text key={i} className={styles.actItem}>{act}</Text>
                  ))}
                </View>
              </View>
            )}
          </View>
        )
      })}

      <View className={styles.section}>
        <View className={styles.sectionTitle}>
          <View className={styles.titleDot} />
          <Text>安全提醒</Text>
        </View>
        <View style={{
          fontSize: 26, lineHeight: 1.8, color: '#475569'
        }}>
          <Text style={{ display: 'block', marginBottom: 8 }}>
            💡 <Text style={{ fontWeight: 600, color: '#0F172A' }}>攀爬前必查</Text>
          </Text>
          <Text>1. 出发前查看当日气温变化趋势，避开骤升日</Text>
          <Text style={{ display: 'block' }}>
            2. 午后12:00-16:00为融化高发期，尽量安排上午完成攀爬
          </Text>
          <Text style={{ display: 'block' }}>
            3. 南坡/西南坡日照充足，融化时间更早，需额外预留撤离时间
          </Text>
          <Text style={{ display: 'block' }}>
            4. 听到冰裂声或看到水痕渗出，立即撤离至安全区域
          </Text>
          <Text style={{ display: 'block' }}>
            5. 气温高于-3°C时，建议缩短攀爬高度或改日行动
          </Text>
        </View>
      </View>
    </ScrollView>
  )
}

export default WarningPage
