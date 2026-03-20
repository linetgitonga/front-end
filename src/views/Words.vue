<template>
  <div>
    <h1>Helpdesk Response Library</h1>

    <div class="ui fluid icon input" style="margin-bottom: 12px;">
      <input v-model="search" type="text" placeholder="Filter by issue code or department..." />
      <i class="search icon"></i>
    </div>

    <div class="table-wrap">
      <table id="words" class="ui celled compact table">
        <thead>
          <tr>
            <th>Issue Code</th>
            <th>Standard Response</th>
            <th>Department</th>
            <th>Used</th>
            <th colspan="5"></th>
          </tr>
        </thead>
        <tr v-for="(word, i) in filteredWords" :key="i">
          <td><strong>{{ word.key }}</strong></td>
          <td>{{ shorten(word.response) }}</td>
          <td>{{ word.department }}</td>
          <td>{{ word.usageCount }}</td>
          <td width="75" class="center aligned">
            <router-link :to="{ name: 'show', params: { id: word._id } }">Show</router-link>
          </td>
          <td width="75" class="center aligned">
            <router-link :to="{ name: 'edit', params: { id: word._id } }">Edit</router-link>
          </td>
          <td width="75" class="center aligned">
            <button @click="destroy(word._id)" class="ui button">Destroy</button>
          </td>
          <td width="75" class="center aligned">
            <button @click="copyResponse(word.response)" class="ui button">Copy</button>
          </td>
          <td width="75" class="center aligned">
            <button @click="markUsed(word._id)" class="ui primary button">Use</button>
          </td>
        </tr>
      </table>
    </div>
    <p class="ui tiny header">Total entries: {{ filteredWords.length }}</p>
  </div>
</template>

<script>
import { api } from '../helpers/helpers';

export default {
  name: 'words',
  data() {
    return {
      words: [],
      search: ''
    };
  },
  computed: {
    filteredWords() {
      const query = this.search.trim().toLowerCase();
      if (!query) {
        return this.words;
      }
      return this.words.filter(word => {
        return (
          (word.key || '').toLowerCase().includes(query) ||
          (word.department || '').toLowerCase().includes(query)
        );
      });
    }
  },
  async mounted() {
    this.words = await api.getWords();
  },
  methods: {
    shorten(text) {
      const value = text || '';
      return value.length > 80 ? `${value.slice(0, 80)}...` : value;
    },
    async copyResponse(response) {
      try {
        await navigator.clipboard.writeText(response || '');
      } catch (error) {
        alert('Copy failed.');
      }
    },
    async markUsed(id) {
      await api.markWordUsed(id);
      this.words = await api.getWords();
    },
    async destroy(id) {
      await api.deleteWord(id);
      this.words = await api.getWords();
    }
  }
};
</script>

<style scoped>
.table-wrap {
  overflow-x: auto;
}

#words strong {
  color: #0f766e;
  letter-spacing: 0.02em;
}
</style>