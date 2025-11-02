<template>
  <div class="login-view">
    <div class="login-layout">
      <!-- 左侧图片区域 -->
      <div class="login-image-section">
        <img :src="loginBgImage" alt="背景" class="login-bg-image" />
        <div class="image-overlay">
          <div class="brand-info">
             <h1 class="brand-title">{{ brandName }}</h1>
             <p class="brand-subtitle">{{ brandSubtitle }}</p>
             <p class="brand-description">{{ brandDescription }}</p>
           </div>
          <div class="brand-copyright">
            <p>{{ infoStore.footer?.copyright || 'Yuxi-Know' }}. {{ infoStore.branding?.copyright || '版权所有' }}</p>
          </div>
        </div>
      </div>

      <!-- 右侧注册表单区域 -->
      <div class="login-form-section">
        <div class="login-container">
          <header class="login-header">
            <p class="login-title">创建您的账户</p>
            <h1 class="login-brand">{{ brandName }}</h1>
          </header>

          <div class="login-content">
            <div class="login-form">
              <a-form :model="registerForm" @finish="handleRegister" layout="vertical">
                <a-form-item
                  label="用户名"
                  name="username"
                  :rules="[{ required: true, message: '请输入用户名' }, { min: 2, max: 20, message: '长度应在2到20个字符' }]"
                >
                  <a-input v-model:value="registerForm.username" placeholder="2-20个字符，可包含中文">
                    <template #prefix><user-outlined /></template>
                  </a-input>
                </a-form-item>
                <a-form-item
                  label="密码"
                  name="password"
                  :rules="[{ required: true, message: '请输入密码' }]"
                >
                  <a-input-password v-model:value="registerForm.password">
                    <template #prefix><lock-outlined /></template>
                  </a-input-password>
                </a-form-item>
                <a-form-item
                  label="确认密码"
                  name="confirmPassword"
                  :rules="[{ required: true, message: '请再次输入密码' }, { validator: validateConfirmPassword }]"
                >
                  <a-input-password v-model:value="registerForm.confirmPassword">
                    <template #prefix><lock-outlined /></template>
                  </a-input-password>
                </a-form-item>
                <a-form-item>
                  <a-button type="primary" html-type="submit" :loading="loading" block>注册</a-button>
                </a-form-item>
                <div class="form-footer">
                  <span>已有账户？</span>
                  <router-link to="/login" class="link">立即登录</router-link>
                </div>
              </a-form>
            </div>
            <div v-if="errorMessage" class="error-message">{{ errorMessage }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '@/stores/user';
import { useInfoStore } from '@/stores/info';
import { message } from 'ant-design-vue';
import { UserOutlined, LockOutlined } from '@ant-design/icons-vue';

const router = useRouter();
const userStore = useUserStore();
const infoStore = useInfoStore();

const loading = ref(false);
const errorMessage = ref('');
const registerForm = reactive({
  username: '',
  password: '',
  confirmPassword: ''
});

// 从 infoStore 获取品牌信息
const loginBgImage = computed(() => infoStore.organization?.login_bg || '/login-bg.jpg');
const brandName = computed(() => infoStore.branding?.name ?? 'Yuxi-Know');
const brandSubtitle = computed(() => infoStore.branding?.subtitle ?? '大模型驱动的知识库管理工具');
const brandDescription = computed(() => infoStore.branding?.description ?? '结合知识图谱与知识图谱，提供更准确、更全面的回答');


const validateConfirmPassword = async (_, value) => {
  if (value && value !== registerForm.password) {
    return Promise.reject('两次输入的密码不一致');
  }
  return Promise.resolve();
};

const handleRegister = async () => {
  try {
    loading.value = true;
    errorMessage.value = '';
    const success = await userStore.register({
      username: registerForm.username,
      password: registerForm.password,
      confirm_password: registerForm.confirmPassword,
    });
    if (success) {
      message.success('注册成功！正在跳转到登录页面...');
      setTimeout(() => router.push('/login'), 1500);
    }
  } catch (error) {
    errorMessage.value = error.message || '注册失败，请稍后重试';
  } finally {
    loading.value = false;
  }
};
</script>

<style lang="less" scoped>
/* 样式与LoginView.vue基本一致 */
.login-view {
  height: 100vh;
  width: 100%;
}
.login-layout {
  display: flex;
  min-height: 100%;
  width: 100%;
}
.login-image-section {
  flex: 0 0 52%; position: relative; overflow: hidden; max-height: 100vh;
  .login-bg-image { width: 100%; height: 100%; object-fit: cover; }
  .image-overlay { position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.35); display: flex; flex-direction: column; justify-content: space-between; padding: 72px 64px 36px; }
  .brand-info { text-align: left; color: white; max-width: 520px; .brand-title { font-size: 52px; font-weight: 700; margin-bottom: 20px; } .brand-subtitle { font-size: 24px; font-weight: 500; margin-bottom: 24px; opacity: 0.92; } .brand-description { font-size: 18px; margin: 0; opacity: 0.82; } }
  .brand-copyright p { margin: 0; font-size: 14px; color: rgba(255,255,255,0.7); }
}
.login-form-section { flex: 1; min-width: 420px; display: flex; justify-content: center; align-items: center; padding: 64px 72px; background: #f8fafc; }
.login-container { width: 100%; max-width: 460px; padding: 40px; background: #fff; border-radius: 24px; border: 1px solid #e2e8f0; box-shadow: 0 18px 36px rgba(66,66,66,0.05); display: flex; flex-direction: column; gap: 32px; }
.login-header { text-align: left; .login-title { font-size: 14px; font-weight: 600; color: #64748b; } .login-brand { font-size: 30px; font-weight: 600; color: #1c7796; } }
.login-content { .login-form { width: 100%; :deep(.ant-form-item) { margin-bottom: 18px; } :deep(.ant-input-affix-wrapper) { padding: 10px 11px; height: auto; } :deep(.ant-btn) { height: auto; } } }
.error-message { margin-top: 16px; padding: 10px; background-color: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; color: #991b1b; }
.form-footer { text-align: center; margin-top: 16px; .link { color: #1c7796; } }
</style>