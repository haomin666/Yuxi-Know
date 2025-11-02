<template>
  <div class="case-view-container layout-container">
    <HeaderComponent title="典型案例" description="帮助你更好的了解我们。">
    </HeaderComponent>

    <div class="case-grid">
      <!-- 1. 用 router-link 包裹卡片 -->
      <router-link
        v-for="caseItem in cases"
        :key="caseItem.id"
        :to="`/cases/${caseItem.id}`"
        class="case-card-link"
      >
        <a-card
          hoverable
          class="case-card"
        >
          <template #cover>
            <img alt="案例封面" :src="caseItem.image" class="case-image" />
          </template>
          <a-card-meta :title="caseItem.title">
            <template #description>
              <p class="case-description">{{ caseItem.description }}</p>
            </template>
          </a-card-meta>
          <div class="case-tags">
            <a-tag v-for="tag in caseItem.tags" :key="tag" :color="getTagColor(tag)">
              {{ tag }}
            </a-tag>
          </div>
        </a-card>
      </router-link>
    </div>
    <!-- 2. 移除弹窗组件 -->
  </div>
</template>

<script setup>
import { ref } from 'vue';
import HeaderComponent from '@/components/HeaderComponent.vue';
// 3. 移除 CaseDetailModal 的导入
import { BarChart, Stethoscope, Video } from 'lucide-vue-next';

// 4. 更新案例数据，确保 id 是适合 URL 的字符串
const cases = ref([
  {
    id: 'user-example', // 使用字符串 ID
    title: '用户使用示例',
    description: '通过简单的例子，让您初步了解我们应该如何使用。',
    tags: [],
    image: 'https://images.unsplash.com/photo-1556740738-b6a63e27c4df?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wzNTkyfDB8MXxzZWFyY2h8N3x8Y3VzdG9tZXIlMjBzZXJ2aWNlfGVufDB8fHx8MTcxNjE4ODQ5MHww&ixlib=rb-4.0.3&q=80&w=400',
    icon: BarChart,
    video: ''
  },
  {
    id: 'core-features', // 使用字符串 ID
    title: '核心功能介绍',
    description: '简单的介绍我们的主要功能。',
    tags: [],
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wzNTkyfDB8MXxzZWFyY2h8Mnx8ZGF0YSUyMHZpc3VhbGl6YXRpb258ZW58MHx8fHwxNzE2MTg4NTg0fDA&ixlib=rb-4.0.3&q=80&w=400',
    icon: Stethoscope,
    video: ''
  },
  {
    id: 'user-video', // 使用字符串 ID
    title: '用户使用视频',
    description: '通过视频让您直观的了解我们的用法。',
    tags: [],
    image: 'https://picsum.photos/seed/power/400/200',
    icon: Video,
    video: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4'
  },
]);

const getTagColor = (tag) => {
  const colors = {
    '金融': 'blue',
    '医疗': 'green',
    '工业': 'orange',
    '法律': 'purple',
    '风控': 'volcano',
    '知识图谱': 'geekblue'
  };
  return colors[tag] || 'default';
};

// 5. 移除所有与弹窗相关的 state 和 methods
// const isModalVisible = ref(false);
// const selectedCase = ref(null);
// const showCaseDetail = (caseItem) => { ... };
// const closeModal = () => { ... };

</script>

<style scoped lang="less">
.case-view-container {
  padding: 0;
}

.case-grid {
  padding: 24px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
}

/* 6. 为 router-link 添加样式，使其不带下划线 */
.case-card-link {
  text-decoration: none;
}

.case-card {
  display: flex;
  flex-direction: column;
  height: 100%; /* 确保卡片在网格中高度一致 */
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
  }

  .case-image {
    height: 150px;
    object-fit: cover;
  }

  :deep(.ant-card-meta-title) {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 8px;
  }
  
  /* 7. 让卡片内容部分自动填充剩余空间 */
  :deep(.ant-card-body) {
    flex-grow: 1;
    display: flex;
    flex-direction: column;
  }
  
  :deep(.ant-card-meta) {
    flex-grow: 1;
  }

  .case-description {
    font-size: 14px;
    color: var(--gray-700);
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-overflow: ellipsis;
    min-height: 63px; /* 3 lines height */
  }

  .case-tags {
    margin-top: 16px;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
}
</style>