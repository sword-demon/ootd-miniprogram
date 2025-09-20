# 1. 请求天气 API

- 请求方式

```javascript
import { CozeAPI } from "@coze/api";

const apiClient = new CozeAPI({
  token: process.env.COZE_TOKEN,
  baseURL: "https://api.coze.cn",
});
const res = await apiClient.workflows.runs.stream({
  workflow_id: "",
  parameters: {
    city: "北京",
  },
});
```

- 返回值

```
{"code":0,"cost":"0","data":"{\"output\":[{\"condition\":\"晴\",\"humidity\":45,\"predict_date\":\"2025-03-08\",\"temp_high\":15,\"temp_low\":2,\"weather_day\":\"晴\",\"wind_dir_day\":\"南风\",\"wind_dir_night\":\"南风\",\"wind_level_day\":\"2\",\"wind_level_night\":\"2\"},{\"condition\":\"晴\",\"humidity\":45,\"predict_date\":\"2025-03-09\",\"temp_high\":16,\"temp_low\":7,\"weather_day\":\"晴\",\"wind_dir_day\":\"西南风\",\"wind_dir_night\":\"西南风\",\"wind_level_day\":\"3\",\"wind_level_night\":\"3\"},{\"condition\":\"多云\",\"humidity\":47,\"predict_date\":\"2025-03-10\",\"temp_high\":17,\"temp_low\":7,\"weather_day\":\"多云\",\"wind_dir_day\":\"西南风\",\"wind_dir_night\":\"南风\",\"wind_level_day\":\"2\",\"wind_level_night\":\"2\"},{\"condition\":\"多云\",\"humidity\":49,\"predict_date\":\"2025-03-11\",\"temp_high\":15,\"temp_low\":3,\"weather_day\":\"多云\",\"wind_dir_day\":\"西南风\",\"wind_dir_night\":\"西北风\",\"wind_level_day\":\"2\",\"wind_level_night\":\"2\"},{\"condition\":\"晴\",\"humidity\":14,\"predict_date\":\"2025-03-12\",\"temp_high\":16,\"temp_low\":2,\"weather_day\":\"晴\",\"wind_dir_day\":\"西北风\",\"wind_dir_night\":\"北风\",\"wind_level_day\":\"3\",\"wind_level_night\":\"2\"},{\"condition\":\"多云\",\"humidity\":20,\"predict_date\":\"2025-03-13\",\"temp_high\":14,\"temp_low\":3,\"weather_day\":\"多云\",\"wind_dir_day\":\"东南风\",\"wind_dir_night\":\"东南风\",\"wind_level_day\":\"2\",\"wind_level_night\":\"2\"},{\"condition\":\"多云\",\"humidity\":37,\"predict_date\":\"2025-03-14\",\"temp_high\":11,\"temp_low\":2,\"weather_day\":\"多云\",\"wind_dir_day\":\"东南风\",\"wind_dir_night\":\"东北风\",\"wind_level_day\":\"2\",\"wind_level_night\":\"2\"}]}","debug_url":"https://www.coze.cn/work_flow?execute_id=7479340235975245859&space_id=7331593697773010979&workflow_id=7478968315801763859&execute_mode=2","msg":"Success","token":0}
```

# 2. 生成 OOTD

- 请求方式：

```
// Our official coze sdk for JavaScript [coze-js](https://github.com/coze-dev/coze-js)
import { CozeAPI } from '@coze/api';

const apiClient = new CozeAPI({
  token: 'pat_1OothP02BM95kEFg6ShHmdA0w2NT9VjcejY8txb3uRCxlwlliSBJF8OFYgJSE0Ob',
  baseURL: 'https://api.coze.cn'
});
const res = await apiClient.workflows.runs.stream({
  workflow_id: '',
  parameters: {
  "city": "北京",
  "gender": "男",
  "personalTrait": "我是一个呆呆的程序员，但很帅气",
  "selectedStyle": "日系",
  "weather": {
    "condition": "多云",
    "humidity": 37,
    "predict_date": "2025-03-14",
    "temp_high": 11,
    "temp_low": 2,
    "weather_day": "多云",
    "wind_dir_day": "东南风",
    "wind_dir_night": "东北风",
    "wind_level_day": "2",
    "wind_level_night": "2"
  }
},
})
```

- 返回值：

```
{"code":0,"cost":"0","data":"{\"advice\":\"北京今日多云，气温2 - 11℃。日系风格的话，可以上身着淡蓝色的长袖衬衫，内搭白色棉质T恤，下身搭配深灰色的直筒休闲裤。鞋子选择米白色的低帮板鞋。再配上一条浅棕色的皮带作为点缀。整体颜色清新淡雅，风格休闲舒适，很符合日系穿搭的简约随性，也适合呆呆又帅气的程序员形象。\",\"files\":[{\"data\":\"https://s.coze.cn/t/SkJKEvWrfyE/\",\"msg\":\"success\"},{\"data\":\"https://s.coze.cn/t/PpueU5MRrSQ/\",\"msg\":\"success\"},{\"data\":\"https://s.coze.cn/t/XFP_8E7LZlo/\",\"msg\":\"success\"}]}","debug_url":"https://www.coze.cn/work_flow?execute_id=7479341443035955210&space_id=7331593697773010979&workflow_id=7479313786055786530&execute_mode=2","msg":"Success","token":2559}
```
