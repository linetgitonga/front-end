<template>
  <form action="#" @submit.prevent="onSubmit">
    <p v-if="errorsPresent" class="error">Please fill out all fields.</p>

    <div class="ui labeled input fluid">
      <div class="ui label">
        <i class="tag icon"></i> Issue Code
      </div>
      <input type="text" placeholder="e.g. PWD_RESET" v-model="word.key" />
    </div>

    <div class="ui labeled input fluid">
      <div class="ui label">
        <i class="reply icon"></i> Standard Response
      </div>
      <input type="text" placeholder="Enter standard response..." v-model="word.response" />
    </div>

    <div class="ui labeled input fluid">
      <div class="ui label">
        <i class="building icon"></i> Department
      </div>
      <select v-model="selectedDepartment" class="ui dropdown">
        <option value="">Select department</option>
        <option v-for="dept in departments" :key="dept" :value="dept">{{ dept }}</option>
        <option value="__OTHER__">Other</option>
      </select>
    </div>

    <div class="ui labeled input fluid" v-if="selectedDepartment === '__OTHER__'">
      <div class="ui label">
        <i class="edit icon"></i> Custom Department
      </div>
      <input type="text" placeholder="Enter department" v-model="customDepartment" />
    </div>

    <button class="positive ui button">Submit</button>
  </form>
</template>

<script>
import { commonDepartments } from '../helpers/helpers';

export default {
  name: 'word-form',
  props: {
    word: {
      type: Object,
      required: false
    }
  },
  data() {
    return {
      errorsPresent: false,
      departments: commonDepartments,
      selectedDepartment: '',
      customDepartment: ''
    };
  },
  mounted() {
    if (this.departments.includes(this.word.department)) {
      this.selectedDepartment = this.word.department;
    } else if (this.word.department) {
      this.selectedDepartment = '__OTHER__';
      this.customDepartment = this.word.department;
    }
  },
  methods: {
    onSubmit() {
      const key = (this.word.key || '').trim();
      const response = (this.word.response || '').trim();
      const department = (
        this.selectedDepartment === '__OTHER__'
          ? this.customDepartment
          : this.selectedDepartment
      ).trim();

      this.word.key = key.toUpperCase();
      this.word.response = response;
      this.word.department = department;

      if (key === '' || response === '' || department === '') {
        this.errorsPresent = true;
      } else {
        this.errorsPresent = false;
        this.$emit('createOrUpdate', this.word);
      }
    }
  }
};
</script>