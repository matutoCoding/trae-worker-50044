export default defineAppConfig({
  pages: [
    'pages/waterfall/index',
    'pages/assessment/index',
    'pages/protection/index',
    'pages/archive/index',
    'pages/warning/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#2563EB',
    navigationBarTitleText: '攀冰安全规划',
    navigationBarTextStyle: 'white'
  },
  tabBar: {
    color: '#94A3B8',
    selectedColor: '#2563EB',
    backgroundColor: '#FFFFFF',
    borderStyle: 'white',
    list: [
      {
        pagePath: 'pages/waterfall/index',
        text: '冰瀑录入'
      },
      {
        pagePath: 'pages/assessment/index',
        text: '冰质评估'
      },
      {
        pagePath: 'pages/protection/index',
        text: '保护打点'
      },
      {
        pagePath: 'pages/archive/index',
        text: '路线档案'
      },
      {
        pagePath: 'pages/warning/index',
        text: '温度预警'
      }
    ]
  }
})
