<template>
  <div class="auth-wrap">
    <h1>Helpdesk Staff Login</h1>
    <p>Sign in to access issues, response library, and team training tools.</p>

    <form class="ui form" @submit.prevent="onLogin">
      <div class="field">
        <label>Email</label>
        <input v-model="form.email" type="email" placeholder="agent@company.com" required />
      </div>
      <div class="field">
        <label>Password</label>
        <input v-model="form.password" type="password" placeholder="Enter password" required />
      </div>
      <button class="ui primary button" :class="{ loading: loading }" type="submit">Login</button>
    </form>

    <p v-if="message" class="ui negative message">{{ message }}</p>

    <div class="auth-links">
      <router-link to="/signup">Create account</router-link>
      <router-link to="/forgot-password">Forgot password?</router-link>
    </div>
  </div>
</template>

<script>
import { auth } from '../helpers/helpers';

export default {
  name: 'login',
  data() {
    return {
      form: {
        email: '',
        password: ''
      },
      message: '',
      loading: false
    };
  },
  methods: {
    async onLogin() {
      this.message = '';
      this.loading = true;
      try {
        const data = await auth.login(this.form);
        auth.saveSession(data);
        this.$router.push('/tickets');
      } catch (error) {
        this.message = error.message;
      } finally {
        this.loading = false;
      }
    }
  }
};
</script>

<style scoped>
.auth-wrap {
  max-width: 540px;
}

.auth-links {
  display: flex;
  gap: 14px;
  margin-top: 14px;
}
</style>
