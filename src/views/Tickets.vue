<template>
  <div>
    <h1>Issue Desk</h1>
    <p>IT can log issues manually and also process tickets submitted by users.</p>

    <div class="ui top attached tabular menu">
      <a :class="['item', intakeMode === 'manual' ? 'active' : '']" @click="intakeMode = 'manual'">
        Manual Log (Phone/Walk-in)
      </a>
      <a :class="['item', intakeMode === 'ticket' ? 'active' : '']" @click="intakeMode = 'ticket'">
        Submitted Ticket
      </a>
    </div>

    <div class="ui bottom attached segment">
      <form class="ui form" @submit.prevent="createIssue">
        <div class="three fields">
          <div class="field">
            <label>Issue Code</label>
            <select v-model="form.issueCode" class="ui fluid dropdown" required>
              <option value="">Select issue code</option>
              <option v-for="code in issueCodes" :key="code" :value="code">{{ code }}</option>
              <option value="__OTHER__">Other (not listed)</option>
            </select>
          </div>
          <div class="field" v-if="form.issueCode === '__OTHER__'">
            <label>Other Issue Code</label>
            <input v-model="form.otherIssueCode" type="text" placeholder="e.g. VPN_TIMEOUT" required />
          </div>
          <div class="field">
            <label>Department</label>
            <select v-model="form.department" class="ui fluid dropdown" required>
              <option value="">Select department</option>
              <option v-for="dept in departments" :key="dept" :value="dept">{{ dept }}</option>
            </select>
          </div>
          <div class="field">
            <label>Status</label>
            <input type="text" value="open" readonly />
          </div>
        </div>

        <div class="two fields" v-if="intakeMode === 'ticket'">
          <div class="field">
            <label>Requester Name</label>
            <input v-model="form.requesterName" type="text" placeholder="Employee full name" required />
          </div>
          <div class="field">
            <label>Requester Email (optional)</label>
            <input v-model="form.requesterEmail" type="email" placeholder="employee@company.com" />
          </div>
        </div>

        <div class="field">
          <label>{{ intakeMode === 'manual' ? 'Issue Notes (logged by IT)' : 'Submitted Ticket Query' }}</label>
          <textarea
            v-model="form.queryText"
            rows="3"
            :placeholder="intakeMode === 'manual' ? 'Describe what the caller/walk-in reported...' : 'Paste the user-submitted ticket details...'"
            required
          ></textarea>
        </div>

        <button class="ui primary button" :class="{ loading: creating }" type="submit">
          {{ intakeMode === 'manual' ? 'Log Manual Issue' : 'Log Submitted Ticket' }}
        </button>
      </form>
    </div>

    <div v-if="message" :class="['ui message', success ? 'positive' : 'negative']">{{ message }}</div>

    <h3>Issue Queue (Newest First)</h3>
    <div class="ui relaxed divided list">
      <div class="item" v-for="ticket in latestTickets" :key="ticket._id">
        <i class="life ring icon"></i>
        <div class="content">
          <div class="header">
            {{ ticket.issueCode }} <span class="ui tiny label">{{ ticket.department }}</span>
            <span class="ui tiny blue label">{{ ticket.intakeType === 'manual' ? 'manual log' : 'ticket submission' }}</span>
            <span :class="['ui tiny label', ticket.status === 'resolved' ? 'green' : 'orange']">{{ ticket.status }}</span>
          </div>
          <div class="description" v-if="ticket.requesterName">
            <strong>Requester:</strong> {{ ticket.requesterName }}
            <span v-if="ticket.requesterEmail">({{ ticket.requesterEmail }})</span>
          </div>
          <div class="description">{{ ticket.queryText }}</div>
          <div class="description" style="margin-top: 6px;"><strong>Suggested response:</strong> {{ ticket.suggestedResponse }}</div>

          <div class="ui form" style="margin-top: 8px;" v-if="ticket.intakeType === 'ticket' && ticket.status !== 'resolved'">
            <div class="field">
              <label>IT Response</label>
              <textarea
                rows="2"
                :placeholder="'Type your response to ' + (ticket.requesterName || 'requester')"
                v-model="responseDrafts[ticket._id]"
              ></textarea>
            </div>
            <button class="ui mini primary button" @click="respond(ticket)">Send Response</button>
          </div>

          <div class="description" v-if="ticket.agentResponse" style="margin-top: 6px;">
            <strong>IT responded:</strong> {{ ticket.agentResponse }}
          </div>

          <button
            class="ui mini button"
            style="margin-top: 8px;"
            v-if="ticket.status !== 'resolved'"
            @click="resolve(ticket._id)"
          >
            Mark Resolved
          </button>
        </div>
      </div>
      <div v-if="latestTickets.length === 0" class="ui message">No issues logged yet.</div>
    </div>

    <h3>Earlier Issues (Oldest First)</h3>
    <table class="ui celled compact table">
      <thead>
        <tr>
          <th>Date</th>
          <th>Issue Code</th>
          <th>Department</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="ticket in historyTickets" :key="ticket._id">
          <td>{{ formatDate(ticket.createdAt) }}</td>
          <td>{{ ticket.issueCode }}</td>
          <td>{{ ticket.department }}</td>
          <td>{{ ticket.status }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script>
import { api, tickets, commonDepartments } from '../helpers/helpers';

export default {
  name: 'tickets',
  data() {
    return {
      intakeMode: 'manual',
      form: {
        issueCode: '',
        otherIssueCode: '',
        department: '',
        queryText: '',
        requesterName: '',
        requesterEmail: ''
      },
      issueCodes: [],
      departments: commonDepartments,
      responseDrafts: {},
      latestTickets: [],
      historyTickets: [],
      creating: false,
      message: '',
      success: false
    };
  },
  async mounted() {
    await this.refresh();
  },
  methods: {
    async refresh() {
      const entries = await api.getWords();
      this.issueCodes = [...new Set(entries.map(item => item.key).filter(Boolean))].sort();
      this.latestTickets = await tickets.getTickets();
      this.historyTickets = await tickets.getTicketHistory();
    },
    resolvedIssueCode() {
      const selected = this.form.issueCode || '';
      if (selected === '__OTHER__') {
        return (this.form.otherIssueCode || '').trim().toUpperCase();
      }
      return selected.trim().toUpperCase();
    },
    async createIssue() {
      this.message = '';
      this.success = false;
      this.creating = true;
      try {
        const issueCode = this.resolvedIssueCode();
        if (!issueCode) {
          throw new Error('Please provide an issue code.');
        }

        if (this.intakeMode === 'ticket' && !this.form.requesterName.trim()) {
          throw new Error('Requester name is required for submitted tickets.');
        }

        await tickets.createTicket({
          intakeType: this.intakeMode,
          issueCode,
          department: this.form.department,
          queryText: this.form.queryText,
          requesterName: this.intakeMode === 'ticket' ? this.form.requesterName : '',
          requesterEmail: this.intakeMode === 'ticket' ? this.form.requesterEmail : ''
        });
        this.form = {
          issueCode: '',
          otherIssueCode: '',
          department: '',
          queryText: '',
          requesterName: '',
          requesterEmail: ''
        };
        this.message = 'Issue logged successfully.';
        this.success = true;
        await this.refresh();
      } catch (error) {
        this.message = error.message;
      } finally {
        this.creating = false;
      }
    },
    async respond(ticket) {
      const responseText = (this.responseDrafts[ticket._id] || ticket.suggestedResponse || '').trim();
      if (!responseText) {
        this.message = 'Please enter a response before sending.';
        this.success = false;
        return;
      }
      await tickets.respondToTicket(ticket._id, responseText);
      this.responseDrafts = {
        ...this.responseDrafts,
        [ticket._id]: ''
      };
      this.message = 'Response sent to ticket.';
      this.success = true;
      await this.refresh();
    },
    async resolve(id) {
      await tickets.resolveTicket(id);
      await this.refresh();
    },
    formatDate(value) {
      return new Date(value).toLocaleString();
    }
  }
};
</script>
