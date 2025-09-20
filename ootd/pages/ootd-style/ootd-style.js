Page({
  data: {
    // 天气数据
    weatherData: {
      temperature: 22,
      description: '多云转晴',
      condition: '多云'
    },
    // 当前选择的性别
    selectedGender: 'female', // 'female' 或 'male'
    // 当前选择的风格
    selectedStyle: '',
    // 用户信息
    userInfo: {},
    // OOTD弹窗显示状态
    showOOTDPopup: false,
    // 今日天气数据（用于OOTD生成）
    todayWeatherForOOTD: {},
    // 女生风格选项
    femaleStyles: [
      { style: '甜酷风', icon: '💗', color: 'pink' },
      { style: '温柔风', icon: '🍃', color: 'green' },
      { style: '学院风', icon: '🎓', color: 'blue' },
      { style: '韩系简约风', icon: '⭐', color: 'yellow' },
      { style: '设计师品牌风', icon: '💎', color: 'purple' },
      { style: '复古文艺风', icon: '📷', color: 'amber' },
      { style: '小香风', icon: '👑', color: 'rose' },
      { style: '森女系', icon: '🌲', color: 'green' },
      { style: '运动休闲风', icon: '🏃', color: 'orange' },
      { style: 'Y2K风', icon: '⚡', color: 'cyan' }
    ],
    // 男生风格选项
    maleStyles: [
      { style: '运动休闲风', icon: '🏃', color: 'orange' },
      { style: '商务精英风', icon: '💼', color: 'gray' },
      { style: '日系潮流风', icon: '☯️', color: 'red' },
      { style: '韩系简约风', icon: '⭐', color: 'yellow' },
      { style: '学院风', icon: '🎓', color: 'blue' },
      { style: '街头嘻哈风', icon: '🎵', color: 'purple' },
      { style: '户外机能风', icon: '⛰️', color: 'green' },
      { style: '复古文艺风', icon: '📷', color: 'amber' },
      { style: '极简主义风', icon: '⚪', color: 'gray' },
      { style: '工装风', icon: '⛑️', color: 'yellow' }
    ]
  },

  onLoad(options) {
    this.loadUserInfo()
    this.loadWeatherData()
    // 初始化天气数据
    this.updateTodayWeatherForOOTD()
  },

  // 加载用户信息
  loadUserInfo() {
    try {
      const info = wx.getStorageSync('ootd_user_info')
      if (info) {
        this.setData({
          userInfo: info,
          selectedGender: info.gender === '女生' ? 'female' : 'male'
        })

        // 如果用户有风格偏好，设置默认选择
        if (info.tags && info.tags.length > 0) {
          const currentStyles = this.data.selectedGender === 'female' ? this.data.femaleStyles : this.data.maleStyles
          const matchedStyle = currentStyles.find(s => info.tags.includes(s.style))
          if (matchedStyle) {
            this.setData({ selectedStyle: matchedStyle.style })
          }
        }
      }
    } catch (e) {
      console.error('读取用户信息失败:', e)
    }
  },

  // 加载天气数据
  async loadWeatherData() {
    try {
      const userInfo = wx.getStorageSync('ootd_user_info')
      const city = userInfo?.city || '北京'

      const res = await this.requestWeatherAPI(city)

      if (res.success && res.data && res.data.length > 0) {
        const todayWeather = res.data[0]
        this.setData({
          weatherData: {
            temperature: todayWeather.temp_high,
            description: todayWeather.condition,
            condition: todayWeather.condition
          }
        })

        // 同时设置用于OOTD生成的天气数据
        this.updateTodayWeatherForOOTD()
      }
    } catch (error) {
      console.error('获取天气数据失败:', error)
      // 即使获取失败，也要设置默认的天气数据
      this.updateTodayWeatherForOOTD()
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

  // 性别选择
  onGenderSelect(e) {
    const gender = e.currentTarget.dataset.gender
    this.setData({
      selectedGender: gender,
      selectedStyle: '' // 重置风格选择
    })
  },

  // 风格选择
  onStyleSelect(e) {
    const style = e.currentTarget.dataset.style
    this.setData({
      selectedStyle: style
    })
  },

  // 生成OOTD
  onGenerateOOTD() {
    if (!this.data.selectedStyle) {
      wx.showToast({
        title: '请先选择穿搭风格',
        icon: 'none'
      })
      return
    }

    // 检查用户信息
    if (!this.data.userInfo.city || !this.data.userInfo.gender) {
      wx.showModal({
        title: '提示',
        content: '请先完成个人信息设置',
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

    // 显示OOTD弹窗
    this.setData({
      showOOTDPopup: true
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

    // 关闭弹窗
    this.setData({
      showOOTDPopup: false
    })
  },

  // 获取今日天气数据（用于OOTD生成）
  getTodayWeatherForOOTD() {
    return this.data.todayWeatherForOOTD
  },

  // 更新今日天气数据（用于OOTD生成）
  updateTodayWeatherForOOTD() {
    const weatherForOOTD = {
      condition: this.data.weatherData.condition,
      humidity: 65, // 模拟湿度
      predict_date: new Date().toISOString().split('T')[0],
      temp_high: this.data.weatherData.temperature,
      temp_low: this.data.weatherData.temperature - 5,
      weather_day: this.data.weatherData.condition,
      wind_dir_day: '南风',
      wind_dir_night: '南风',
      wind_level_day: '2',
      wind_level_night: '2'
    }

    console.log('Updating weather for OOTD:', weatherForOOTD)

    this.setData({
      todayWeatherForOOTD: weatherForOOTD
    })
  },

  // 获取当前风格列表
  getCurrentStyles() {
    return this.data.selectedGender === 'female' ? this.data.femaleStyles : this.data.maleStyles
  },

  // 返回上一页
  onBack() {
    wx.navigateBack()
  }
})