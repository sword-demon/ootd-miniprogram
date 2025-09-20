# OOTD 后端服务

## 安装依赖

```bash
cd server
npm install
```

## 环境配置

1. 复制 `.env` 文件
2. 修改 `COZE_TOKEN` 为你的实际令牌值

## 启动服务

```bash
# 开发模式
npm run dev

# 生产模式
npm start
```

## API 接口

### 获取天气信息

**GET** `/api/weather/:city`

返回指定城市的7天天气预报数据。

### 健康检查

**GET** `/health`

返回服务状态。