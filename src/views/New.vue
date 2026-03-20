<template>
  <div>
    <h1>New Helpdesk Entry</h1>
    <word-form @createOrUpdate="createOrUpdate" :word="word"></word-form>
  </div>
</template>

<script>
import WordForm from '../components/WordForm.vue';
import { api } from '../helpers/helpers';

export default {
  name: 'new',
  components: {
    'word-form': WordForm
  },
  data() {
    return {
      word: {
        key: '',
        response: '',
        department: ''
      }
    };
  },
  methods: {
    async createOrUpdate(word) {
      await api.createWord(word);
      this.$router.push('/words');
    }
  }
};
</script>