import { createRouter, createWebHistory } from 'vue-router'
import AppLayout from '@/layouts/AppLayout.vue';
import BlankLayout from '@/layouts/BlankLayout.vue';
import { useUserStore } from '@/stores/user';
import { useAgentStore } from '@/stores/agent';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // ... (Home, Login, Register 路由保持不变)
    {
      path: '/',
      name: 'main',
      component: BlankLayout,
      children: [
        {
          path: '',
          name: 'Home',
          component: () => import('../views/HomeView.vue'),
          meta: { keepAlive: true, requiresAuth: false }
        }
      ]
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginView.vue'),
      meta: { requiresAuth: false }
    },
     {
      path: '/register',
      name: 'register',
      component: () => import('../views/RegisterView.vue'),
      meta: { requiresAuth: false }
    },
    // --- 案例页面的路由，确保 meta 正确 ---
    {
      path: '/cases',
      name: 'cases',
      component: AppLayout,
      children: [
        {
          path: '',
          name: 'CaseComp',
          component: () => import('../views/CaseView.vue'),
          meta: { keepAlive: true, requiresAuth: true, requiresAdmin: false } // 确认 requiresAdmin 为 false
        },
        {
          path: ':caseId',
          name: 'CaseDetail',
          component: () => import('../views/CaseDetailView.vue'),
          meta: { requiresAuth: true, requiresAdmin: false } // 确认 requiresAdmin 为 false
        }
      ]
    },
    // ... (agent, graph, database, setting 等路由保持不变)
    {
      path: '/agent',
      name: 'AgentMain',
      component: AppLayout,
      children: [
        {
          path: '',
          name: 'AgentComp',
          component: () => import('../views/AgentView.vue'),
          meta: { keepAlive: true, requiresAuth: true, requiresAdmin: true }
        }
      ]
    },
    {
      path: '/agent/:agent_id',
      name: 'AgentSinglePage',
      component: () => import('../views/AgentSingleView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/graph',
      name: 'graph',
      component: AppLayout,
      children: [
        {
          path: '',
          name: 'GraphComp',
          component: () => import('../views/GraphView.vue'),
          meta: { keepAlive: false, requiresAuth: true, requiresAdmin: true }
        }
      ]
    },
    {
      path: '/database',
      name: 'database',
      component: AppLayout,
      children: [
        {
          path: '',
          name: 'DatabaseComp',
          component: () => import('../views/DataBaseView.vue'),
          meta: { keepAlive: true, requiresAuth: true, requiresAdmin: true }
        },
        {
          path: ':database_id',
          name: 'DatabaseInfoComp',
          component: () => import('../views/DataBaseInfoView.vue'),
          meta: { keepAlive: false, requiresAuth: true, requiresAdmin: true }
        }
      ]
    },
    {
      path: '/setting',
      name: 'setting',
      component: AppLayout,
      children: [
        {
          path: '',
          name: 'SettingComp',
          component: () => import('../views/SettingView.vue'),
          meta: { keepAlive: true, requiresAuth: true, requiresAdmin: true }
        }
      ]
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: () => import('../views/EmptyView.vue'),
      meta: { requiresAuth: false }
    },
  ]
})

// 全局前置守卫
router.beforeEach(async (to, from, next) => {
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth);
  const requiresAdmin = to.matched.some(record => record.meta.requiresAdmin);

  const userStore = useUserStore();
  const isLoggedIn = userStore.isLoggedIn;
  const isAdmin = userStore.isAdmin;

  if (requiresAuth && !isLoggedIn) {
    sessionStorage.setItem('redirect', to.fullPath);
    return next('/login');
  }

  // --- 核心修改：调整非管理员访问管理员页面的逻辑 ---
  if (requiresAdmin && !isAdmin) {
    // 只有在用户已登录的情况下才进行重定向
    if (isLoggedIn) {
        console.warn(`普通用户无权访问 ${to.path}，将重定向。`);
        try {
            const agentStore = useAgentStore();
            if (!agentStore.isInitialized) {
                await agentStore.initialize();
            }
            const defaultAgent = agentStore.defaultAgent;
            if (defaultAgent && defaultAgent.id) {
                return next(`/agent/${defaultAgent.id}`);
            }
            const agentIds = Object.keys(agentStore.agents);
            if (agentIds.length > 0) {
                return next(`/agent/${agentIds[0]}`);
            }
        } catch (error) {
            console.error('重定向到智能体页面失败:', error);
        }
    }
    // 如果因某种原因重定向失败，或用户未登录（虽然前面有检查），则退回到首页
    return next('/');
  }
  // --- 修改结束 ---

  if (to.path === '/login' && isLoggedIn) {
    return next('/');
  }

  next();
});

export default router