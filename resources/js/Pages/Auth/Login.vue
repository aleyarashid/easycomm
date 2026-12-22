<script setup>
import { useForm } from '@inertiajs/vue3';
import StoreLayout from '@/Layouts/StoreLayout.vue';

const form = useForm({ email: '', password: '', remember: false });
const submit = () => form.post('/login');
</script>

<template>
  <Head title="Sign In" />
  <StoreLayout>
    <div class="max-w-md mx-auto px-4 py-12">
      <div class="bg-white rounded-xl border shadow-sm p-6">
        <h1 class="text-2xl font-bold mb-4">Sign In</h1>
        <form @submit.prevent="submit" class="space-y-4">
          <div>
            <label class="text-xs font-semibold block mb-1">Email</label>
            <input v-model="form.email" type="email" required class="w-full border rounded px-3 py-2" />
            <div v-if="form.errors.email" class="text-xs text-red-600 mt-1">{{ form.errors.email }}</div>
          </div>
          <div>
            <label class="text-xs font-semibold block mb-1">Password</label>
            <input v-model="form.password" type="password" required class="w-full border rounded px-3 py-2" />
          </div>
          <button type="submit" :disabled="form.processing" class="w-full bg-blue-600 hover:bg-blue-500 text-white py-2 rounded font-medium">
            Sign In
          </button>
        </form>
        <p class="text-sm text-center mt-4 text-slate-600">
          Need an account? <Link href="/register" class="text-blue-600 font-medium">Register</Link>
        </p>
        <div class="mt-4 p-3 rounded bg-slate-50 border text-xs text-slate-600 space-y-1">
          <div>Customer: <strong>customer@easycommerce.local</strong> / <strong>customer123</strong></div>
          <div>Admin: <strong>admin@easycommerce.local</strong> / <strong>admin123</strong></div>
        </div>
      </div>
    </div>
  </StoreLayout>
</template>
