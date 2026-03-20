import Vue from 'vue';
import Router from 'vue-router';
import Words from './views/Words.vue';
import New from './views/New.vue';
import Show from './views/Show.vue';
import Edit from './views/Edit.vue';
import Test from './views/Test.vue';
import Lookup from './views/Lookup.vue';
import Insights from './views/Insights.vue';
import Login from './views/Login.vue';
import Signup from './views/Signup.vue';
import ForgotPassword from './views/ForgotPassword.vue';
import Tickets from './views/Tickets.vue';
import { auth } from './helpers/helpers';

Vue.use(Router);

const router = new Router({
  mode: 'history',
  base: process.env.BASE_URL,
  linkActiveClass: 'active',
  routes: [
    {
      path: '/',
      redirect: '/tickets'
    },
    {
      path: '/login',
      name: 'login',
      component: Login,
      meta: { guestOnly: true }
    },
    {
      path: '/signup',
      name: 'signup',
      component: Signup,
      meta: { guestOnly: true }
    },
    {
      path: '/forgot-password',
      name: 'forgot-password',
      component: ForgotPassword,
      meta: { guestOnly: true }
    },
    {
      path: '/tickets',
      name: 'tickets',
      component: Tickets,
      meta: { requiresAuth: true }
    },
    {
      path: '/words',
      name: 'words',
      component: Words,
      meta: { requiresAuth: true }
    },
    {
      path: '/words/new',
      name: 'new-word',
      component: New,
      meta: { requiresAuth: true }
    },
    {
      path: '/words/:id',
      name: 'show',
      component: Show,
      meta: { requiresAuth: true }
    },
    {
      path: '/words/:id/edit',
      name: 'edit',
      component: Edit,
      meta: { requiresAuth: true }
    },
    {
      path: '/test',
      name: 'test',
      component: Test,
      meta: { requiresAuth: true }
    },
    {
      path: '/lookup',
      name: 'lookup',
      component: Lookup,
      meta: { requiresAuth: true }
    },
    {
      path: '/insights',
      name: 'insights',
      component: Insights,
      meta: { requiresAuth: true }
    }
  ]
});

router.beforeEach((to, from, next) => {
  const loggedIn = auth.isAuthenticated();

  if (to.matched.some(record => record.meta.requiresAuth) && !loggedIn) {
    next('/login');
    return;
  }

  if (to.matched.some(record => record.meta.guestOnly) && loggedIn) {
    next('/tickets');
    return;
  }

  next();
});

export default router;