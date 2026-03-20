<template>
  <div>
    <h1>Helpdesk Insights</h1>
    <p>Live metrics from real staff usage of response entries.</p>

    <div class="ui three stackable cards metrics">
      <div class="card">
        <div class="content">
          <div class="header">Total Entries</div>
          <div class="description"><h2>{{ totalEntries }}</h2></div>
        </div>
      </div>
      <div class="card">
        <div class="content">
          <div class="header">Total Uses</div>
          <div class="description"><h2>{{ totalUses }}</h2></div>
        </div>
      </div>
      <div class="card">
        <div class="content">
          <div class="header">Top Department</div>
          <div class="description"><h2>{{ topDepartment }}</h2></div>
        </div>
      </div>
    </div>

    <h3>Most Used Responses</h3>
    <div class="table-wrap">
      <table class="ui celled compact table">
        <thead>
          <tr>
            <th>Issue Code</th>
            <th>Department</th>
            <th>Uses</th>
            <th>Last Used</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="entry in topEntries" :key="entry._id">
            <td>{{ entry.key }}</td>
            <td>{{ entry.department }}</td>
            <td>{{ entry.usageCount }}</td>
            <td>{{ formatDate(entry.lastUsed) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <h3>Stale Entries (No Use in 30+ days)</h3>
    <div class="ui list" v-if="staleEntries.length">
      <div class="item" v-for="entry in staleEntries" :key="entry._id">
        <i class="clock outline icon"></i>
        <div class="content">
          <div class="header">{{ entry.key }} ({{ entry.department }})</div>
          <div class="description">Last used: {{ formatDate(entry.lastUsed) }}</div>
        </div>
      </div>
    </div>
    <div v-else class="ui positive message">No stale entries. Great usage coverage.</div>
  </div>
</template>

<script>
import { api } from '../helpers/helpers';

export default {
  name: 'insights',
  data() {
    return {
      entries: []
    };
  },
  computed: {
    totalEntries() {
      return this.entries.length;
    },
    totalUses() {
      return this.entries.reduce((sum, entry) => sum + (entry.usageCount || 0), 0);
    },
    topEntries() {
      return [...this.entries]
        .sort((a, b) => (b.usageCount || 0) - (a.usageCount || 0))
        .slice(0, 5);
    },
    topDepartment() {
      const scores = this.entries.reduce((acc, entry) => {
        const key = entry.department || 'General';
        acc[key] = (acc[key] || 0) + (entry.usageCount || 0);
        return acc;
      }, {});

      const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
      return sorted.length ? sorted[0][0] : 'N/A';
    },
    staleEntries() {
      const now = new Date();
      const staleMs = 30 * 24 * 60 * 60 * 1000;
      return this.entries.filter(entry => {
        if (!entry.lastUsed) {
          return true;
        }
        const last = new Date(entry.lastUsed);
        return now - last > staleMs;
      });
    }
  },
  async mounted() {
    this.entries = await api.getWords();
  },
  methods: {
    formatDate(value) {
      if (!value) {
        return 'Never';
      }
      const date = new Date(value);
      return date.toLocaleDateString();
    }
  }
};
</script>

<style scoped>
.metrics .card {
  border-radius: 14px !important;
  border: 1px solid #dbe7f3 !important;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.06) !important;
}

.metrics h2 {
  margin: 8px 0;
  color: #0f766e;
}

.table-wrap {
  overflow-x: auto;
}
</style>