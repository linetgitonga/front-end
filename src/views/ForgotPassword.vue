<template>
  <div class="auth-wrap">
    <h1>Forgot Password</h1>
    <p>Request a reset code, then set a new password.</p>

    <form class="ui form" @submit.prevent="requestCode">
      <div class="field">
        <label>Email</label>
        <input v-model="email" type="email" placeholder="agent@company.com" required />
      </div>
      <button class="ui button" :class="{ loading: requesting }" type="submit">Send Reset Code</button>
    </form>

    <div v-if="resetCodeHint" class="ui info message">
      Demo reset code: <strong>{{ resetCodeHint }}</strong>
    </div>

    <form class="ui form" @submit.prevent="resetPassword" style="margin-top: 18px;">
      <div class="field">
        <label>Reset Code</label>
        <input v-model="form.resetCode" type="text" placeholder="6-digit code" required />
      </div>
      <div class="field">
        <label>New Password</label>
        <input v-model="form.newPassword" type="password" placeholder="New password" required />
      </div>
      <button class="ui primary button" :class="{ loading: resetting }" type="submit">Reset Password</button>
    </form>

    <p v-if="message" :class="['ui message', success ? 'positive' : 'negative']">{{ message }}</p>

    <router-link to="/login">Back to login</router-link>
  </div>
</template>

<script>
import { auth } from '../helpers/helpers';

export default {
  name: 'forgot-password',
  data() {
    return {
      email: '',
      form: {
        resetCode: '',
        newPassword: ''
      },
      message: '',
      success: false,
      resetCodeHint: '',
      requesting: false,
      resetting: false
    };
  },
  methods: {
    async requestCode() {
      this.message = '';
      this.success = false;
      this.requesting = true;
      try {
        const result = await auth.forgotPassword({ email: this.email });
        this.resetCodeHint = result.resetCode || '';
        this.message = result.message;
        this.success = true;
      } catch (error) {
        this.message = error.message;
      } finally {
        this.requesting = false;
      }
    },
    async resetPassword() {
      this.message = '';
      this.success = false;
      this.resetting = true;
      try {
        const result = await auth.resetPassword({
          email: this.email,
          resetCode: this.form.resetCode,
          newPassword: this.form.newPassword
        });
        this.message = result.message;
        this.success = true;
      } catch (error) {
        this.message = error.message;
      } finally {
        this.resetting = false;
      }
    }
  }
};
</script>

<style scoped>
.auth-wrap {
  max-width: 560px;
}
</style>
