// index.js

Page({
  data: {
    // 天气数据
    weatherData: {
      temperature: 22,
      description: '多云转晴',
      location: '北京·海淀区',
      visibility: '15km',
      humidity: '65%',
      windSpeed: '12km/h'
    },
    // 7天预报数据
    forecastData: [
      { day: '今天', icon: '⛅', temp: '22°/15°' },
      { day: '明天', icon: '☀️', temp: '25°/18°' },
      { day: '后天', icon: '🌧️', temp: '20°/13°' }
    ],
    // 当前选择的穿搭风格
    currentStyle: '韩系简约风',
    // 加载状态
    isLoadingWeather: true,
    // OOTD弹窗显示状态
    showOOTDPopup: false,
    // 用户信息
    userInfo: {},
    // 性别风格映射
    styleMapping: {
      '男': [
        '商务正装', '休闲运动', '日系简约', '美式街头',
        '欧美复古', '韩系潮流', '工装机能', '学院风格'
      ],
      '女': [
        '甜美可爱', '优雅知性', '复古文艺', '清新田园',
        '酷帅中性', '浪漫仙女', '法式慵懒', '韩系少女'
      ]
    }
  },

  // 页面加载时执行
  onLoad() {
    console.log('页面加载完成')
    this.loadWeatherData()
  },

  // 获取天气数据
  async loadWeatherData() {
    try {
      // 获取用户城市信息
      const userInfo = wx.getStorageSync('ootd_user_info')
      const city = userInfo?.city || '北京'

      this.setData({ isLoadingWeather: true })

      const res = await this.requestWeatherAPI(city)

      if (res.success && res.data && res.data.length > 0) {
        const todayWeather = res.data[0]
        const forecastData = res.data.slice(0, 3).map((item, index) => {
          const dayLabels = ['今天', '明天', '后天']
          return {
            day: dayLabels[index] || item.predict_date,
            icon: this.getWeatherIcon(item.condition),
            temp: `${item.temp_high}°/${item.temp_low}°`
          }
        })

        this.setData({
          'weatherData.temperature': todayWeather.temp_high,
          'weatherData.description': todayWeather.condition,
          'weatherData.location': city,
          'weatherData.humidity': `${todayWeather.humidity}%`,
          'weatherData.windSpeed': `${todayWeather.wind_level_day}级`,
          forecastData: forecastData,
          isLoadingWeather: false
        })
      } else {
        throw new Error('天气数据获取失败')
      }
    } catch (error) {
      console.error('获取天气数据失败:', error)
      // 使用模拟数据作为后备
      this.loadMockWeatherData()
    }
  },

  // 加载模拟天气数据
  loadMockWeatherData() {
    const userInfo = wx.getStorageSync('ootd_user_info')
    const city = userInfo?.city || '北京'

    const mockForecastData = [
      { day: '今天', icon: '⛅', temp: '22°/15°' },
      { day: '明天', icon: '☀️', temp: '25°/18°' },
      { day: '后天', icon: '🌧️', temp: '20°/13°' }
    ]

    this.setData({
      'weatherData.temperature': 22,
      'weatherData.description': '多云转晴',
      'weatherData.location': city,
      'weatherData.humidity': '65%',
      'weatherData.windSpeed': '2级',
      forecastData: mockForecastData,
      isLoadingWeather: false
    })

    wx.showToast({
      title: '使用模拟天气数据',
      icon: 'none',
      duration: 2000
    })
  },

  // 请求天气API
  requestWeatherAPI(city) {
    return new Promise((resolve, reject) => {
      wx.request({
        url: 'http://localhost:3000/api/weather/' + encodeURIComponent(city),
        method: 'GET',
        success: (res) => {
          if (res.statusCode === 200) {
            resolve(res.data)
          } else {
            reject(new Error(`HTTP ${res.statusCode}`))
          }
        },
        fail: (error) => {
          reject(error)
        }
      })
    })
  },

  // 根据天气状况获取图标
  getWeatherIcon(condition) {
    const iconMap = {
      '晴': '☀️',
      '多云': '⛅',
      '阴': '☁️',
      '雨': '🌧️',
      '雪': '❄️',
      '雾': '🌫️'
    }
    return iconMap[condition] || '☀️'
  },

  // 打开天气详情页面
  openWeatherDetail() {
    console.log('打开天气详情页面')
    wx.navigateTo({
      url: '/pages/weather/weather'
    })
  },

  // 打开OOTD风格选择页面
  openOOTDStyle() {
    console.log('打开OOTD风格选择页面')
    wx.navigateTo({
      url: '/pages/ootd-style/ootd-style'
    })
  },

  // 跳转到OOTD生成页面
  goToOOTDPage() {
    console.log('跳转到OOTD生成页面')

    // 检查用户信息
    if (!this.data.userInfo.city || !this.data.userInfo.gender) {
      wx.showModal({
        title: '提示',
        content: '请先完成个人信息设置再生成专属OOTD',
        confirmText: '去设置',
        cancelText: '取消',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({
              url: '/pages/onboard/onboard'
            })
          }
        }
      })
      return
    }

    // 检查天气数据
    if (!this.data.weatherData || !this.data.forecastData.length) {
      wx.showToast({
        title: '天气数据加载中，请稍后重试',
        icon: 'none'
      })
      return
    }

    // 跳转到OOTD风格选择页面
    wx.navigateTo({
      url: '/pages/ootd-style/ootd-style'
    })
  },

  // 关闭OOTD弹窗
  onCloseOOTDPopup() {
    this.setData({
      showOOTDPopup: false
    })
  },

  // 查看OOTD详情
  onViewOOTDDetail(e) {
    const ootdData = e.detail
    console.log('查看OOTD详情:', ootdData)

    // 可以跳转到详情页面或者显示更多信息
    wx.showModal({
      title: '搭配详情',
      content: ootdData.advice,
      showCancel: false,
      confirmText: '知道了'
    })
  },

  // 获取今日天气数据（用于OOTD生成）
  getTodayWeatherForOOTD() {
    if (this.data.forecastData && this.data.forecastData.length > 0) {
      const todayForecast = this.data.forecastData[0]
      return {
        condition: this.data.weatherData.description,
        humidity: parseInt(this.data.weatherData.humidity),
        predict_date: new Date().toISOString().split('T')[0],
        temp_high: this.data.weatherData.temperature,
        temp_low: this.data.weatherData.temperature - 5, // 模拟最低温度
        weather_day: this.data.weatherData.description,
        wind_dir_day: '南风',
        wind_dir_night: '南风',
        wind_level_day: '2',
        wind_level_night: '2'
      }
    }
    return null
  },

  // 页面显示时执行
  onShow() {
    console.log('页面显示')
    // 读取本地存储的用户信息以更新位置和风格
    try {
      const info = wx.getStorageSync('ootd_user_info')
      if (info) {
        this.setData({ userInfo: info })

        // 更新天气位置
        if (info.city) {
          this.setData({ 'weatherData.location': info.city })
        }

        // 根据性别更新风格
        this.updateStyleByGender(info.gender, info.tags)
      }
    } catch (e) {
      console.error('读取用户信息失败:', e)
    }
  },

  // 根据性别更新风格
  updateStyleByGender(gender, userTags) {
    const genderKey = gender === '女生' ? '女' : '男'
    const availableStyles = this.data.styleMapping[genderKey] || []

    let currentStyle = ''

    if (userTags && userTags.length > 0) {
      // 如果用户有选择的标签，使用第一个匹配的标签
      const matchedStyle = userTags.find(tag => availableStyles.includes(tag))
      currentStyle = matchedStyle || availableStyles[0]
    } else {
      // 如果没有标签，使用性别默认风格
      const defaultStyles = {
        '男': '日系简约',
        '女': '甜美可爱'
      }
      currentStyle = defaultStyles[genderKey] || availableStyles[0]
    }

    if (currentStyle) {
      this.setData({ currentStyle })
    }
  },

  // 页面隐藏时执行
  onHide() {
    console.log('页面隐藏')
  },

  // 页面卸载时执行
  onUnload() {
    console.log('页面卸载')
  }
})
