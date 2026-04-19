import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/views/Login.vue'),
      meta: { guest: true },
    },
    {
      path: '/',
      name: 'Home',
      component: () => import('@/views/Home.vue'),
      redirect: '/inbox',
      children: [
        {
          path: 'inbox',
          name: 'Inbox',
          component: () => import('@/views/Inbox.vue'),
        },
        {
          path: 'sent',
          name: 'Sent',
          component: () => import('@/views/Sent.vue'),
        },
        {
          path: 'drafts',
          name: 'Drafts',
          component: () => import('@/views/Drafts.vue'),
        },
        {
          path: 'compose',
          name: 'Compose',
          component: () => import('@/views/Compose.vue'),
        },
        {
          path: 'mail/:id',
          name: 'MailDetail',
          component: () => import('@/views/MailDetail.vue'),
        },
      ],
    },
  ],
})

router.beforeEach(async (to, _from, next) => {
  const userStore = useUserStore()

  // 需要登录但未登录
  if (!to.meta.guest && !userStore.isLoggedIn) {
    return next('/login')
  }

  // 已登录访问登录页
  if (to.meta.guest && userStore.isLoggedIn) {
    return next('/')
  }

  // 登录后获取用户信息
  if (userStore.isLoggedIn && !userStore.user) {
    try {
      await userStore.fetchProfile()
    } catch {
      return next('/login')
    }
  }

  next()
})

export default router
