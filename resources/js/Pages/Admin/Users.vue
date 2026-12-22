<script setup>
import { useForm, router } from '@inertiajs/vue3';
import AdminLayout from '@/Layouts/AdminLayout.vue';
defineProps({ users: Array });
const form = useForm({ name: '', email: '', password: '', role: 'editor' });
const submit = () => form.post('/admin/users', { onSuccess: () => form.reset() });
</script>

<template>
  <Head title="Users" />
  <AdminLayout>
    <h1 class="text-2xl font-bold mb-6">Users</h1>
    <div class="grid lg:grid-cols-3 gap-6 text-sm">
      <form @submit.prevent="submit" class="bg-white rounded-xl border p-4 space-y-3 h-fit">
        <input v-model="form.name" required placeholder="Full name" class="w-full border rounded px-3 py-2" />
        <input v-model="form.email" type="email" required placeholder="Email" class="w-full border rounded px-3 py-2" />
        <input v-model="form.password" type="password" minlength="6" required placeholder="Password" class="w-full border rounded px-3 py-2" />
        <select v-model="form.role" class="w-full border rounded px-3 py-2">
          <option value="admin">Admin</option>
          <option value="editor">Editor</option>
          <option value="customer">Customer</option>
        </select>
        <button type="submit" class="w-full bg-blue-600 text-white py-2 rounded">Create User</button>
      </form>
      <div class="lg:col-span-2 bg-white rounded-xl border overflow-hidden">
        <table class="w-full">
          <thead class="bg-slate-50 border-b"><tr class="text-left"><th class="p-3">Name</th><th class="p-3">Email</th><th class="p-3">Role</th><th class="p-3"></th></tr></thead>
          <tbody>
            <tr v-for="u in users" :key="u.id" class="border-b last:border-b-0">
              <td class="p-3 font-medium">{{ u.name }}</td>
              <td class="p-3 text-slate-500">{{ u.email }}</td>
              <td class="p-3"><span class="px-2 py-0.5 rounded bg-slate-200 text-xs">{{ u.role }}</span></td>
              <td class="p-3 text-right"><button @click="router.delete(`/admin/users/${u.id}`)" class="text-red-600">Delete</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </AdminLayout>
</template>
