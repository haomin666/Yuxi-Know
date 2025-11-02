import { apiGet, apiPost, apiDelete, apiPut, apiAdminGet, apiAdminPost } from './base'
import { useUserStore } from '@/stores/user'

/**
 * 智能体API模块
 * 包含智能体管理、聊天、配置等功能
 * 权限要求: 任何已登录用户（普通用户、管理员、超级管理员）
 */



// =============================================================================
// === 智能体聊天分组 ===
// =============================================================================

export const agentApi = {
  /**
   * 发送聊天消息到指定智能体（流式响应）
   * @param {string} agentId - 智能体ID
   * @param {Object} data - 聊天数据
   * @param {File} imageFile - (可选) 图片文件
   * @returns {Promise} - 聊天响应流
   */
  sendAgentMessage: (agentId, data, imageFile = null) => {
    // --- 修改开始 ---
    const formData = new FormData();

    // 将 data 中的对象转换为字符串并添加到 FormData
    formData.append('query', data.query || '');
    formData.append('config', JSON.stringify(data.config || {}));
    formData.append('meta', JSON.stringify(data.meta || {}));

    if (imageFile) {
      formData.append('file', imageFile);
    }

    return fetch(`/api/chat/agent/${agentId}`, {
      method: 'POST',
      headers: {
        // 注意：当使用 FormData 时，浏览器会自动设置 Content-Type 为 multipart/form-data
        // 并包含正确的 boundary，所以我们不需要手动设置 'Content-Type'。
        ...useUserStore().getAuthHeaders()
      },
      body: formData // 直接发送 FormData 对象
    });
    // --- 修改结束 ---
  },

  /**
   * 上传聊天图片并进行OCR识别
   * @param {File} imageFile - 图片文件
   * @returns {Promise<Object>} - 包含识别文本的对象
   */
  ocrChatImage: (imageFile) => {
    const formData = new FormData();
    formData.append('file', imageFile);

    // 注意：这里需要一个特殊的 post 方法来处理 FormData
    // 我们需要修改 base.js 或者在这里直接使用 fetch
    const userStore = useUserStore();
    return fetch('/api/chat/ocr_image', {
      method: 'POST',
      headers: {
        ...userStore.getAuthHeaders()
      },
      body: formData
    }).then(response => {
      if (!response.ok) {
        return response.json().then(err => { throw new Error(err.detail || '图片识别失败') });
      }
      return response.json();
    });
  },

  /**
   * 简单聊天调用（非流式）
   * @param {string} query - 查询内容
   * @returns {Promise} - 聊天响应
   */
  simpleCall: (query) => apiPost('/api/chat/call', { query }),

  /**
   * 获取默认智能体
   * @returns {Promise} - 默认智能体信息
   */
  getDefaultAgent: () => apiGet('/api/chat/default_agent'),

  /**
   * 获取智能体列表
   * @returns {Promise} - 智能体列表
   */
  getAgents: () => apiGet('/api/chat/agent'),

  /**
   * 获取单个智能体详情
   * @param {string} agentId - 智能体ID
   * @returns {Promise} - 智能体详情
   */
  getAgentDetail: (agentId) => apiGet(`/api/chat/agent/${agentId}`),

  /**
   * 获取智能体历史消息
   * @param {string} agentId - 智能体ID
   * @param {string} threadId - 会话ID
   * @returns {Promise} - 历史消息
   */
  getAgentHistory: (agentId, threadId) => apiGet(`/api/chat/agent/${agentId}/history?thread_id=${threadId}`),

  /**
   * 获取模型提供商的模型列表
   * @param {string} provider - 模型提供商
   * @returns {Promise} - 模型列表
   */
  getProviderModels: (provider) => apiGet(`/api/chat/models?model_provider=${provider}`),

  /**
   * 更新模型提供商的模型列表
   * @param {string} provider - 模型提供商
   * @param {Array} models - 选中的模型列表
   * @returns {Promise} - 更新结果
   */
  updateProviderModels: (provider, models) => apiPost(`/api/chat/models/update?model_provider=${provider}`, models),

  /**
   * 获取智能体配置
   * @param {string} agentName - 智能体名称
   * @returns {Promise} - 智能体配置
   */
  getAgentConfig: async (agentName) => {
    return apiAdminGet(`/api/chat/agent/${agentName}/config`)
  },

  /**
   * 保存智能体配置
   * @param {string} agentName - 智能体名称
   * @param {Object} config - 配置对象
   * @returns {Promise} - 保存结果
   */
  saveAgentConfig: async (agentName, config) => {
    return apiAdminPost(`/api/chat/agent/${agentName}/config`, config)
  },

  /**
   * 设置默认智能体
   * @param {string} agentId - 智能体ID
   * @returns {Promise} - 设置结果
   */
  setDefaultAgent: async (agentId) => {
    return apiAdminPost('/api/chat/set_default_agent', { agent_id: agentId })
  },

  /**
   * 获取所有可用工具的信息
   * @returns {Promise} - 工具信息列表
   */
  getTools: (agentId) => apiGet(`/api/chat/tools?agent_id=${agentId}`)
}


// =============================================================================
// === 对话线程分组 ===
// =============================================================================

export const threadApi = {
  /**
   * 获取对话线程列表
   * @param {string} agentId - 智能体ID
   * @returns {Promise} - 对话线程列表
   */
  getThreads: (agentId) => {
    const url = `/api/chat/threads?agent_id=${agentId}`;
    return apiGet(url);
  },

  /**
   * 创建新对话线程
   * @param {string} agentId - 智能体ID
   * @param {string} title - 对话标题
   * @param {Object} metadata - 元数据
   * @returns {Promise} - 创建结果
   */
  createThread: (agentId, title, metadata) => apiPost('/api/chat/thread', {
    agent_id: agentId,
    title: title || '新的对话',
    metadata: metadata || {}
  }),

  /**
   * 更新对话线程
   * @param {string} threadId - 对话线程ID
   * @param {string} title - 对话标题
   * @param {string} description - 对话描述
   * @returns {Promise} - 更新结果
   */
  updateThread: (threadId, title, description) => apiPut(`/api/chat/thread/${threadId}`, {
    title,
    description
  }),

  /**
   * 删除对话线程
   * @param {string} threadId - 对话线程ID
   * @returns {Promise} - 删除结果
   */
  deleteThread: (threadId) => apiDelete(`/api/chat/thread/${threadId}`)
};