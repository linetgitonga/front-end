<template>
	<div class="quiz-wrap">
		<div v-if="!hasEnoughData" class="ui warning message">
			Add at least 3 helpdesk entries to generate a quiz.
		</div>

		<div v-else>
			<div class="ui segment question-card" v-for="(question, index) in questions" :key="index">
				<p>
					<strong>Q{{ index + 1 }}.</strong>
					{{ question.scenario }}
				</p>
				<p class="meta">Department: <strong>{{ question.department }}</strong></p>

				<div class="ui form">
					<div class="grouped fields">
						<div class="field" v-for="(option, optionIndex) in question.options" :key="optionIndex">
							<div class="ui radio checkbox">
								<input
									type="radio"
									:name="`q-${index}`"
									:value="option"
									v-model="answers[index]"
								/>
								<label>{{ option }}</label>
							</div>
						</div>
					</div>
				</div>
			</div>

			<div class="quiz-actions">
				<button class="ui primary button" @click="gradeQuiz">Submit Quiz</button>
				<button class="ui button" @click="buildQuiz">Shuffle Quiz</button>
			</div>

			<div class="ui info message" v-if="submitted" style="margin-top: 14px;">
				Score: <strong>{{ score }} / {{ questions.length }}</strong>
			</div>

			<div class="ui list" v-if="submitted">
				<div class="item" v-for="(question, index) in questions" :key="'fb-' + index">
					<i :class="answers[index] === question.answer ? 'check circle green icon' : 'times circle red icon'"></i>
					<div class="content">
						<div class="header">Q{{ index + 1 }}: {{ question.key }}</div>
						<div class="description">Correct answer: {{ question.answer }}</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script>
export default {
	name: 'vocab-test',
	props: {
		entries: {
			type: Array,
			default: () => []
		}
	},
	data() {
		return {
			questions: [],
			answers: {},
			submitted: false,
			score: 0
		};
	},
	computed: {
		hasEnoughData() {
			return this.entries.length >= 3;
		}
	},
	watch: {
		entries: {
			immediate: true,
			handler() {
				this.buildQuiz();
			}
		}
	},
	methods: {
		scenarioCatalog(code, dept) {
			const catalog = {
				PWD_RESET: `${dept} receives a call from a user who cannot access their account after multiple failed logins.`,
				BILLING_LATE: `${dept} receives a query about a payment marked late and possible penalty charges.`,
				VPN_TIMEOUT: `${dept} reports that remote staff are disconnected from VPN sessions every few minutes.`,
				EMAIL_BOUNCE: `${dept} notices outbound messages to customers are bouncing with delivery errors.`,
				PAYROLL_DELAY: `${dept} receives an urgent message that salaries have not reflected on payday.`
			};
			return catalog[code] || `${dept} receives a support request tagged ${code}.`;
		},
		scenarioText(entry) {
			const dept = entry.department || 'Support';
			const code = entry.key || 'UNKNOWN_CODE';
			return `${this.scenarioCatalog(code, dept)} What is the best standard response?`;
		},
		randomize(list) {
			return [...list].sort(() => Math.random() - 0.5);
		},
		pickDistractors(entry) {
			const sameDept = this.entries
				.filter(item => item._id !== entry._id && item.department === entry.department)
				.map(item => item.response)
				.filter(Boolean);

			const crossDept = this.entries
				.filter(item => item._id !== entry._id && item.department !== entry.department)
				.map(item => item.response)
				.filter(Boolean);

			const pool = [...new Set([...sameDept, ...crossDept])];
			return this.randomize(pool).slice(0, 2);
		},
		buildQuiz() {
			this.submitted = false;
			this.score = 0;
			this.answers = {};

			if (!this.hasEnoughData) {
				this.questions = [];
				return;
			}

			const selected = this.randomize(this.entries).slice(0, Math.min(5, this.entries.length));
			this.questions = selected.map(entry => {
				const wrongOptions = this.pickDistractors(entry);
				const options = this.randomize([entry.response, ...wrongOptions]);

				return {
					key: entry.key,
					department: entry.department || 'General',
					scenario: this.scenarioText(entry),
					answer: entry.response,
					options
				};
			});
		},
		gradeQuiz() {
			let total = 0;
			this.questions.forEach((question, index) => {
				if (this.answers[index] === question.answer) {
					total += 1;
				}
			});
			this.score = total;
			this.submitted = true;
		}
	}
};
</script>

<style scoped>
.question-card {
	border-radius: 14px !important;
	border: 1px solid #dde8f2 !important;
	box-shadow: 0 8px 20px rgba(15, 23, 42, 0.06) !important;
}

.quiz-actions {
	display: flex;
	gap: 10px;
	flex-wrap: wrap;
	margin-top: 8px;
}

.meta {
	margin-top: -6px;
	font-size: 0.92rem;
	color: #64748b;
}

label {
	line-height: 1.4;
}
</style>
