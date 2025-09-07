const responseWrapper = require('../utils/responseWrapper')

module.exports = {
  weather: {
    tags: ['Public'],
    summary: '获取天气信息（C端）',
    querystring: {
      type: 'object',
      properties: {
        city: {
          type: 'string',
          default: 'Beijing',
          description: '城市名称',
        },
      },
    },
    response: {
      200: responseWrapper({
        type: 'object',
        properties: {
          city: { type: 'string' },
          temperature: { type: 'number' },
          condition: { type: 'string' },
          humidity: { type: 'number' },
          timestamp: { type: 'string' },
        },
      }),
    },
  },
}
