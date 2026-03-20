<template>
  <div id="app">
    <div class="ui inverted segment navbar">
      <div class="ui center aligned container">
        <div class="ui large secondary inverted pointing menu compact">
          <router-link to="/tickets" class="item" v-if="isLoggedIn">
            <i class="life ring icon"></i> Issues
          </router-link>
          <router-link to="/words" exact class="item" v-if="isLoggedIn">
            <i class="book icon"></i> Library
          </router-link>
          <router-link to="/words/new" class="item" v-if="isLoggedIn">
            <i class="plus circle icon"></i> New Entry
          </router-link>
          <router-link to="/lookup" class="item" v-if="isLoggedIn">
            <i class="search icon"></i> Lookup
          </router-link>
          <router-link to="/insights" class="item" v-if="isLoggedIn">
            <i class="chart line icon"></i> Insights
          </router-link>
          <router-link to="/test" class="item" v-if="isLoggedIn">
            <i class="graduation cap icon"></i> Training Quiz
          </router-link>
          <router-link to="/login" class="item" v-if="!isLoggedIn">
            <i class="sign in icon"></i> Login
          </router-link>
          <router-link to="/signup" class="item" v-if="!isLoggedIn">
            <i class="user plus icon"></i> Signup
          </router-link>
          <a href="#" class="item" v-if="isLoggedIn" @click.prevent="logout">
            <i class="sign out icon"></i> Logout
          </a>
        </div>
      </div>
    </div>

    <div class="ui container main-container">
      <div class="ui one column grid">
        <div class="column">
          <div class="page-surface">
            <router-view />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { auth } from './helpers/helpers';

export default {
  name: 'app',
  computed: {
    isLoggedIn() {
      return auth.isAuthenticated();
    }
  },
  methods: {
    async logout() {
      try {
        await auth.logout();
      } catch (error) {
        auth.clearSession();
      }
      this.$router.push('/login');
    }
  }
};
</script>

<style>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;700&family=Sora:wght@600;700&display=swap');

:root {
  --bg-start: #eff6ff;
  --bg-end: #f8fafc;
  --surface: #ffffff;
  --ink: #10212f;
  --muted: #60758a;
  --accent: #0f766e;
  --accent-soft: #d5f5ee;
  --border: #dce6ef;
}

body {
  margin: 0;
  font-family: 'Plus Jakarta Sans', sans-serif;
  color: var(--ink);
  background:
    radial-gradient(circle at 15% 20%, #dbeafe 0, #dbeafe 20%, transparent 21%),
    radial-gradient(circle at 85% 0%, #ccfbf1 0, #ccfbf1 15%, transparent 16%),
    linear-gradient(140deg, var(--bg-start), var(--bg-end));
}

#app {
  min-height: 100vh;
  padding: 14px 10px 24px;
}

#app > div.navbar {
  max-width: 1100px;
  margin: 0 auto 1rem;
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.5);
  box-shadow: 0 20px 45px rgba(16, 33, 47, 0.14);
  background: linear-gradient(135deg, #0f172a, #1e293b) !important;
}

.main-container {
  max-width: 1100px !important;
}

.page-surface {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 20px;
  box-shadow: 0 16px 34px rgba(15, 23, 42, 0.08);
  padding: 20px;
}

h1,
h2,
h3 {
  margin-top: 0;
  font-family: 'Sora', sans-serif;
  color: #0b2239;
}

p {
  color: var(--muted);
}

.ui.inverted.pointing.menu {
  border: none !important;
  justify-content: center;
  flex-wrap: wrap;
}

.ui.inverted.pointing.menu .item {
  border-radius: 10px;
  transition: all 0.2s ease;
}

.ui.menu .item.router-link-exact-active,
.ui.menu .item.active {
  border-color: transparent !important;
  background: var(--accent-soft) !important;
  color: #0f3f3a !important;
}

.ui.form input,
.ui.input > input,
select.ui.dropdown,
textarea {
  border-radius: 12px !important;
  border: 1px solid var(--border) !important;
}

.ui.table {
  border: 1px solid var(--border) !important;
  border-radius: 14px !important;
  overflow: hidden;
}

button.ui.button,
a.ui.button {
  border-radius: 10px !important;
}

@media (max-width: 700px) {
  .page-surface {
    padding: 14px;
  }
}
</style>