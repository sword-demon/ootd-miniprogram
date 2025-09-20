// pages/profile/profile.js
const defaultAvatarUrl = 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0'

Page({
  data: {
    userInfo: {
      avatarUrl: defaultAvatarUrl,
      nickName: '小米',
    },
    city: '北京·海淀区',
    gender: '女生',
    version: '1.0.0',
    region: ['北京市','北京市','海淀区'],

    // 弹窗开关
    showCityModal: false,
    showGenderModal: false,

    // 选项
    cityOptions: [
      '北京·海淀区',
      '上海·浦东新区',
      '广州·天河区',
      '深圳·南山区',
      '杭州·西湖区'
    ]
  },
  onShow() {
    try {
      const info = wx.getStorageSync('ootd_user_info')
      if (info) {
        const { city, gender } = info
        if (city) {
          this.setData({ city })
          // 根据城市信息设置region
          this.setCityToRegion(city)
        }
        if (gender) this.setData({ gender })
      }
    } catch (e) {}
  },

  // 根据城市信息设置region
  setCityToRegion(city) {
    // 解析城市信息，例如 "北京·海淀区" -> ["北京市", "北京市", "海淀区"]
    if (city.includes('·')) {
      const [cityPart, districtPart] = city.split('·')

      // 处理直辖市
      const municipalities = {
        '北京': ['北京市', '北京市'],
        '上海': ['上海市', '上海市'],
        '天津': ['天津市', '天津市'],
        '重庆': ['重庆市', '重庆市']
      }

      if (municipalities[cityPart]) {
        const [province, cityName] = municipalities[cityPart]
        this.setData({
          region: [province, cityName, districtPart]
        })
      } else {
        // 处理其他城市（需要更多的映射逻辑，这里提供一些常见的）
        const cityMapping = {
          '广州': ['广东省', '广州市'],
          '深圳': ['广东省', '深圳市'],
          '杭州': ['浙江省', '杭州市'],
          '成都': ['四川省', '成都市'],
          '武汉': ['湖北省', '武汉市'],
          '西安': ['陕西省', '西安市']
        }

        if (cityMapping[cityPart]) {
          const [province, cityName] = cityMapping[cityPart]
          this.setData({
            region: [province, cityName, districtPart]
          })
        } else {
          // 如果无法映射，保持默认值
          this.setData({
            region: ['北京市', '北京市', '海淀区']
          })
        }
      }
    }
  },

  // 打开/关闭弹窗
  openCityModal() { this.setData({ showCityModal: true }) },
  closeCityModal() { this.setData({ showCityModal: false }) },
  openGenderModal() { this.setData({ showGenderModal: true }) },
  closeGenderModal() { this.setData({ showGenderModal: false }) },

  // 选择城市
  selectCity(e) {
    const city = e.currentTarget.dataset.city
    this.setData({ city })
    setTimeout(() => this.closeCityModal(), 200)
    this.saveUserInfo()
  },

  // 三级联动选择城市
  onRegionChange(e) {
    const region = e.detail.value || []
    const city = this.formatRegion(region)
    this.setData({ region, city })
    setTimeout(() => this.closeCityModal(), 200)
    this.saveUserInfo()
  },

  formatRegion(region) {
    if (!region || !region.length) return ''
    const [prov, city, district] = region
    // 直辖市：北京/上海/天津/重庆
    const municipalities = ['北京市','上海市','天津市','重庆市']
    if (municipalities.includes(prov)) {
      return `${prov.replace('市', '')}·${district}`
    }
    // 常规 省·市
    return `${city}·${district}`
  },

  // 保存用户信息到本地存储
  saveUserInfo() {
    try {
      const { city, gender } = this.data
      wx.setStorageSync('ootd_user_info', { city, gender })
    } catch (e) {}
  },

  // 选择性别
  selectGender(e) {
    const gender = e.currentTarget.dataset.gender
    this.setData({ gender })
    setTimeout(() => this.closeGenderModal(), 200)
    this.saveUserInfo()
  },

  // 其他动作
  openFavorites() {
    wx.showToast({ title: '打开我的收藏', icon: 'none' })
  },
  onShare() {
    wx.showModal({
      title: '分享小程序',
      content: '1. 点击右上角 "..." 按钮\n2. 选择 "转发" 或 "分享给朋友"\n3. 可以分享到微信好友或群聊\n4. 推荐给更多朋友使用OOTD',
      confirmText: '我知道了',
      showCancel: false,
      success: (res) => {
        if (res.confirm) {
          console.log('用户已了解分享方法')
        }
      }
    })
  },
  openAbout() {
    wx.showModal({
      title: 'OOTD 天气穿搭助手',
      content: `当前版本：${this.data.version}`,
      confirmText: '确定',
      showCancel: false
    })
  },

  // 阻止事件冒泡
  noop() {}
})
