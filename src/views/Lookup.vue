<template>
  <div class="lookup-page">
    <h1>Quick Lookup</h1>
    <p>Find a helpdesk response quickly by issue code or department.</p>

    <div class="ui two column stackable grid">
      <div class="column">
        <div class="ui fluid icon input">
          <input v-model="search" type="text" placeholder="Issue code..." />
          <i class="search icon"></i>
        </div>
      </div>
      <div class="column">
        <select v-model="department" class="ui fluid dropdown">
          <option value="">All Departments</option>
          <option v-for="dept in departments" :key="dept" :value="dept">{{ dept }}</option>
        </select>
      </div>
    </div>

    <div class="ui relaxed divided list" style="margin-top: 15px;">
      <div class="item" v-for="entry in filteredEntries" :key="entry._id">
        <div class="content">
          <div class="header">{{ entry.key }} <span class="ui tiny label">{{ entry.department }}</span></div>
          <div class="description">{{ entry.response }}</div>
          <div style="margin-top: 8px;">
            <button class="ui mini button" @click="copyResponse(entry.response)">Copy</button>
            <button class="ui mini primary button" @click="markUsed(entry._id)">Use</button>
            <span class="ui mini label">Used {{ entry.usageCount }} times</span>
          </div>
        </div>
      </div>
      <div v-if="filteredEntries.length === 0" class="ui message">No entries found.</div>
    </div>
  </div>
</template>

<script>
import { api } from '../helpers/helpers';

export default {
  name: 'lookup',
  data() {
    return {
      entries: [],
      search: '',
      department: ''
    };
  },
  computed: {
    departments() {
      const values = this.entries.map(entry => entry.department).filter(Boolean);
      return [...new Set(values)].sort();
    },
    filteredEntries() {
      const query = this.search.trim().toLowerCase();
      return this.entries.filter(entry => {
        const matchesQuery = !query || (entry.key || '').toLowerCase().includes(query);
        const matchesDepartment = !this.department || entry.department === this.department;
        return matchesQuery && matchesDepartment;
      });
    }
  },
  async mounted() {
    this.entries = await api.getWords();
  },
  methods: {
    async copyResponse(response) {
      try {
        await navigator.clipboard.writeText(response || '');
      } catch (error) {
        alert('Copy failed.');
      }
    },
    async markUsed(id) {
      await api.markWordUsed(id);
      this.entries = await api.getWords();
    }
  }
};
</script>

<style scoped>
.lookup-page .item {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 12px;
  margin-bottom: 10px;
}
</style>