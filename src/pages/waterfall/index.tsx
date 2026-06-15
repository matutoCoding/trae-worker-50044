import React, { useState, useMemo } from 'react'
import { View, Text, Input, Image, Slider, ScrollView, Button } from '@tarojs/components'
import Taro from '@tarojs/taro'
import styles from './index.module.scss'
import { useApp } from '@/store/AppContext'
import { formatTemp, getOrientationLabel } from '@/utils/formatters'
import classNames from 'classnames'
import type { Waterfall } from '@/types'

const ORIENTATIONS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const

const WaterfallPage: React.FC = () => {
  const { waterfalls, addWaterfall } = useApp()

  const [name, setName] = useState('')
  const [location, setLocation] = useState('')
  const [height, setHeight] = useState(40)
  const [angle, setAngle] = useState(80)
  const [recentTemp, setRecentTemp] = useState(-8)
  const [lowTemp, setLowTemp] = useState(-15)
  const [highTemp, setHighTemp] = useState(-3)
  const [sunHours, setSunHours] = useState(5)
  const [orientation, setOrientation] = useState<Waterfall['orientation']>('SW')
  const [notes, setNotes] = useState('')

  const totalCount = waterfalls.length
  const avgHeight = useMemo(() => {
    if (waterfalls.length === 0) return 0
    return Math.round(waterfalls.reduce((s, w) => s + w.height, 0) / waterfalls.length)
  }, [waterfalls])

  const coldest = useMemo(() => {
    if (waterfalls.length === 0) return 0
    return Math.min(...waterfalls.map(w => w.lowTemp))
  }, [waterfalls])

  const handleSubmit = () => {
    if (!name.trim()) {
      Taro.showToast({ title: '请输入冰瀑名称', icon: 'none' })
      return
    }
    if (!location.trim()) {
      Taro.showToast({ title: '请输入地点', icon: 'none' })
      return
    }
    addWaterfall({
      name: name.trim(),
      location: location.trim(),
      height, angle, recentTemp, lowTemp, highTemp, sunHours,
      orientation,
      photos: [],
      notes: notes.trim() || undefined
    })
    Taro.showToast({ title: '录入成功', icon: 'success' })
    setName(''); setLocation(''); setNotes('')
    setHeight(40); setAngle(80); setRecentTemp(-8)
    setLowTemp(-15); setHighTemp(-3); setSunHours(5)
    setOrientation('SW')
  }

  return (
    <ScrollView scrollY className={styles.page}>
      <View className={styles.heroCard}>
        <Text className={styles.heroTitle}>冰瀑录入中心</Text>
        <Text className={styles.heroSub}>记录每一处冰瀑，建立完整的地理信息档案</Text>
        <View className={styles.heroStats}>
          <View className={styles.statItem}>
            <Text className={styles.statNum}>{totalCount}</Text>
            <Text className={styles.statLabel}>已录入冰瀑</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statNum}>{avgHeight}m</Text>
            <Text className={styles.statLabel}>平均高度</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statNum}>{formatTemp(coldest)}</Text>
            <Text className={styles.statLabel}>最低气温</Text>
          </View>
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionTitle}>
          <View className={styles.titleDot} />
          <Text>基础信息</Text>
        </View>

        <View className={styles.formField}>
          <Text className={styles.fieldLabel}>冰瀑名称</Text>
          <View className={styles.fieldInput}>
            <Input
              className={styles.inputInner}
              placeholder='例如：双桥沟·人参果坪冰瀑'
              value={name}
              onInput={e => setName(e.detail.value)}
            />
          </View>
        </View>

        <View className={styles.formField}>
          <Text className={styles.fieldLabel}>地点位置</Text>
          <View className={styles.fieldInput}>
            <Input
              className={styles.inputInner}
              placeholder='例如：四川·四姑娘山双桥沟'
              value={location}
              onInput={e => setLocation(e.detail.value)}
            />
          </View>
        </View>

        <View className={styles.formField}>
          <View className={styles.sliderWrap}>
            <View className={styles.sliderValue}>
              <Text className={styles.valNum}>{height}</Text>
              <Text className={styles.valUnit}>冰瀑高度（米）</Text>
            </View>
            <Slider
              min={10} max={150} step={1}
              value={height}
              onChange={e => setHeight(e.detail.value)}
              activeColor='#2563EB' backgroundColor='#E2E8F0' blockColor='#2563EB' blockSize={24}
            />
          </View>
        </View>

        <View className={styles.formField}>
          <View className={styles.sliderWrap}>
            <View className={styles.sliderValue}>
              <Text className={styles.valNum}>{angle}°</Text>
              <Text className={styles.valUnit}>冰壁倾角</Text>
            </View>
            <Slider
              min={45} max={90} step={1}
              value={angle}
              onChange={e => setAngle(e.detail.value)}
              activeColor='#2563EB' backgroundColor='#E2E8F0' blockColor='#2563EB' blockSize={24}
            />
          </View>
        </View>

        <View className={styles.formField}>
          <Text className={styles.fieldLabel}>坡向方位</Text>
          <View className={styles.orientGrid}>
            {ORIENTATIONS.map(o => (
              <View
                key={o}
                className={classNames(styles.orientItem, orientation === o && styles.active)}
                onClick={() => setOrientation(o)}
              >
                {getOrientationLabel(o)}
              </View>
            ))}
          </View>
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionTitle}>
          <View className={styles.titleDot} />
          <Text>气温与日照</Text>
        </View>

        <View className={styles.formField}>
          <View className={styles.sliderWrap}>
            <View className={styles.sliderValue}>
              <Text className={styles.valNum}>{formatTemp(recentTemp)}</Text>
              <Text className={styles.valUnit}>近期气温</Text>
            </View>
            <Slider
              min={-30} max={10} step={1}
              value={recentTemp}
              onChange={e => setRecentTemp(e.detail.value)}
              activeColor='#06B6D4' backgroundColor='#E2E8F0' blockColor='#06B6D4' blockSize={24}
            />
          </View>
        </View>

        <View className={styles.formField}>
          <View className={styles.sliderWrap}>
            <View className={styles.sliderValue}>
              <Text className={styles.valNum}>{formatTemp(lowTemp)}</Text>
              <Text className={styles.valUnit}>夜间最低温</Text>
            </View>
            <Slider
              min={-35} max={5} step={1}
              value={lowTemp}
              onChange={e => setLowTemp(e.detail.value)}
              activeColor='#1D4ED8' backgroundColor='#E2E8F0' blockColor='#1D4ED8' blockSize={24}
            />
          </View>
        </View>

        <View className={styles.formField}>
          <View className={styles.sliderWrap}>
            <View className={styles.sliderValue}>
              <Text className={styles.valNum}>{formatTemp(highTemp)}</Text>
              <Text className={styles.valUnit}>日间最高温</Text>
            </View>
            <Slider
              min={-20} max={15} step={1}
              value={highTemp}
              onChange={e => setHighTemp(e.detail.value)}
              activeColor='#F59E0B' backgroundColor='#E2E8F0' blockColor='#F59E0B' blockSize={24}
            />
          </View>
        </View>

        <View className={styles.formField}>
          <View className={styles.sliderWrap}>
            <View className={styles.sliderValue}>
              <Text className={styles.valNum}>{sunHours}h</Text>
              <Text className={styles.valUnit}>日均日照时长</Text>
            </View>
            <Slider
              min={0} max={12} step={0.5}
              value={sunHours}
              onChange={e => setSunHours(e.detail.value)}
              activeColor='#2563EB' backgroundColor='#E2E8F0' blockColor='#2563EB' blockSize={24}
            />
          </View>
        </View>

        <View className={styles.formField}>
          <Text className={styles.fieldLabel}>现场照片</Text>
          <View className={styles.photoUpload}>
            <View className={styles.photoAdd}>
              <Text className={styles.addIcon}>+</Text>
              <Text>添加照片</Text>
            </View>
          </View>
        </View>

        <View className={styles.formField}>
          <Text className={styles.fieldLabel}>备注信息</Text>
          <View className={styles.fieldInput} style={{ height: 120, alignItems: 'flex-start', paddingTop: 16 }}>
            <Input
              className={styles.inputInner}
              placeholder='冰况描述、可达性、注意事项等'
              value={notes}
              onInput={e => setNotes(e.detail.value)}
            />
          </View>
        </View>
      </View>

      <Button className={styles.submitBtn} onClick={handleSubmit}>
        保存录入信息
      </Button>

      <View className={styles.waterfallList}>
        <View className={styles.sectionTitle} style={{ paddingLeft: 8 }}>
          <View className={styles.titleDot} />
          <Text>已录入冰瀑列表</Text>
        </View>
        {waterfalls.map(wf => (
          <View key={wf.id} className={styles.wfCard}>
            {wf.photos?.[0] && (
              <View className={styles.wfImage}>
                <Image src={wf.photos[0]} mode='aspectFill' />
              </View>
            )}
            <View className={styles.wfContent}>
              <Text className={styles.wfName}>{wf.name}</Text>
              <Text className={styles.wfLoc}>📍 {wf.location}</Text>
              <View className={styles.wfMeta}>
                <View className={styles.metaTag}>高度 {wf.height}m</View>
                <View className={styles.metaTag}>倾角 {wf.angle}°</View>
                <View className={styles.metaTag}>{formatTemp(wf.lowTemp)}~{formatTemp(wf.highTemp)}</View>
                <View className={styles.metaTag}>{getOrientationLabel(wf.orientation)}坡</View>
                <View className={styles.metaTag}>日照 {wf.sunHours}h</View>
              </View>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  )
}

export default WaterfallPage
