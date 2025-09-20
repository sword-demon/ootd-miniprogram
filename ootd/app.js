// app.js
App({
  onLaunch() {
    // 展示本地存储能力
    const logs = wx.getStorageSync('logs') || []
    logs.unshift(Date.now())
    wx.setStorageSync('logs', logs)

    // 首次引导检查
    const onboarded = wx.getStorageSync('ootd_onboarded')
    if (!onboarded) {
      // 跳转到引导页
      wx.reLaunch({ url: '/pages/onboard/onboard' })
    }

    // 登录
    wx.login({
      success: res => {
        // 发送 res.code 到后台换取 openId, sessionKey, unionId
      }
    })
  },
  globalData: {
    userInfo: null
  }
})
