Component({
  properties: {
    visible: {
      type: Boolean,
      value: false
    },
    city: {
      type: String,
      value: ''
    },
    gender: {
      type: String,
      value: ''
    },
    personalTrait: {
      type: String,
      value: ''
    },
    selectedStyle: {
      type: String,
      value: ''
    },
    weather: {
      type: Object,
      value: {}
    }
  },

  data: {
    isLoading: false,
    ootdResult: null,
    error: null,
    showImageCarousel: false,
    currentImageIndex: 0,
    imageUrls: []
  },

  observers: {
    'visible': function(visible) {
      console.log('OOTD Popup observer triggered:', {
        visible,
        city: this.properties.city,
        gender: this.properties.gender,
        personalTrait: this.properties.personalTrait,
        selectedStyle: this.properties.selectedStyle,
        weather: this.properties.weather
      })

      if (visible && this.properties.city && this.properties.weather &&
          typeof this.properties.weather === 'object' &&
          Object.keys(this.properties.weather).length > 0) {
        console.log('All conditions met, calling generateOOTD()')
        this.generateOOTD()
      } else {
        console.log('Conditions not met for generateOOTD:', {
          visible,
          hasCity: !!this.properties.city,
          hasWeather: !!this.properties.weather,
          weatherType: typeof this.properties.weather,
          weatherKeys: this.properties.weather ? Object.keys(this.properties.weather).length : 0
        })
      }
    }
  },

  methods: {
    // 生成OOTD
    async generateOOTD() {
      try {
        this.setData({
          isLoading: true,
          ootdResult: null,
          error: null
        })

        const requestData = {
          city: this.properties.city,
          gender: this.properties.gender,
          personalTrait: this.properties.personalTrait,
          selectedStyle: this.properties.selectedStyle,
          weather: this.properties.weather
        }

        console.log('Requesting OOTD with data:', requestData)

        const res = await this.requestOOTDAPI(requestData)

        if (res.success && res.data) {
          console.log('OOTD生成成功，设置结果数据:', res.data)
          this.setData({
            ootdResult: res.data,
            isLoading: false
          })
          console.log('设置后的ootdResult:', this.data.ootdResult)
        } else {
          throw new Error(res.message || 'OOTD生成失败')
        }
      } catch (error) {
        console.error('Generate OOTD error:', error)
        this.setData({
          error: error.message || '生成失败，请重试',
          isLoading: false
        })
      }
    },

    // 请求OOTD API
    requestOOTDAPI(data) {
      return new Promise((resolve, reject) => {
        wx.request({
          url: 'http://localhost:3000/api/ootd/generate',
          method: 'POST',
          header: {
            'Content-Type': 'application/json'
          },
          data: data,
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

    // 关闭弹窗
    onClose() {
      console.log('关闭OOTD弹窗')
      this.triggerEvent('close')
    },

    // 重新生成
    onRegenerate() {
      this.generateOOTD()
    },

    // 查看搭配详情
    onViewDetail() {
      if (this.data.ootdResult) {
        this.triggerEvent('viewDetail', this.data.ootdResult)
      }
    },

    // 防止滚动穿透
    onTouchMove() {
      return false
    },

    // 图片点击事件
    onImageTap(e) {
      const index = e.currentTarget.dataset.index
      console.log('点击图片索引:', index)
      console.log('当前ootdResult:', this.data.ootdResult)

      if (!this.data.ootdResult || !this.data.ootdResult.files) {
        console.error('ootdResult或files为空')
        return
      }

      // 获取所有有效的图片URL
      const imageUrls = this.data.ootdResult.files
        .filter(file => file.msg === 'success')
        .map(file => file.data)

      console.log('提取的图片URLs:', imageUrls)

      if (imageUrls.length === 0) {
        console.error('没有有效的图片URL')
        return
      }

      console.log('设置轮播数据:', {
        showImageCarousel: true,
        currentImageIndex: index,
        imageUrls: imageUrls
      })

      this.setData({
        showImageCarousel: true,
        currentImageIndex: index,
        imageUrls: imageUrls
      })

      console.log('轮播数据设置后:', this.data.showImageCarousel)
    },

    // 关闭图片轮播
    onCloseImageCarousel() {
      console.log('关闭图片轮播')
      this.setData({
        showImageCarousel: false,
        currentImageIndex: 0,
        imageUrls: []
      })
    },

    // 轮播图切换事件
    onSwiperChange(e) {
      console.log('轮播图切换到索引:', e.detail.current)
      this.setData({
        currentImageIndex: e.detail.current
      })
    }
  }
})