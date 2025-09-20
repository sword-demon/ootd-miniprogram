// pages/onboard/onboard.js
Page({
  data: {
    currentStep: 1,
    city: '',
    gender: '',
    description: '',
    region: ['北京市','北京市','海淀区'],
    styleTags: [
      { name: '简约风格', selected: false },
      { name: '时尚潮流', selected: false },
      { name: '舒适休闲', selected: false },
      { name: '优雅知性', selected: false },
      { name: '活力运动', selected: false }
    ],
    cityOptions: [
      '北京·海淀区',
      '上海·浦东新区',
      '广州·天河区',
      '深圳·南山区',
      '杭州·西湖区',
      '成都·武侯区'
    ],
    nextText: '开始体验',
    canProceed: true,
    showFinish: false
  },

  onShow() {
    this.updateButtons()
  },

  updateButtons() {
    const { currentStep, city, gender } = this.data
    let canProceed = true
    if (currentStep === 2 && !city) canProceed = false
    if (currentStep === 3 && !gender) canProceed = false

    let nextText = '下一步'
    if (currentStep === 1) nextText = '开始体验'
    if (currentStep === 4) nextText = '完成设置'

    this.setData({ canProceed, nextText })
  },

  prevStep() {
    const { currentStep } = this.data
    if (currentStep > 1) {
      this.setData({ currentStep: currentStep - 1 }, () => this.updateButtons())
    }
  },

  nextStep() {
    const { currentStep } = this.data
    if (currentStep < 4) {
      const next = currentStep + 1
      this.setData({ currentStep: next }, () => this.updateButtons())
    } else {
      this.completeOnboarding()
    }
  },

  selectCity(e) {
    const city = e.currentTarget.dataset.city
    this.setData({ city }, () => this.updateButtons())
  },

  selectGender(e) {
    const gender = e.currentTarget.dataset.gender
    this.setData({ gender }, () => this.updateButtons())
  },

  onDescInput(e) {
    this.setData({ description: e.detail.value })
  },

  toggleTag(e) {
    const index = e.currentTarget.dataset.index
    const key = `styleTags[${index}].selected`
    const currentSelected = this.data.styleTags[index].selected
    this.setData({ [key]: !currentSelected })

    // 自动更新个人描述
    this.updateDescription()
  },

  updateDescription() {
    const selectedTags = this.data.styleTags.filter(t => t.selected).map(t => t.name)
    let description = ''

    // 根据选择的标签生成描述
    if (selectedTags.length > 0) {
      description = `我的穿搭风格偏向${selectedTags.join('、')}，希望每天的搭配都能体现个人特色。`
    } else {
      description = ''
    }

    this.setData({ description })
  },

  onRegionChange(e) {
    const region = e.detail.value || []
    const city = this.formatRegion(region)
    this.setData({ region, city }, () => this.updateButtons())
  },

  

  formatRegion(region) {
    if (!region || !region.length) return ''
    const [prov, city, district] = region
    // 直辖市：北京/上海/天津/重庆
    const municipalities = ['北京市','上海市','天津市','重庆市']
    if (municipalities.includes(prov)) {
      return `${prov}·${district}`
    }
    // 常规 省·市
    return `${prov}·${city}`
  },

  completeOnboarding() {
    const { city, gender, description, styleTags } = this.data
    const selectedTags = styleTags.filter(t => t.selected).map(t => t.name)
    const userInfo = { city, gender, description, tags: selectedTags }

    try {
      wx.setStorageSync('ootd_user_info', userInfo)
      wx.setStorageSync('ootd_onboarded', true)
    } catch (e) {}

    this.setData({ showFinish: true })
    setTimeout(() => {
      // 跳转到首页 tab
      wx.switchTab({ url: '/pages/index/index' })
    }, 1500)
  }
})
