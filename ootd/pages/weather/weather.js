Page({
  data: {
    // 当前天气数据
    currentWeather: {
      temperature: 22,
      description: '多云转晴',
      location: '北京·海淀区',
      feelsLike: 24,
      visibility: '15km',
      humidity: '65%',
      windSpeed: '12km/h',
      icon: '⛅'
    },
    // 24小时预报数据
    hourlyForecast: [],
    // 7天预报数据
    weeklyForecast: [],
    // 生活指数
    lifeIndex: [
      { icon: '👔', name: '穿衣指数', level: '适宜', desc: '薄外套', color: 'blue' },
      { icon: '🏃', name: '运动指数', level: '良好', desc: '适宜运动', color: 'green' },
      { icon: '☂️', name: '雨伞指数', level: '不需要', desc: '无降雨', color: 'yellow' },
      { icon: '☀️', name: '紫外线', level: '中等', desc: '需防护', color: 'purple' }
    ],
    // 加载状态
    isLoading: true
  },

  onLoad(options) {
    this.loadWeatherData()
  },

  // 获取天气数据
  async loadWeatherData() {
    try {
      this.setData({ isLoading: true })

      // 获取用户城市信息
      const userInfo = wx.getStorageSync('ootd_user_info')
      const city = userInfo?.city || '北京'

      const res = await this.requestWeatherAPI(city)

      if (res.success && res.data && res.data.length > 0) {
        const todayWeather = res.data[0]

        // 设置当前天气
        this.setData({
          'currentWeather.temperature': todayWeather.temp_high,
          'currentWeather.description': todayWeather.condition,
          'currentWeather.location': city,
          'currentWeather.humidity': `${todayWeather.humidity}%`,
          'currentWeather.windSpeed': `${todayWeather.wind_level_day}级`,
          'currentWeather.icon': this.getWeatherIcon(todayWeather.condition)
        })

        // 设置7天预报
        const weeklyData = res.data.map((item, index) => {
          const dayLabels = ['今天', '明天', '后天', '周四', '周五', '周六', '周日']
          const currentDate = new Date()
          currentDate.setDate(currentDate.getDate() + index)
          const weekDay = dayLabels[index] || ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][currentDate.getDay()]

          return {
            day: weekDay,
            condition: item.condition,
            icon: this.getWeatherIcon(item.condition),
            tempHigh: item.temp_high,
            tempLow: item.temp_low,
            humidity: item.humidity,
            windDir: item.wind_dir_day,
            windLevel: item.wind_level_day
          }
        })

        // 生成24小时预报（模拟数据）
        const hourlyData = this.generateHourlyForecast(todayWeather)

        this.setData({
          weeklyForecast: weeklyData,
          hourlyForecast: hourlyData,
          isLoading: false
        })
      } else {
        throw new Error('天气数据获取失败')
      }
    } catch (error) {
      console.error('获取天气数据失败:', error)
      this.setData({ isLoading: false })
      wx.showToast({
        title: '天气数据加载失败',
        icon: 'none'
      })
    }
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
      '小雨': '🌧️',
      '雨': '🌧️',
      '雪': '❄️',
      '雾': '🌫️'
    }
    return iconMap[condition] || '☀️'
  },

  // 生成24小时预报（模拟数据）
  generateHourlyForecast(todayWeather) {
    const currentHour = new Date().getHours()
    const hourlyData = []

    for (let i = 0; i < 24; i++) {
      const hour = (currentHour + i) % 24
      const isNow = i === 0

      // 模拟温度变化
      let temp = todayWeather.temp_high
      if (hour >= 6 && hour <= 14) {
        temp = todayWeather.temp_high - Math.random() * 2
      } else if (hour >= 15 && hour <= 18) {
        temp = todayWeather.temp_high
      } else {
        temp = todayWeather.temp_low + Math.random() * 3
      }

      hourlyData.push({
        time: isNow ? '现在' : `${hour.toString().padStart(2, '0')}:00`,
        icon: this.getWeatherIcon(todayWeather.condition),
        temp: Math.round(temp)
      })
    }

    return hourlyData.slice(0, 12) // 只显示12小时
  },

  // 获取温度条颜色类
  getTempBarColor(tempHigh, tempLow) {
    const avgTemp = (tempHigh + tempLow) / 2
    if (avgTemp >= 25) return 'temp-hot'
    if (avgTemp >= 15) return 'temp-warm'
    return 'temp-cool'
  }
})