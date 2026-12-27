<script setup>
import AdminLayout from '@/Layouts/AdminLayout.vue';
defineProps({ stats: Object, recentOrders: Array, ledgers: Array });
</script>

<template>
  <Head title="Admin Dashboard" />
  <AdminLayout>
    <h1 class="text-2xl font-bold mb-6">Dashboard</h1>
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div class="bg-white rounded-xl border p-4"><div class="text-xs text-slate-500">Products</div><div class="text-2xl font-bold">{{ stats.products }}</div></div>
      <div class="bg-white rounded-xl border p-4"><div class="text-xs text-slate-500">Orders</div><div class="text-2xl font-bold">{{ stats.orders }}</div></div>
      <div class="bg-white rounded-xl border p-4"><div class="text-xs text-slate-500">Customers</div><div class="text-2xl font-bold">{{ stats.customers }}</div></div>
      <div class="bg-white rounded-xl border p-4"><div class="text-xs text-slate-500">Revenue</div><div class="text-2xl font-bold">${{ stats.revenue }}</div></div>
    </div>

    <div class="grid lg:grid-cols-2 gap-6">
      <div class="bg-white rounded-xl border overflow-hidden">
        <div class="p-4 border-b font-semibold text-sm">Recent Orders</div>
        <table class="w-full text-sm">
          <thead class="bg-slate-50 border-b"><tr class="text-left"><th class="p-3">Order</th><th class="p-3">Customer</th><th class="p-3">Total</th></tr></thead>
          <tbody>
            <tr v-for="o in recentOrders" :key="o.id" class="border-b last:border-b-0">
              <td class="p-3 font-medium">{{ o.order_code }}</td>
              <td class="p-3 text-slate-500">{{ o.billing?.name }}</td>
              <td class="p-3 font-semibold">${{ o.total }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="bg-white rounded-xl border overflow-hidden">
        <div class="p-4 border-b font-semibold text-sm">Item Ledger (Stock In / Out)</div>
        <table class="w-full text-sm">
          <thead class="bg-slate-50 border-b"><tr class="text-left"><th class="p-3">Product</th><th class="p-3">Variant</th><th class="p-3">In</th><th class="p-3">Out</th></tr></thead>
          <tbody>
            <tr v-for="l in ledgers" :key="l.id" class="border-b last:border-b-0">
              <td class="p-3">{{ l.product?.product_name }}</td>
              <td class="p-3 text-slate-500">{{ l.color?.color_name }} / {{ l.size?.gender_group?.group_name ? `${l.size.gender_group.group_name} ${l.size.size_name}` : l.size?.size_name }}</td>
              <td class="p-3 text-emerald-700 font-semibold">{{ l.quantity_stockin || '-' }}</td>
              <td class="p-3 text-red-600 font-semibold">{{ l.quantity_stockout || '-' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </AdminLayout>
</template>
