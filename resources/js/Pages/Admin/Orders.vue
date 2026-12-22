<script setup>
import { router } from '@inertiajs/vue3';
import AdminLayout from '@/Layouts/AdminLayout.vue';
defineProps({ orders: Array });
const updateStatus = (id, status) => router.patch(`/admin/orders/${id}/status`, { order_status: Number(status) });
</script>

<template>
  <Head title="Orders" />
  <AdminLayout>
    <h1 class="text-2xl font-bold mb-6">Orders</h1>
    <div class="bg-white rounded-xl border overflow-hidden text-sm">
      <table class="w-full">
        <thead class="bg-slate-50 border-b"><tr class="text-left"><th class="p-3">Order</th><th class="p-3">Customer</th><th class="p-3">Total</th><th class="p-3">Status</th><th class="p-3"></th></tr></thead>
        <tbody>
          <tr v-for="o in orders" :key="o.id" class="border-b last:border-b-0">
            <td class="p-3 font-bold">{{ o.order_code }}</td>
            <td class="p-3">{{ o.billing?.name }}<div class="text-xs text-slate-500">{{ o.billing?.email }}</div></td>
            <td class="p-3 font-semibold">${{ o.total }}</td>
            <td class="p-3">
              <select :value="o.order_status" @change="updateStatus(o.id, $event.target.value)" class="border rounded px-2 py-1">
                <option :value="1">Placed</option>
                <option :value="2">Processing</option>
                <option :value="3">Packaged</option>
                <option :value="4">Ready to Deliver</option>
                <option :value="5">Delivered</option>
                <option :value="6">Cancelled</option>
              </select>
            </td>
            <td class="p-3 text-right"><Link :href="`/orders/${o.id}/invoice`" class="text-blue-600 hover:underline">Invoice</Link></td>
          </tr>
        </tbody>
      </table>
    </div>
  </AdminLayout>
</template>
