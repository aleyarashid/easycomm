<script setup>
import { computed } from 'vue';
import { Head } from '@inertiajs/vue3';

const props = defineProps({
    seo: { type: Object, default: () => ({}) },
    fallbackTitle: { type: String, default: 'EasyCommerce' },
});

const title = computed(() => props.seo?.title || props.fallbackTitle);
const description = computed(
    () =>
        props.seo?.description ||
        'Shop curated apparel, footwear, electronics, and accessories at EasyCommerce.',
);
const keywords = computed(() => props.seo?.keywords || '');
const ogTitle = computed(() => props.seo?.og_title || title.value);
const ogDescription = computed(() => props.seo?.og_description || description.value);
const ogType = computed(() => props.seo?.og_type || 'website');
const canonical = computed(() => {
    if (props.seo?.canonical) return props.seo.canonical;
    if (typeof window !== 'undefined') return window.location.origin + window.location.pathname;
    return '';
});
const ogImage = computed(() => {
    const raw = props.seo?.og_image;
    if (!raw) return '';
    if (/^https?:\/\//i.test(raw)) return raw;
    if (typeof window !== 'undefined') return window.location.origin + raw;
    return raw;
});
</script>

<template>
    <Head :title="title">
        <meta name="description" :content="description" />
        <meta v-if="keywords" name="keywords" :content="keywords" />
        <meta property="og:type" :content="ogType" />
        <meta property="og:site_name" content="EasyCommerce" />
        <meta property="og:title" :content="ogTitle" />
        <meta property="og:description" :content="ogDescription" />
        <meta v-if="ogImage" property="og:image" :content="ogImage" />
        <meta v-if="canonical" property="og:url" :content="canonical" />
        <link v-if="canonical" rel="canonical" :href="canonical" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" :content="ogTitle" />
        <meta name="twitter:description" :content="ogDescription" />
        <meta v-if="ogImage" name="twitter:image" :content="ogImage" />
    </Head>
</template>
