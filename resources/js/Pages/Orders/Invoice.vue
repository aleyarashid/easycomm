<script setup>
defineProps({ order: Object });
const print = () => window.print();
</script>

<template>
  <Head :title="`Invoice ${order.order_code}`" />
  <div class="max-w-3xl mx-auto p-8 bg-white min-h-screen text-sm">
    <div class="flex justify-between items-start mb-8">
      <div>
        <h1 class="text-2xl font-bold">EasyCommerce</h1>
        <p class="text-slate-500">Order Invoice</p>
      </div>
      <div class="text-right">
        <div class="text-lg font-bold">{{ order.order_code }}</div>
        <div class="text-slate-500">{{ new Date(order.created_at).toLocaleDateString() }}</div>
      </div>
    </div>

    <div v-if="order.billing" class="mb-6">
      <div class="uppercase text-xs text-slate-500 font-semibold">Billed To</div>
      <div class="font-semibold mt-1">{{ order.billing.name }}</div>
      <div>{{ order.billing.email }} &middot; {{ order.billing.mobile }}</div>
      <div>{{ order.billing.address }} — {{ order.billing.city?.name }}, {{ order.billing.country?.name }}</div>
    </div>

    <table class="w-full border-collapse border mb-6">
      <thead class="bg-slate-50">
        <tr>
          <th class="border p-2 text-left">Item</th>
          <th class="border p-2 text-left">Variant</th>
          <th class="border p-2 text-right">Price</th>
          <th class="border p-2 text-right">Qty</th>
          <th class="border p-2 text-right">Total</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in order.items" :key="item.id">
          <td class="border p-2">{{ item.product?.product_name }}</td>
          <td class="border p-2">{{ item.color?.color_name }} / {{ item.size?.gender_group?.group_name ? `${item.size.gender_group.group_name} ${item.size.size_name}` : item.size?.size_name }}</td>
          <td class="border p-2 text-right">${{ item.price }}</td>
          <td class="border p-2 text-right">{{ item.quantity }}</td>
          <td class="border p-2 text-right">${{ item.price * item.quantity }}</td>
        </tr>
      </tbody>
    </table>

    <div class="ml-auto w-64 space-y-1">
      <div class="flex justify-between"><span>Subtotal</span><span>${{ order.sub_total }}</span></div>
      <div class="flex justify-between"><span>Discount</span><span>-${{ order.discount }}</span></div>
      <div class="flex justify-between"><span>Shipping</span><span>${{ order.charge }}</span></div>
      <div class="flex justify-between font-bold text-base border-t pt-2"><span>Total</span><span>${{ order.total }}</span></div>
    </div>

    <div class="mt-8 text-right no-print">
      <button @click="print" class="px-4 py-2 rounded bg-blue-600 text-white">Print / Save PDF</button>
    </div>
  </div>
</template>
