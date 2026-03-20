<template>
  <div>
    <h1>Helpdesk Entry</h1>

    <div class="ui labeled input fluid">
      <div class="ui label">
        <i class="tag icon"></i> Issue Code
      </div>
      <input type="text" readonly :value="word.key" />
    </div>

    <div class="ui labeled input fluid">
      <div class="ui label">
        <i class="reply icon"></i> Standard Response
      </div>
      <input type="text" readonly :value="word.response" />
    </div>

    <div class="ui labeled input fluid">
      <div class="ui label">
        <i class="building icon"></i> Department
      </div>
      <input type="text" readonly :value="word.department" />
    </div>

    <div class="actions">
      <router-link :to="{ name: 'edit', params: { id: this.$route.params.id }}">
        Edit entry
      </router-link>
      <button class="ui button" @click="copyResponse">Copy response</button>
      <button class="ui primary button" @click="markUsed">Mark used</button>
    </div>
  </div>
</template>
  
<script>
import { api } from '../helpers/helpers';

export default {
  name: 'show',
  data() {
    return {
      word: {}
    };
  },
  async mounted() {
    this.word = await api.getWord(this.$route.params.id);
  },
  methods: {
    async copyResponse() {
      try {
        await navigator.clipboard.writeText(this.word.response || '');
      } catch (error) {
        alert('Copy failed.');
      }
    },
    async markUsed() {
      this.word = await api.markWordUsed(this.word._id);
    }
  }
};
</script>
  
<style scoped>
.actions a {
  display: inline-block;
  text-decoration: underline;
  margin: 20px 10px 10px 0;
}
</style>

