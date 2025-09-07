function responseWrapper(dataSchema) {
  return {
    type: 'object',
    properties: {
      success: { type: 'boolean' },
      code: { type: 'number' },
      message: { type: 'string' },
      data: dataSchema || { type: 'null' },
      timestamp: { type: 'string' },
    },
  }
}

module.exports = responseWrapper
