import React, { useState, useMemo } from 'react'
import { View, Text, Image, ScrollView } from '@tarojs/components'
import styles from './index.module.scss'
import { useApp } from '@/store/AppContext'
import { formatTemp, getOrientationLabel } from '@/utils/formatters'
import classNames from 'classnames'

const TEMP_CATEGORIES = [
  { key: 'all', label: '全部', icon: '📋' },
  { key: '极寒稳定', label: '极寒稳定', icon: '❄️', color: '#1D4ED8' },
  { key: '寒区稳定', label: '寒区稳定', icon: '🥶', color: '#2563EB' },
  { key: '零度稳定', label: '零度稳定', icon: '🌡️', color: '#0891B2' },
  { key: '暖区稳定', label: '暖区临界', icon: '⚠️', color: '#EA580C' }
] as const

const STABLE_ICONS: Record<string, { bg: string; icon: string }> = {
  '极寒稳定': { bg: '#1D4ED8', icon: '❄' },
  '寒区稳定': { bg: '#2563EB', icon: '🧊' },
  '零度稳定': { bg: '#0891B2', icon: '💧' },
  '暖区稳定': { bg: '#EA580C', icon: '☀' },
  '低温可靠': { bg: '#4338CA', icon: '✅' },
  '融点临界': { bg: '#DC2626', icon: '⚠' },
  '温差稳定': { bg: '#059669', icon: '📊' }
}

const ArchivePage: React.FC = () => {
  const { archives, waterfalls, getWaterfallById } = useApp()
  const [filter, setFilter] = useState<string>('all')

  const stats = useMemo(() => {
    const total = archives.length
    const stableCount = archives.filter(a => a.tags.some(t => t.includes('稳定'))).length
    const criticalCount = archives.filter(a => a.tags.some(t => t.includes('临界'))).length
    return { total, stableCount, criticalCount }
  }, [archives])

  const groupedRoutes = useMemo(() => {
    const filtered = filter === 'all'
      ? archives
      : archives.filter(a => a.tags.includes(filter))

    const groups: Record<string, typeof archives> = {}
    TEMP_CATEGORIES.slice(1).forEach(cat => {
      groups[cat.key] = filtered.filter(a => a.tags.includes(cat.key))
    })
    return groups
  }, [archives, filter])

  return (
    <ScrollView scrollY className={styles.page}>
      <View className={styles.headerCard}>
        <View className={styles.headerTop}>
          <View>
            <Text className={styles.headerTitle}>路线档案库</Text>
            <Text style={{ fontSize: 24, opacity: 0.85, marginTop: 4, display: 'block' }}>
              按温度稳定性分类归档的攀冰路线
            </Text>
          </View>
          <Text className={styles.routeCount}>📁 {stats.total} 条</Text>
        </View>
        <View className={styles.headerStats}>
          <View className={styles.statItem}>
            <Text className={styles.statVal}>{stats.total}</Text>
            <Text className={styles.statLbl}>路线总数</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statVal}>{stats.stableCount}</Text>
            <Text className={styles.statLbl}>稳定线路</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statVal}>{stats.criticalCount}</Text>
            <Text className={styles.statLbl}>临界线路</Text>
          </View>
        </View>
      </View>

      <View className={styles.filters}>
        {TEMP_CATEGORIES.map(cat => (
          <View
            key={cat.key}
            className={classNames(styles.filterChip, filter === cat.key && styles.active)}
            onClick={() => setFilter(cat.key)}
          >
            <Text style={{ marginRight: 6 }}>{cat.icon}</Text>
            {cat.label}
          </View>
        ))}
      </View>

      <View className={styles.section}>
        <View className={styles.sectionTitle}>
          <View className={styles.titleLeft}>
            <View className={styles.titleDot} />
            <Text>精选路线</Text>
          </View>
          <Text className={styles.viewAll}>查看全部 →</Text>
        </View>
      </View>

      {archives.slice(0, 2).map(route => {
        const wf = getWaterfallById(route.waterfallId)
        const stableTag = route.tags.find(t => t.includes('稳定') || t.includes('临界')) || ''
        const stableInfo = STABLE_ICONS[stableTag] || { bg: '#64748B', icon: '📌' }
        return (
          <View key={route.id} className={styles.routeCard}>
            <View className={styles.routeImages}>
              <View className={styles.mainImg}>
                <Image src={route.iceImages[0]} mode='aspectFill' />
                <View className={styles.imgBadge}>
                  <Text style={{ marginRight: 4 }}>{stableInfo.icon}</Text>
                  {stableTag}
                </View>
                {route.iceImages.length > 1 && (
                  <Text className={styles.imgCount}>📷 {route.iceImages.length}</Text>
                )}
              </View>
              {route.iceImages[1] && (
                <View className={styles.thumbs}>
                  <Image src={route.iceImages[1]} mode='aspectFill' />
                </View>
              )}
            </View>
            <View className={styles.routeBody}>
              <Text className={styles.routeName}>{route.name}</Text>
              <View className={styles.routeMeta}>
                <Text>📍 {wf?.location || '未知地点'}</Text>
                {wf && <Text>· {getOrientationLabel(wf.orientation)}坡</Text>}
              </View>
              <View className={styles.routeTags}>
                <View className={classNames(styles.tag, styles.tagDiff)}>
                  难度 {route.difficulty} {route.grade}
                </View>
                <View className={classNames(styles.tag, styles.tagTemp)}>
                  {formatTemp(route.stableTempRange.min)} ~ {formatTemp(route.stableTempRange.max)}
                </View>
                <View className={classNames(styles.tag, styles.tagStable)}>
                  打点 {route.pointPositions.length} 处
                </View>
                {route.tags.slice(0, 2).map(tag => {
                  const info = STABLE_ICONS[tag]
                  if (!info) return null
                  return (
                    <View
                      key={tag}
                      className={styles.tag}
                      style={{ background: `${info.bg}22`, color: info.bg }}
                    >
                      {info.icon} {tag}
                    </View>
                  )
                })}
              </View>
              {route.notes && (
                <Text style={{ fontSize: 24, color: '#64748B', marginBottom: 12, lineHeight: 1.6 }}>
                  💡 {route.notes}
                </Text>
              )}
              <View className={styles.routeStats}>
                <View className={styles.stat}>
                  <Text className={styles.statVal}>{wf?.height || '--'}m</Text>
                  <Text className={styles.statLbl}>冰瀑高度</Text>
                </View>
                <View className={styles.stat}>
                  <Text className={styles.statVal}>{wf?.angle || '--'}°</Text>
                  <Text className={styles.statLbl}>冰壁倾角</Text>
                </View>
                <View className={styles.stat}>
                  <Text className={styles.statVal}>{route.pointPositions.length}</Text>
                  <Text className={styles.statLbl}>保护点数</Text>
                </View>
                <View className={styles.stat}>
                  <Text className={styles.statVal}>{route.tags.length}</Text>
                  <Text className={styles.statLbl}>标签数</Text>
                </View>
              </View>
            </View>
          </View>
        )
      })}

      <View className={styles.categorySection}>
        {TEMP_CATEGORIES.slice(1).map(cat => {
          const routes = groupedRoutes[cat.key]
          if (routes.length === 0) return null
          return (
            <View key={cat.key} style={{ marginBottom: 32 }}>
              <View className={styles.catHeader}>
                <View className={styles.catTitle}>
                  <View className={styles.catIcon} style={{ background: cat.color }}>
                    {cat.icon}
                  </View>
                  {cat.label}
                </View>
                <Text className={styles.catCount}>{routes.length} 条路线</Text>
              </View>
              <View className={styles.catRoutes}>
                {routes.map(route => {
                  const wf = getWaterfallById(route.waterfallId)
                  return (
                    <View key={route.id} className={styles.routeCard}>
                      <View className={styles.routeImages}>
                        <View className={styles.mainImg}>
                          <Image src={route.iceImages[0]} mode='aspectFill' />
                          <View className={styles.imgBadge}>
                            {route.difficulty} · {route.grade}
                          </View>
                        </View>
                      </View>
                      <View className={styles.routeBody}>
                        <Text className={styles.routeName}>{route.name}</Text>
                        <View className={styles.routeMeta}>
                          <Text>📍 {wf?.location || '未知'}</Text>
                          <Text>· 温区 {formatTemp(route.stableTempRange.min)}~{formatTemp(route.stableTempRange.max)}</Text>
                        </View>
                        <View className={styles.routeTags}>
                          {route.tags.map(tag => {
                            const info = STABLE_ICONS[tag]
                            if (!info) return null
                            return (
                              <View
                                key={tag}
                                className={styles.tag}
                                style={{ background: `${info.bg}18`, color: info.bg }}
                              >
                                {info.icon} {tag}
                              </View>
                            )
                          })}
                        </View>
                      </View>
                    </View>
                  )
                })}
              </View>
            </View>
          )
        })}
      </View>
    </ScrollView>
  )
}

export default ArchivePage
