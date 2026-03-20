<template>
  <div class="auth-wrap">
    <h1>Create Helpdesk Account</h1>
    <p>Register a staff account to manage customer issues and responses.</p>

    <form class="ui form" @submit.prevent="onSignup">
      <div class="field">
        <label>Full Name</label>
        <input v-model="form.fullName" type="text" placeholder="Jane Support" required />
      </div>
      <div class="field">
        <label>Email</label>
        <input v-model="form.email" type="email" placeholder="agent@company.com" required />
      </div>
      <div class="field">
        <label>Password</label>
        <input v-model="form.password" type="password" placeholder="Create password" required />
      </div>
      <button class="ui primary button" :class="{ loading: loading }" type="submit">Signup</button>
    </form>

    <p v-if="message" class="ui negative message">{{ message }}</p>

    <div class="auth-links">
      <router-link to="/login">Already have an account? Login</router-link>
    </div>
  </div>
</template>

<script>
import { auth } from '../helpers/helpers';

export default {
  name: 'signup',
  data() {
    return {
      form: {
        fullName: '',
        email: '',
        password: ''
      },
      message: '',
      loading: false
    };
  },
  methods: {
    async onSignup() {
      this.message = '';
      this.loading = true;
      try {
        const data = await auth.signup(this.form);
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
  margin-top: 14px;
}
</style>
