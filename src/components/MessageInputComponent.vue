<template>
  <div class="input-area-wrapper">
    <!-- 新增：图片预览区域 -->
    <div v-if="imagePreviewUrl" class="image-preview-container">
      <img :src="imagePreviewUrl" class="image-preview" alt="Image preview" />
      <button @click="clearImage" class="clear-image-btn" title="移除图片">&times;</button>
    </div>

    <!-- 这是原有的输入框结构 -->
    <div class="input-box" :class="[customClasses, { 'single-line': isSingleLine }]" @click="focusInput">
      <div class="expand-options">
        <a-popover
          v-model:open="optionsExpanded"
          placement="topLeft"
          trigger="click"
        >
          <template #content>
            <div class="popover-options">
              <!-- 图片上传按钮 -->
              <a-upload
                :show-upload-list="false"
                :before-upload="handleBeforeUpload"
                accept="image/*"
                class="image-upload-trigger"
              >
                <div class="opt-item">
                  <FileImageOutlined /> 图片
                </div>
              </a-upload>
              <!-- 其他选项 -->
              <slot name="options-left"></slot>
            </div>
          </template>
          <a-button
            type="text"
            size="small"
            class="expand-btn"
          >
            <template #icon>
              <PlusOutlined :class="{ 'rotated': optionsExpanded }" />
            </template>
          </a-button>
        </a-popover>
      </div>

      <textarea
        ref="inputRef"
        class="user-input"
        :value="inputValue"
        @keydown="handleKeyPress"
        @input="handleInput"
        @focus="focusInput"
        :placeholder="placeholder"
        :disabled="disabled"
      />

      <div class="send-button-container">
        <a-tooltip :title="isLoading ? '停止回答' : ''">
          <a-button
            @click="handleSendOrStop"
            :disabled="sendButtonDisabled"
            type="link"
            class="send-button"
          >
            <template #icon>
              <component :is="getIcon" class="send-btn"/>
            </template>
          </a-button>
        </a-tooltip>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, toRefs, onMounted, nextTick, watch, onBeforeUnmount } from 'vue';
import {
  SendOutlined,
  ArrowUpOutlined,
  LoadingOutlined,
  PauseOutlined,
  PlusOutlined,
  FileImageOutlined
} from '@ant-design/icons-vue';

const inputRef = ref(null);
const isSingleLine = ref(true);
const optionsExpanded = ref(false);
const hasOptionsLeft = ref(true); // 保持为 true
const singleLineHeight = ref(0);
const debounceTimer = ref(null);

// --- 修改开始: 合并 props 定义 ---
const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  placeholder: {
    type: String,
    default: '输入问题...'
  },
  isLoading: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  sendButtonDisabled: {
    type: Boolean,
    default: false
  },
  autoSize: {
    type: Object,
    default: () => ({ minRows: 2, maxRows: 6 })
  },
  sendIcon: {
    type: String,
    default: 'ArrowUpOutlined'
  },
  customClasses: {
    type: Object,
    default: () => ({})
  },
  // 新增的 prop
  imagePreviewUrl: {
    type: String,
    default: ''
  }
});
// --- 修改结束 ---

// --- 修改开始: 合并 emits 定义 ---
const emit = defineEmits(['update:modelValue', 'send', 'keydown', 'image-selected', 'clear-image']);
// --- 修改结束 ---

const handleBeforeUpload = (file) => {
  emit('image-selected', file);
  return false; // 阻止自动上传
};

// --- 新增: 清除图片的函数 ---
const clearImage = () => {
  emit('clear-image');
};
// --- 新增结束 ---

// 图标映射
const iconComponents = {
  'SendOutlined': SendOutlined,
  'ArrowUpOutlined': ArrowUpOutlined,
  'PauseOutlined': PauseOutlined
};

// 根据传入的图标名动态获取组件
const getIcon = computed(() => {
  if (props.isLoading) {
    return PauseOutlined;
  }
  return iconComponents[props.sendIcon] || ArrowUpOutlined;
});

// 创建本地引用以进行双向绑定
const inputValue = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
});

// 处理键盘事件
const handleKeyPress = (e) => {
  emit('keydown', e);
};

// 处理输入事件
const handleInput = (e) => {
  const value = e.target.value;
  emit('update:modelValue', value);
};

// 处理发送按钮点击
const handleSendOrStop = () => {
  emit('send');
};

// 用于存储固定的单行宽度基准
const singleLineWidth = ref(0);

// 检查行数
const checkLineCount = () => {
  if (!inputRef.value || singleLineHeight.value === 0) {
    return;
  }
  const textarea = inputRef.value;
  const content = inputValue.value;

  const hasNewlines = content.includes('\n');
  let contentExceedsWidth = false;

  if (!hasNewlines && content.trim() && singleLineWidth.value > 0) {
    const measureDiv = document.createElement('div');
    measureDiv.style.cssText = `
      position: absolute;
      visibility: hidden;
      white-space: nowrap;
      font-family: ${getComputedStyle(textarea).fontFamily};
      font-size: ${getComputedStyle(textarea).fontSize};
      line-height: ${getComputedStyle(textarea).lineHeight};
      padding: 0;
      border: none;
      width: ${singleLineWidth.value}px;
    `;
    measureDiv.textContent = content;
    document.body.appendChild(measureDiv);
    contentExceedsWidth = measureDiv.scrollWidth > measureDiv.clientWidth;
    document.body.removeChild(measureDiv);
  }

  const shouldBeMultiLine = hasNewlines || contentExceedsWidth;
  isSingleLine.value = !shouldBeMultiLine;

  if (shouldBeMultiLine) {
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.max(textarea.scrollHeight, singleLineHeight.value)}px`;
  } else {
    textarea.style.height = '';
  }
};

// 聚焦输入框
const focusInput = () => {
  if (inputRef.value && !props.disabled) {
    inputRef.value.focus();
  }
};

// 监听输入值变化
watch(inputValue, () => {
  nextTick(() => {
    checkLineCount();
  });
});

onMounted(() => {
  nextTick(() => {
    if (inputRef.value) {
      singleLineHeight.value = inputRef.value.clientHeight;
      singleLineWidth.value = inputRef.value.clientWidth;
      checkLineCount();
      inputRef.value.focus();
    }
  });
});

// 组件卸载时清除定时器
onBeforeUnmount(() => {
  if (debounceTimer.value) {
    clearTimeout(debounceTimer.value);
  }
});
</script>

<style lang="less" scoped>
/* --- 新增: 预览相关的样式 --- */
.input-area-wrapper {
  width: 100%;
}

.image-preview-container {
  position: relative;
  display: inline-block;
  margin-bottom: 8px;
  border: 1px solid var(--gray-200);
  padding: 4px;
  border-radius: 8px;
  background: white;
}

.image-preview {
  max-height: 80px;
  border-radius: 6px;
  display: block;
}

.clear-image-btn {
  position: absolute;
  top: -10px;
  right: -10px;
  background: white;
  border: 1px solid var(--gray-300);
  border-radius: 50%;
  width: 22px;
  height: 22px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  line-height: 1;
  padding: 0;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  color: #555;
  transition: all 0.2s ease;

  &:hover {
    transform: scale(1.1);
    color: #000;
  }
}
/* --- 样式修改结束 --- */

.input-box {
  display: grid;
  width: 100%;
  margin: 0 auto;
  border: 1px solid var(--gray-200);
  border-radius: 0.8rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
  gap: 8px;
  background: white; /* 添加背景色以确保预览按钮背景正确 */

  /* Default: Multi-line layout */
  padding: 0.8rem 0.75rem 0.6rem 0.75rem;
  grid-template-columns: auto 1fr;
  grid-template-rows: auto auto;
  grid-template-areas:
    "input input"
    "options send";

  .expand-options {
    justify-self: start;
  }
  .send-button-container {
    justify-self: end;
  }

  &.single-line {
    padding: 0.75rem 0.75rem;
    grid-template-columns: auto 1fr auto;
    grid-template-rows: 1fr;
    grid-template-areas: "options input send";
    align-items: center;

    .user-input {
      min-height: 24px;
      height: 24px; /* Fix height for single line */
      align-self: center;
      white-space: nowrap;
      overflow: hidden;
    }

    .expand-options, .send-button-container {
      align-self: center;
    }
  }
}

.expand-options {
  grid-area: options;
  display: flex;
  align-items: center;
}

.user-input {
  grid-area: input;
  width: 100%;
  padding: 0;
  background-color: transparent;
  border: none;
  margin: 0;
  color: #222222;
  font-size: 15px;
  outline: none;
  resize: none;
  line-height: 1.5;
  font-family: inherit;
  min-height: 44px; /* Default min-height for multi-line */
  max-height: 200px;

  &:focus {
    outline: none;
    box-shadow: none;
  }

  &::placeholder {
    color: #888888;
  }
}

.send-button-container {
  grid-area: send;
  display: flex;
  align-items: center;
  justify-content: center;
}

.expand-btn {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--gray-600);
  transition: all 0.2s ease;

  &:hover {
    background-color: var(--gray-100);
    color: var(--main-500);
  }

  .anticon {
    font-size: 12px;
    transition: transform 0.2s ease;

    &.rotated {
      transform: rotate(45deg);
    }
  }
}

// Popover 选项样式
.popover-options {
  min-width: 120px; /* 适当减小宽度 */
  max-width: 300px;

  .opt-item {
    border-radius: 6px; /* 减小圆角 */
    border: 1px solid var(--gray-300);
    padding: 8px 12px; /* 调整内边距 */
    cursor: pointer;
    font-size: 14px; /* 增大字体 */
    color: var(--gray-700);
    transition: all 0.2s ease;
    margin: 0;
    display: block; /* 改为块级元素 */
    text-align: center;

    &:hover {
      background-color: var(--main-10);
      color: var(--main-color);
      border-color: var(--main-color);
    }
  }
}

.send-button.ant-btn-icon-only {
  height: 32px;
  width: 32px;
  cursor: pointer;
  background-color: var(--main-500);
  border-radius: 50%;
  border: none;
  transition: all 0.2s ease;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
  color: white;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;

  &:hover {
    background-color: var(--main-color);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
    color: white;
  }

  &:active {
    transform: translateY(0);
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }

  &:disabled {
    background-color: var(--gray-400);
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
}

@media (max-width: 520px) {
  .input-box {
    border-radius: 15px;
    padding: 0.625rem 0.875rem;
  }
}
</style>