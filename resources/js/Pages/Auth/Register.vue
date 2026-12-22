<script setup>
import { useForm } from '@inertiajs/vue3';
import StoreLayout from '@/Layouts/StoreLayout.vue';

const form = useForm({ name: '', email: '', password: '', password_confirmation: '' });
const submit = () => form.post('/register');
</script>

<template>
  <Head title="Register" />
  <StoreLayout>
    <div class="max-w-md mx-auto px-4 py-12">
      <div class="bg-white rounded-xl border shadow-sm p-6">
        <h1 class="text-2xl font-bold mb-4">Create Account</h1>
        <form @submit.prevent="submit" class="space-y-4">
          <div>
            <label class="text-xs font-semibold block mb-1">Full Name</label>
            <input v-model="form.name" type="text" required class="w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label class="text-xs font-semibold block mb-1">Email</label>
            <input v-model="form.email" type="email" required class="w-full border rounded px-3 py-2" />
            <div v-if="form.errors.email" class="text-xs text-red-600 mt-1">{{ form.errors.email }}</div>
          </div>
          <div>
            <label class="text-xs font-semibold block mb-1">Password</label>
            <input v-model="form.password" type="password" minlength="6" required class="w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label class="text-xs font-semibold block mb-1">Confirm Password</label>
            <input v-model="form.password_confirmation" type="password" minlength="6" required class="w-full border rounded px-3 py-2" />
          </div>
          <button type="submit" :disabled="form.processing" class="w-full bg-slate-900 hover:bg-slate-800 text-white py-2 rounded font-medium">
            Register
          </button>
        </form>
      </div>
    </div>
  </StoreLayout>
</template>
