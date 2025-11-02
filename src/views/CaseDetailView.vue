<template>
  <div class="case-detail-view">
    <div v-if="currentCase" class="case-content">
      <header class="page-header">
        <button @click="goBack" class="back-link">&larr; 返回案例列表</button>
        <h1 class="page-title">{{ currentCase.title }}</h1>
        <div class="card-tags">
          <span v-for="tag in currentCase.tags" :key="tag">{{ tag }}</span>
        </div>
      </header>
      <main class="main-content">
        <!-- 动态内容展示 -->
        <div v-if="currentCase.id === 'user-example'" class="example-images-container">
          <img v-for="(image, index) in currentCase.exampleImages" :key="index" :src="image" alt="用户使用示例图片" class="example-image"/>
        </div>

        <!-- 其他案例的通用布局 -->
        <div v-else>
          <div class="media-container">
            <video v-if="currentCase.video" controls class="main-media">
              <source :src="currentCase.video" type="video/mp4">
              您的浏览器不支持 Video 标签。
            </video>
            <img v-else :src="currentCase.image" :alt="currentCase.title" class="main-media" />
          </div>
          <p class="description">{{ currentCase.description }}</p>
          <div class="long-description-content" v-html="longDescriptionHtml"></div>
        </div>
      </main>
    </div>
    <div v-else class="not-found">
      <h1>案例未找到</h1>
      <p>您要查找的案例不存在，或链接已失效。</p>
      <router-link to="/cases" class="back-link">&larr; 返回案例列表</router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRoute} from 'vue-router';
import { marked } from 'marked';
import { BarChart, Stethoscope, Video } from 'lucide-vue-next';

// 1. 导入图片资源
import caseImage1 from '@/assets/images/cases/case-example-1.png';
import caseImage2 from '@/assets/images/cases/case-example-2.png';
import caseImage3 from '@/assets/images/cases/case-example-3.png';

const route = useRoute();

// 2. 更新案例数据
const cases = ref([
  {
    id: 'user-example',
    title: '用户使用示例',
    description: '通过简单的例子，让您初步了解我们应该如何使用。',
    tags: [],
    image: 'https://images.unsplash.com/photo-1556740738-b6a63e27c4df?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wzNTkyfDB8MXxzZWFyY2h8N3x8Y3VzdG9tZXIlMjBzZXJ2aWNlfGVufDB8fHx8MTcxNjE4ODQ5MHww&ixlib=rb-4.0.3&q=80&w=1080',
    // 将图片路径数组添加到案例数据中
    exampleImages: [caseImage1, caseImage2, caseImage3],
    icon: BarChart
  },
  {
    id: 'core-features',
    title: '核心功能介绍',
    description: '',
    tags: [],
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wzNTkyfDB8MXxzZWFyY2h8Mnx8ZGF0YSUyMHZpc3VhbGl6YXRpb258ZW58MHx8fHwxNzE2MTg4NTg0fDA&ixlib=rb-4.0.3&q=80&w=1080',
    longDescription: `
### 核心功能介绍
*   **中医体质辨识**: 通过专业问卷智能判定您的体质，精准定位体重问题根源。
*   **个性化方案定制**: 基于您的体质，独家推荐匹配的饮食、运动及养生方案。
*   **动态追踪与提醒**: 记录体重与习惯，追踪管理进度并获得个性化提醒。
    `,
    icon: Stethoscope
  },
  {
    id: 'user-video',
    title: '用户使用视频',
    description: '观看我们的演示视频，快速了解如何利用我们解决体重问题。',
    tags: [],
    image: 'https://picsum.photos/seed/power/400/200',
    video: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    icon: Video
  },
]);

const currentCase = computed(() => {
  return cases.value.find(c => c.id === route.params.caseId);
});

const longDescriptionHtml = computed(() => {
  if (currentCase.value?.longDescription) {
    return marked.parse(currentCase.value.longDescription);
  }
  return '';
});

</script>

<style scoped>
.case-detail-view {
  min-height: 100vh;
  background: #f8f9fa;
  padding: 40px;
}
.case-content {
  max-width: 800px;
  margin: 20px auto;
  background: white;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}
.page-header {
  padding: 2rem;
  text-align: center;
  border-bottom: 1px solid #e9ecef;
  position: relative;
}
.back-link {
  position: absolute;
  top: 2rem;
  left: 2rem;
  background: none;
  border: none;
  color: var(--main-600);
  cursor: pointer;
  font-weight: 500;
  text-decoration: none; /* 确保没有下划线 */
}
.page-title {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  color: var(--main-800);
}
.main-content {
  padding: 2rem;
}

/* 3. 新增/修改样式 */
.example-images-container {
  display: flex;
  flex-direction: column;
  gap: 2rem; /* 图片之间的间距 */
}

.example-image {
  width: 100%;
  height: auto;
  display: block;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  border: 1px solid #dee2e6;
}

.media-container {
  margin-bottom: 2rem;
  border-radius: 12px;
  overflow: hidden;
}
.main-media {
  width: 100%;
  height: auto;
  display: block;
}
.description {
  font-size: 1.1rem;
  color: #495057;
  line-height: 1.7;
  margin-bottom: 2rem;
  background-color: #f1f3f5;
  padding: 1rem;
  border-radius: 8px;
}
.long-description-content :deep(h3) {
  font-size: 1.3rem;
  margin-top: 2rem;
  margin-bottom: 1rem;
  color: var(--main-800);
  border-bottom: 2px solid var(--main-200);
  padding-bottom: 0.5rem;
}
.long-description-content :deep(p),
.long-description-content :deep(ul) {
  font-size: 1rem;
  line-height: 1.8;
  color: #343a40;
}
.long-description-content :deep(ul) {
  padding-left: 20px;
  margin-top: 1rem;
}
.long-description-content :deep(li) {
  margin-bottom: 0.5rem;
}
.card-tags {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1rem;
}
.card-tags span {
  background-color: rgba(200, 230, 250, 0.5);
  color: var(--main-600);
  padding: 0.3rem 0.8rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 500;
}
.not-found {
  text-align: center;
  padding-top: 100px;
}
</style>