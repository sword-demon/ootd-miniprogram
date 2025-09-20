const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { CozeAPI } = require('@coze/api');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());

// 初始化 Coze API 客户端
const apiClient = new CozeAPI({
  token: process.env.COZE_TOKEN,
  baseURL: 'https://api.coze.cn',
});

// 添加API测试端点
app.get('/api/test-coze', async (req, res) => {
  try {
    console.log('Testing Coze API connection...');
    console.log('Token:', process.env.COZE_TOKEN ? 'Token is set' : 'Token is missing');

    // 尝试简单的API调用来测试认证
    const testResult = await apiClient.workflows.runs.create({
      workflow_id: '7546446846420910095',
      parameters: {
        city: '北京',
      },
    });

    console.log('Test result:', testResult);

    res.json({
      success: true,
      message: 'API connection successful',
      data: testResult
    });
  } catch (error) {
    console.error('Test API Error:', error);

    res.json({
      success: false,
      message: 'API connection failed',
      error: {
        status: error.status,
        message: error.message,
        code: error.code
      }
    });
  }
});

// 天气API路由
app.get('/api/weather/:city', async (req, res) => {
  const { city } = req.params;

  try {
    // 清理城市名称，只保留主要城市名
    const cleanCity = cleanCityName(city);
    console.log(`Requesting weather for city: ${city} -> cleaned: ${cleanCity}`);

    // 检查token配置
    if (!process.env.COZE_TOKEN) {
      console.error('COZE_TOKEN not configured');
      return res.json(getMockWeatherData(cleanCity));
    }

    const weatherResult = await apiClient.workflows.runs.stream({
      workflow_id: '7546446846420910095',
      parameters: {
        city: cleanCity,
      },
    });

    console.log('Starting to collect stream data...');

    // 收集流式响应
    let responseData = '';
    let messageCount = 0;

    for await (const chunk of weatherResult) {
      console.log('Received chunk:', chunk);

      if (chunk.event === 'Message' && chunk.data && chunk.data.content) {
        // 数据在Message事件的data.content中
        responseData = chunk.data.content;
        messageCount++;
        console.log('Found weather data in Message event');
        break; // 找到数据就退出循环
      } else if (chunk.event === 'Done') {
        console.log('Stream completed');
        break;
      }
    }

    console.log(`Collected ${messageCount} message chunks, total data length: ${responseData.length}`);

    if (!responseData) {
      throw new Error('未收到有效响应数据');
    }

    // 解析响应数据 - 数据已经是JSON格式
    let weatherInfo;
    try {
      weatherInfo = JSON.parse(responseData);
    } catch (parseError) {
      console.error('JSON Parse Error:', parseError);
      console.error('Raw response data:', responseData);
      throw new Error('响应数据格式错误');
    }

    console.log('Parsed weather info:', weatherInfo);

    // 检查output数据
    if (weatherInfo && weatherInfo.output && Array.isArray(weatherInfo.output) && weatherInfo.output.length > 0) {
      res.json({
        success: true,
        data: weatherInfo.output
      });
    } else {
      console.error('No valid output data found:', weatherInfo);
      console.log('Falling back to mock data due to invalid output');
      res.json(getMockWeatherData(cleanCity));
    }
  } catch (error) {
    console.error('Weather API Error:', error);
    console.error('Error details:', error.message, error.stack);

    // 如果API调用失败，返回模拟数据
    console.log('Falling back to mock data due to API error');
    res.json(getMockWeatherData(cleanCityName(city)));
  }
});

// 清理城市名称
function cleanCityName(cityName) {
  if (!cityName) return '北京';

  let cleanName = cityName.trim();

  // 主要城市名称映射表（优先匹配）
  const majorCities = [
    '北京', '上海', '天津', '重庆', '广州', '深圳', '杭州', '南京', '苏州', '成都',
    '武汉', '西安', '郑州', '长沙', '青岛', '大连', '宁波', '厦门', '福州', '济南',
    '沈阳', '长春', '哈尔滨', '石家庄', '太原', '呼和浩特', '兰州', '西宁', '银川',
    '乌鲁木齐', '拉萨', '昆明', '贵阳', '南宁', '海口', '南昌', '合肥', '台北'
  ];

  // 首先检查是否包含主要城市名
  for (const city of majorCities) {
    if (cleanName.includes(city)) {
      console.log(`City name cleaned: "${cityName}" -> "${city}"`);
      return city;
    }
  }

  // 如果没有匹配到主要城市，使用模式匹配
  const cityPatterns = [
    /^(.+?)[·•].*/,         // 例：杭州·西湖区 -> 杭州, 上海·浦东新区 -> 上海
    /^(.+?)[市]/,           // 例：北京市 -> 北京
    /^(.+?)[区县]/,         // 例：海淀区 -> 海淀
  ];

  for (const pattern of cityPatterns) {
    const match = cleanName.match(pattern);
    if (match) {
      cleanName = match[1];
      break;
    }
  }

  // 进一步清理后缀
  cleanName = cleanName.replace(/[区县市]$/, '');

  console.log(`City name cleaned: "${cityName}" -> "${cleanName}"`);
  return cleanName || '北京';
}

// 生成模拟天气数据
function getMockWeatherData(city) {
  const conditions = ['晴', '多云', '小雨', '阴'];
  const mockData = [];

  for (let i = 0; i < 7; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);

    mockData.push({
      condition: conditions[i % conditions.length],
      humidity: 45 + Math.floor(Math.random() * 30),
      predict_date: date.toISOString().split('T')[0],
      temp_high: 20 + Math.floor(Math.random() * 10),
      temp_low: 10 + Math.floor(Math.random() * 8),
      weather_day: conditions[i % conditions.length],
      wind_dir_day: '南风',
      wind_dir_night: '南风',
      wind_level_day: String(1 + Math.floor(Math.random() * 3)),
      wind_level_night: String(1 + Math.floor(Math.random() * 3))
    });
  }

  return {
    success: true,
    data: mockData,
    mock: true
  };
}

// OOTD生成API路由
app.post('/api/ootd/generate', async (req, res) => {
  try {
    const { city, gender, personalTrait, selectedStyle, weather } = req.body;

    // 清理城市名称
    const cleanCity = cleanCityName(city);
    console.log(`Generating OOTD for:`, { city: `${city} -> ${cleanCity}`, gender, personalTrait, selectedStyle });

    // 检查token配置
    if (!process.env.COZE_TOKEN) {
      console.error('COZE_TOKEN not configured');
      return res.json(getMockOOTDData(cleanCity, gender, selectedStyle));
    }

    // 验证必需参数
    if (!city || !gender || !selectedStyle || !weather) {
      return res.status(400).json({
        success: false,
        message: '缺少必需参数：city, gender, selectedStyle, weather'
      });
    }

    const ootdResult = await apiClient.workflows.runs.stream({
      workflow_id: '7546469610624794664',
      parameters: {
        city: cleanCity,  // 使用清理后的城市名
        gender: gender,
        personalTrait: personalTrait || `我是一个${gender === '男' ? '帅气' : '可爱'}的人`,
        selectedStyle: selectedStyle,
        weather: weather
      },
    });

    console.log('Starting to collect OOTD stream data...');

    // 收集流式响应
    let responseData = '';
    let messageCount = 0;

    for await (const chunk of ootdResult) {
      console.log('Received OOTD chunk:', chunk);

      if (chunk.event === 'Message' && chunk.data && chunk.data.content) {
        // 数据在Message事件的data.content中
        responseData = chunk.data.content;
        messageCount++;
        console.log('Found OOTD data in Message event');
        break; // 找到数据就退出循环
      } else if (chunk.event === 'Done') {
        console.log('OOTD stream completed');
        break;
      }
    }

    console.log(`Collected ${messageCount} OOTD message chunks, total data length: ${responseData.length}`);

    if (!responseData) {
      throw new Error('未收到有效OOTD响应数据');
    }

    // 解析响应数据
    let ootdInfo;
    try {
      ootdInfo = JSON.parse(responseData);
    } catch (parseError) {
      console.error('OOTD JSON Parse Error:', parseError);
      console.error('Raw OOTD response data:', responseData);
      throw new Error('OOTD响应数据格式错误');
    }

    console.log('Parsed OOTD info:', ootdInfo);

    // 检查数据格式并转换图片格式
    if (ootdInfo && (ootdInfo.advice || ootdInfo.output)) {
      // 将 output 中的图片URL转换为前端期待的格式
      const processedFiles = ootdInfo.output ? ootdInfo.output.map(url => ({
        data: url,
        msg: 'success'
      })) : [];

      res.json({
        success: true,
        data: {
          advice: ootdInfo.advice || '为您推荐了精美的搭配方案',
          files: processedFiles,
          parameters: { city: cleanCity, gender, personalTrait, selectedStyle }
        }
      });
    } else {
      console.error('No OOTD data found:', ootdInfo);
      console.log('Falling back to mock OOTD data due to invalid output');
      res.json(getMockOOTDData(cleanCity, gender, selectedStyle));
    }
  } catch (error) {
    console.error('OOTD API Error:', error);
    console.error('Error details:', error.message, error.stack);

    // 如果API调用失败，返回模拟数据
    console.log('Falling back to mock OOTD data due to API error');
    const cleanCity = cleanCityName(req.body.city);
    res.json(getMockOOTDData(cleanCity, req.body.gender, req.body.selectedStyle));
  }
});

// 生成模拟OOTD数据
function getMockOOTDData(city, gender, selectedStyle) {
  const mockAdvice = `根据${city}今日天气，为您推荐${selectedStyle}风格搭配：${gender === '男' ? '建议选择简约休闲的搭配，上身可选择纯色T恤，下身搭配牛仔裤或休闲裤' : '建议选择优雅时尚的搭配，可以选择连衣裙或上衣配半身裙的组合'}。`;

  return {
    success: true,
    data: {
      advice: mockAdvice,
      files: [
        { data: 'https://example.com/mock1.jpg', msg: 'success' },
        { data: 'https://example.com/mock2.jpg', msg: 'success' },
        { data: 'https://example.com/mock3.jpg', msg: 'success' }
      ],
      parameters: { city, gender, selectedStyle }
    },
    mock: true
  };
}

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});