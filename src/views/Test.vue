<template>
	<div>
		<h1>Staff Training Quiz</h1>
		<p>Match each issue code to the correct standard response.</p>
		<vocab-test :entries="entries" />
	</div>
</template>

<script>
import { api } from '../helpers/helpers';
import VocabTest from '../components/VocabTest.vue';

export default {
	name: 'test',
	components: {
		'vocab-test': VocabTest
	},
	data() {
		return {
			entries: []
		};
	},
	async mounted() {
		this.entries = await api.getWords();
	}
};
</script>
