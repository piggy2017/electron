import { createRouter, createWebHashHistory } from 'vue-router';
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      name: 'Home',
      component: () => import('../views/home.vue')
    },
    {
      path: '/login',
      name: 'Login',
      component: () => import('../views/login.vue')
    },
    {
      path: '/list',
      name: 'List',
      component: () => import('../views/list.vue')
    },
    {
      path: '/detail',
      name: 'Detail',
      component: () => import('../views/detail.vue')
    }
  ]
});

router.beforeEach(() => {
  console.log('路由前置守卫');
  return true;
});

router.afterEach(() => {
  console.log('路由后置守卫');
});

export default router;
