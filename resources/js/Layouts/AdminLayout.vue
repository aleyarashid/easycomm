<script setup>
import { computed } from 'vue';
import { usePage, router } from '@inertiajs/vue3';

const page = usePage();
const flash = computed(() => page.props.flash ?? {});
const user = computed(() => page.props.auth?.user);
const links = [
  ['Dashboard', '/admin'],
  ['Orders', '/admin/orders'],
  ['Products', '/admin/products'],
  ['Categories', '/admin/categories'],
  ['Subcategories', '/admin/subcategories'],
  ['Gender Groups', '/admin/gender-groups'],
  ['Units', '/admin/units'],
  ['Discounts', '/admin/discounts'],
  ['Colors & Sizes', '/admin/variations'],
  ['Coupons', '/admin/coupons'],
  ['Reviews', '/admin/reviews'],
  ['Wishlists', '/admin/wishlists'],
  ['Home Sliders', '/admin/sliders'],
  ['SEO & Pages', '/admin/seo-settings'],
  ['FAQs', '/admin/faqs'],
  ['Users', '/admin/users'],
];
const logout = () => router.post('/logout');
</script>

<template>
  <div class="min-h-screen flex flex-col bg-slate-50">
    <header class="h-14 bg-slate-900 text-white px-4 flex items-center justify-between">
      <Link href="/admin" class="font-bold">EasyCommerce Admin</Link>
      <div class="flex items-center gap-3 text-sm">
        <Link href="/" class="text-slate-300 hover:text-white">View Store</Link>
        <span v-if="user" class="text-slate-400">{{ user.name }}</span>
        <button @click="logout" class="px-2.5 py-1 rounded border border-red-400/50 text-red-300 hover:bg-red-900/30">Sign Out</button>
      </div>
    </header>

    <div class="flex flex-1">
      <aside class="w-56 bg-slate-900 text-slate-300 p-3 space-y-1 text-sm hidden md:block">
        <Link
          v-for="[label, href] in links"
          :key="href"
          :href="href"
          class="block px-3 py-2 rounded hover:bg-slate-800 hover:text-white"
        >
          {{ label }}
        </Link>
      </aside>
      <main class="flex-1 p-6">
        <div v-if="flash.success" class="mb-4 p-3 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">{{ flash.success }}</div>
        <div v-if="flash.error" class="mb-4 p-3 rounded bg-red-50 border border-red-200 text-red-800 text-sm">{{ flash.error }}</div>
        <div v-if="flash.info" class="mb-4 p-3 rounded bg-blue-50 border border-blue-200 text-blue-800 text-sm">{{ flash.info }}</div>
        <slot />
      </main>
    </div>
  </div>
</template>
