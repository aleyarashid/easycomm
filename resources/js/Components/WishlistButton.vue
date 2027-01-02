<script setup>
import { computed } from 'vue';
import { router, usePage } from '@inertiajs/vue3';

const props = defineProps({
    productId: { type: Number, required: true },
    label: { type: Boolean, default: false },
});

const page = usePage();
const user = computed(() => page.props.auth?.user);
const isSaved = computed(() =>
    (page.props.wishlistProductIds || []).includes(Number(props.productId)),
);

const toggle = () => {
    if (!user.value) {
        router.visit('/login');
        return;
    }
    router.post(
        '/wishlist/toggle',
        { product_id: props.productId },
        { preserveScroll: true },
    );
};
</script>

<template>
    <button
        type="button"
        @click.prevent.stop="toggle"
        :title="isSaved ? 'Remove from wishlist' : 'Add to wishlist'"
        :aria-label="isSaved ? 'Remove from wishlist' : 'Add to wishlist'"
        :class="[
            'inline-flex items-center justify-center gap-1.5 rounded-lg border transition text-sm',
            label ? 'px-3 py-2 font-medium' : 'p-1.5',
            isSaved
                ? 'border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100'
                : 'border-slate-200 bg-white/95 text-slate-600 hover:text-rose-600 hover:border-rose-200',
        ]"
    >
        <svg
            xmlns="http://www.w3.org/2000/svg"
            class="w-4 h-4"
            :fill="isSaved ? 'currentColor' : 'none'"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2"
        >
            <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
            />
        </svg>
        <span v-if="label">{{ isSaved ? 'Saved' : 'Wishlist' }}</span>
    </button>
</template>
