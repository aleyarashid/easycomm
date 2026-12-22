<script setup>
import { computed } from 'vue';
import { useForm, usePage } from '@inertiajs/vue3';
import StoreLayout from '@/Layouts/StoreLayout.vue';

const props = defineProps({ carts: Array, subTotal: Number, discountAmount: Number, couponCode: String, countries: Array });
const user = usePage().props.auth?.user;

const form = useForm({
  name: user?.name || '',
  email: user?.email || '',
  mobile: user?.phone || '',
  company: '',
  country_id: props.countries[0]?.id || '',
  city_id: props.countries[0]?.cities?.[0]?.id || '',
  address: user?.address || '',
  zip: '',
  notes: '',
  charge: 10,
  payment_method: 1,
});

const cities = computed(() => props.countries.find((c) => c.id === Number(form.country_id))?.cities || []);
const onCountryChange = () => { form.city_id = cities.value[0]?.id || ''; };
const total = computed(() => Math.max(0, props.subTotal - props.discountAmount + Number(form.charge)));
const submit = () => form.post('/checkout');
</script>

<template>
  <Head title="Checkout" />
  <StoreLayout>
    <div class="max-w-7xl mx-auto px-4 py-8">
      <h1 class="text-2xl font-bold mb-6">Checkout</h1>
      <form @submit.prevent="submit" class="grid lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 bg-white rounded-xl border p-6 grid sm:grid-cols-2 gap-4 text-sm">
          <div class="sm:col-span-2 font-bold text-base">Billing &amp; Shipping</div>
          <input v-model="form.name" required placeholder="Full Name" class="border rounded px-3 py-2" />
          <input v-model="form.email" type="email" required placeholder="Email" class="border rounded px-3 py-2" />
          <input v-model="form.mobile" required placeholder="Phone" class="border rounded px-3 py-2" />
          <input v-model="form.company" placeholder="Company (optional)" class="border rounded px-3 py-2" />
          <select v-model="form.country_id" @change="onCountryChange" required class="border rounded px-3 py-2">
            <option v-for="c in countries" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
          <select v-model="form.city_id" required class="border rounded px-3 py-2">
            <option v-for="ct in cities" :key="ct.id" :value="ct.id">{{ ct.name }}</option>
          </select>
          <input v-model="form.address" required placeholder="Street Address" class="sm:col-span-2 border rounded px-3 py-2" />
          <input v-model="form.zip" placeholder="ZIP / Postal Code" class="border rounded px-3 py-2" />
          <input v-model="form.notes" placeholder="Order Notes" class="border rounded px-3 py-2" />
        </div>

        <div class="bg-white rounded-xl border p-6 space-y-4 text-sm h-fit">
          <div class="font-bold text-base">Summary</div>
          <div class="space-y-1 border-b pb-3">
            <div v-for="item in carts" :key="item.id" class="flex justify-between">
              <span>{{ item.product.product_name }} &times; {{ item.quantity }}</span>
              <span>${{ item.product.after_discount * item.quantity }}</span>
            </div>
          </div>
          <div class="space-y-1">
            <label class="flex gap-2 items-center"><input v-model.number="form.charge" type="radio" :value="10" /> Standard Shipping ($10)</label>
            <label class="flex gap-2 items-center"><input v-model.number="form.charge" type="radio" :value="25" /> Express Shipping ($25)</label>
          </div>
          <div class="space-y-1 border-t pt-3">
            <label class="flex gap-2 items-center"><input v-model.number="form.payment_method" type="radio" :value="1" /> Cash on Delivery</label>
            <label class="flex gap-2 items-center"><input v-model.number="form.payment_method" type="radio" :value="2" /> SSLCommerz (Sandbox)</label>
            <label class="flex gap-2 items-center"><input v-model.number="form.payment_method" type="radio" :value="3" /> Stripe Card (Sandbox)</label>
          </div>
          <div class="border-t pt-3 space-y-1">
            <div class="flex justify-between"><span>Subtotal</span><span>${{ subTotal }}</span></div>
            <div class="flex justify-between"><span>Discount {{ couponCode ? `(${couponCode})` : '' }}</span><span class="text-emerald-700">-${{ discountAmount }}</span></div>
            <div class="flex justify-between"><span>Shipping</span><span>${{ form.charge }}</span></div>
            <div class="flex justify-between font-bold text-base pt-2 border-t"><span>Total</span><span>${{ total }}</span></div>
          </div>
          <button type="submit" :disabled="form.processing" class="w-full bg-blue-600 hover:bg-blue-500 text-white py-2.5 rounded font-medium">
            Place Order
          </button>
        </div>
      </form>
    </div>
  </StoreLayout>
</template>
