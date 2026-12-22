<script setup>
import { useForm, router } from '@inertiajs/vue3';
import AdminLayout from '@/Layouts/AdminLayout.vue';
defineProps({ coupons: Array, today: String });
const form = useForm({ coupon_code: '', type: 1, discount: 10, validity: '' });
const submit = () => form.post('/admin/coupons', { onSuccess: () => form.reset() });
</script>

<template>
  <Head title="Coupons" />
  <AdminLayout>
    <h1 class="text-2xl font-bold mb-6">Coupons</h1>
    <div class="grid lg:grid-cols-3 gap-6 text-sm">
      <form @submit.prevent="submit" class="bg-white rounded-xl border p-4 space-y-3 h-fit">
        <input v-model="form.coupon_code" required placeholder="WELCOME15" class="w-full border rounded px-3 py-2 uppercase" />
        <select v-model.number="form.type" class="w-full border rounded px-3 py-2">
          <option :value="1">Percentage (%)</option>
          <option :value="2">Flat Amount ($)</option>
        </select>
        <input v-model.number="form.discount" type="number" min="1" required class="w-full border rounded px-3 py-2" />
        <input v-model="form.validity" type="date" required class="w-full border rounded px-3 py-2" />
        <button type="submit" class="w-full bg-blue-600 text-white py-2 rounded">Add Coupon</button>
      </form>
      <div class="lg:col-span-2 bg-white rounded-xl border overflow-hidden">
        <table class="w-full">
          <thead class="bg-slate-50 border-b"><tr class="text-left"><th class="p-3">Code</th><th class="p-3">Discount</th><th class="p-3">Validity</th><th class="p-3"></th></tr></thead>
          <tbody>
            <tr v-for="c in coupons" :key="c.id" class="border-b last:border-b-0">
              <td class="p-3 font-bold">{{ c.coupon_code }}</td>
              <td class="p-3">{{ c.type === 1 ? `${c.discount}%` : `$${c.discount}` }}</td>
              <td class="p-3">{{ c.validity }} <span v-if="c.validity < today" class="text-xs text-red-600">(expired)</span></td>
              <td class="p-3 text-right"><button @click="router.delete(`/admin/coupons/${c.id}`)" class="text-red-600">Delete</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </AdminLayout>
</template>
