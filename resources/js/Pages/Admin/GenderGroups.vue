<script setup>
import { ref, computed, watch } from "vue";
import { useForm, router } from "@inertiajs/vue3";
import AdminLayout from "@/Layouts/AdminLayout.vue";

const props = defineProps({
    genderGroups: { type: Array, default: () => [] },
    trashed: { type: Array, default: () => [] },
});

const perPageOptions = [5, 10, 25, 50, "all"];

const form = useForm({ group_name: "", remarks: "" });
const editingGroup = ref(null);
const previewGroup = ref(null);
const confirmDeleteId = ref(null);

const search = ref("");
const perPage = ref(5);
const currentPage = ref(1);

const filteredGroups = computed(() => {
    const term = search.value.trim().toLowerCase();
    if (!term) return props.genderGroups;
    return props.genderGroups.filter(
        (g) =>
            (g.group_name || "").toLowerCase().includes(term) ||
            (g.remarks || "").toLowerCase().includes(term),
    );
});

const effectivePerPage = computed(() =>
    perPage.value === "all"
        ? Math.max(1, filteredGroups.value.length)
        : Number(perPage.value),
);

const totalPages = computed(() =>
    Math.max(1, Math.ceil(filteredGroups.value.length / effectivePerPage.value)),
);

const paginatedGroups = computed(() => {
    if (perPage.value === "all") return filteredGroups.value;
    const start = (currentPage.value - 1) * effectivePerPage.value;
    return filteredGroups.value.slice(start, start + effectivePerPage.value);
});

const showingFrom = computed(() => {
    if (!filteredGroups.value.length) return 0;
    return perPage.value === "all"
        ? 1
        : (currentPage.value - 1) * effectivePerPage.value + 1;
});

const showingTo = computed(() => {
    if (!filteredGroups.value.length) return 0;
    return perPage.value === "all"
        ? filteredGroups.value.length
        : Math.min(filteredGroups.value.length, currentPage.value * effectivePerPage.value);
});

const pageNumbers = computed(() =>
    Array.from({ length: totalPages.value }, (_, i) => i + 1),
);

watch(search, () => {
    currentPage.value = 1;
});

watch([perPage, () => filteredGroups.value.length], () => {
    if (currentPage.value > totalPages.value) currentPage.value = totalPages.value;
});

const changePerPage = (value) => {
    perPage.value = value === "all" ? "all" : Number(value);
    currentPage.value = 1;
};

const goToPage = (page) => {
    currentPage.value = Math.min(totalPages.value, Math.max(1, page));
};

const getSerialNo = (index) =>
    perPage.value === "all"
        ? index + 1
        : (currentPage.value - 1) * effectivePerPage.value + index + 1;

const resetForm = () => {
    editingGroup.value = null;
    form.reset();
    form.clearErrors();
};

const openEdit = (group) => {
    previewGroup.value = null;
    editingGroup.value = group;
    form.clearErrors();
    form.group_name = group.group_name;
    form.remarks = group.remarks || "";
};

const submit = () => {
    if (editingGroup.value) {
        form.put(`/admin/gender-groups/${editingGroup.value.id}`, {
            preserveScroll: true,
            onSuccess: resetForm,
        });
        return;
    }
    form.post("/admin/gender-groups", {
        preserveScroll: true,
        onSuccess: resetForm,
    });
};

const trashGroup = (id) =>
    router.delete(`/admin/gender-groups/${id}`, { preserveScroll: true });

const restoreGroup = (id) => {
    confirmDeleteId.value = null;
    router.post(`/admin/gender-groups/${id}/restore`, {}, { preserveScroll: true });
};

const forceDeleteGroup = (id) => {
    confirmDeleteId.value = null;
    router.delete(`/admin/gender-groups/${id}/force`, { preserveScroll: true });
};
</script>

<template>
    <Head title="Gender Groups" />
    <AdminLayout>
        <h1 class="text-2xl font-bold mb-6">Gender Groups</h1>

        <section class="grid lg:grid-cols-3 gap-6">
            <form
                @submit.prevent="submit"
                class="bg-white rounded-xl border border-slate-200 p-4 space-y-4 h-fit text-sm"
            >
                <div class="flex items-center justify-between">
                    <h2 class="font-semibold text-base">
                        {{ editingGroup ? "Edit Gender Group" : "Add Gender Group" }}
                    </h2>
                    <button
                        v-if="editingGroup"
                        type="button"
                        @click="resetForm"
                        class="text-xs text-slate-500 hover:text-slate-800 hover:underline"
                    >
                        Cancel
                    </button>
                </div>

                <div>
                    <label
                        for="group_name"
                        class="block text-xs font-medium text-slate-600 mb-1"
                        >Group Name</label
                    >
                    <input
                        id="group_name"
                        v-model="form.group_name"
                        required
                        maxlength="60"
                        placeholder="e.g. Male, Female, Boyz, Girls"
                        class="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <p
                        v-if="form.errors.group_name"
                        class="text-xs text-red-600 mt-1"
                    >
                        {{ form.errors.group_name }}
                    </p>
                </div>

                <div>
                    <label
                        for="group_remarks"
                        class="block text-xs font-medium text-slate-600 mb-1"
                        >Remarks</label
                    >
                    <textarea
                        id="group_remarks"
                        v-model="form.remarks"
                        rows="3"
                        maxlength="500"
                        placeholder="Optional notes for this group..."
                        class="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <p
                        v-if="form.errors.remarks"
                        class="text-xs text-red-600 mt-1"
                    >
                        {{ form.errors.remarks }}
                    </p>
                </div>

                <button
                    type="submit"
                    :disabled="form.processing"
                    class="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white py-2 rounded-lg font-medium"
                >
                    {{
                        form.processing
                            ? "Saving..."
                            : editingGroup
                              ? "Update Group"
                              : "Save Group"
                    }}
                </button>
            </form>

            <div class="lg:col-span-2 space-y-6">
                <!-- Gender Group Lists Table -->
                <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
                    <div
                        class="p-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3"
                    >
                        <span class="font-semibold text-sm"
                            >Gender Group Lists ({{ filteredGroups.length }})</span
                        >
                        <div class="flex flex-wrap items-center gap-3 text-xs">
                            <input
                                v-model="search"
                                type="search"
                                placeholder="Search group name or remarks..."
                                aria-label="Search gender groups"
                                class="border border-slate-300 rounded-md px-2.5 py-1.5 w-56 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <div class="flex items-center gap-2 text-slate-600">
                                <label for="group_per_page">Show</label>
                                <select
                                    id="group_per_page"
                                    :value="perPage"
                                    @change="changePerPage($event.target.value)"
                                    class="border border-slate-300 rounded-md px-2 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option
                                        v-for="opt in perPageOptions"
                                        :key="opt"
                                        :value="opt"
                                    >
                                        {{ opt === "all" ? "All" : opt }}
                                    </option>
                                </select>
                                <span>entries</span>
                            </div>
                        </div>
                    </div>

                    <div class="overflow-x-auto">
                        <table class="w-full text-sm">
                            <caption class="sr-only">Gender Group Lists</caption>
                            <thead
                                class="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase"
                            >
                                <tr>
                                    <th class="p-3 text-left w-16">SL No</th>
                                    <th class="p-3 text-left">Group Name</th>
                                    <th class="p-3 text-left">Remarks</th>
                                    <th class="p-3 text-right w-36">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-if="!paginatedGroups.length">
                                    <td
                                        colspan="4"
                                        class="p-6 text-center text-slate-500"
                                    >
                                        {{
                                            search.trim()
                                                ? "No matching gender groups found."
                                                : "No gender groups yet."
                                        }}
                                    </td>
                                </tr>
                                <tr
                                    v-for="(g, index) in paginatedGroups"
                                    :key="g.id"
                                    class="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/70"
                                >
                                    <td class="p-3 text-slate-500 font-medium">
                                        {{ getSerialNo(index) }}
                                    </td>
                                    <td class="p-3 font-medium">
                                        {{ g.group_name }}
                                    </td>
                                    <td
                                        class="p-3 text-slate-500 max-w-60 truncate"
                                        :title="g.remarks || ''"
                                    >
                                        {{ g.remarks || "—" }}
                                    </td>
                                    <td class="p-3">
                                        <div class="flex items-center justify-end gap-1.5">
                                            <button
                                                type="button"
                                                @click="previewGroup = g"
                                                title="Preview"
                                                aria-label="Preview gender group"
                                                class="p-1.5 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                                            >
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    class="w-4 h-4"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                    stroke-width="2"
                                                >
                                                    <path
                                                        stroke-linecap="round"
                                                        stroke-linejoin="round"
                                                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                                    />
                                                    <circle cx="12" cy="12" r="3" />
                                                </svg>
                                            </button>
                                            <button
                                                type="button"
                                                @click="openEdit(g)"
                                                title="Edit"
                                                aria-label="Edit gender group"
                                                class="p-1.5 rounded-md border border-blue-200 text-blue-600 hover:bg-blue-50 hover:text-blue-800"
                                            >
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    class="w-4 h-4"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                    stroke-width="2"
                                                >
                                                    <path
                                                        stroke-linecap="round"
                                                        stroke-linejoin="round"
                                                        d="M16.862 3.487a2.25 2.25 0 113.182 3.182L7.5 19.213 3 20.5l1.287-4.5L16.862 3.487z"
                                                    />
                                                </svg>
                                            </button>
                                            <button
                                                type="button"
                                                @click="trashGroup(g.id)"
                                                title="Delete"
                                                aria-label="Trash gender group"
                                                class="p-1.5 rounded-md border border-red-200 text-red-600 hover:bg-red-50 hover:text-red-800"
                                            >
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    class="w-4 h-4"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                    stroke-width="2"
                                                >
                                                    <path
                                                        stroke-linecap="round"
                                                        stroke-linejoin="round"
                                                        d="M3 6h18M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14zM10 11v6M14 11v6"
                                                    />
                                                </svg>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div
                        v-if="filteredGroups.length"
                        class="px-3 py-2.5 border-t border-slate-200 bg-slate-50/50 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600"
                    >
                        <div>
                            Showing <strong>{{ showingFrom }}</strong>–<strong>{{
                                showingTo
                            }}</strong>
                            of <strong>{{ filteredGroups.length }}</strong>
                        </div>
                        <div
                            v-if="perPage !== 'all' && totalPages > 1"
                            class="flex items-center gap-1"
                        >
                            <button
                                type="button"
                                @click="goToPage(currentPage - 1)"
                                :disabled="currentPage === 1"
                                class="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                Prev
                            </button>
                            <button
                                v-for="page in pageNumbers"
                                :key="page"
                                type="button"
                                @click="goToPage(page)"
                                :class="[
                                    'px-2.5 py-1 rounded border',
                                    page === currentPage
                                        ? 'bg-blue-600 border-blue-600 text-white font-semibold'
                                        : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100',
                                ]"
                            >
                                {{ page }}
                            </button>
                            <button
                                type="button"
                                @click="goToPage(currentPage + 1)"
                                :disabled="currentPage === totalPages"
                                class="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Gender Group Trash -->
                <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
                    <div
                        class="p-3 border-b border-slate-200 font-semibold text-sm flex items-center justify-between"
                    >
                        <span>Trashed Gender Groups ({{ trashed.length }})</span>
                        <span
                            v-if="trashed.length"
                            class="text-xs font-normal text-slate-500"
                            >Restore or permanently delete</span
                        >
                    </div>
                    <div class="overflow-x-auto">
                        <table class="w-full text-sm">
                            <thead
                                class="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase"
                            >
                                <tr>
                                    <th class="p-3 text-left w-16">SL No</th>
                                    <th class="p-3 text-left">Group Name</th>
                                    <th class="p-3 text-left">Remarks</th>
                                    <th class="p-3 text-right w-56">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-if="!trashed.length">
                                    <td
                                        colspan="4"
                                        class="p-5 text-center text-slate-500"
                                    >
                                        Gender group trash is empty.
                                    </td>
                                </tr>
                                <tr
                                    v-for="(g, index) in trashed"
                                    :key="g.id"
                                    class="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/70"
                                >
                                    <td class="p-3 text-slate-500">{{ index + 1 }}</td>
                                    <td class="p-3 text-slate-700">
                                        {{ g.group_name }}
                                    </td>
                                    <td class="p-3 text-slate-500 max-w-48 truncate">
                                        {{ g.remarks || "—" }}
                                    </td>
                                    <td class="p-3">
                                        <div
                                            v-if="confirmDeleteId === g.id"
                                            class="flex items-center justify-end gap-1.5 text-xs"
                                        >
                                            <span class="text-slate-600"
                                                >Delete forever?</span
                                            >
                                            <button
                                                type="button"
                                                @click="forceDeleteGroup(g.id)"
                                                class="px-2 py-1 rounded-md bg-red-600 hover:bg-red-700 text-white font-medium"
                                            >
                                                Confirm
                                            </button>
                                            <button
                                                type="button"
                                                @click="confirmDeleteId = null"
                                                class="px-2 py-1 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-slate-700"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                        <div
                                            v-else
                                            class="flex items-center justify-end gap-1.5 text-xs"
                                        >
                                            <button
                                                type="button"
                                                @click="restoreGroup(g.id)"
                                                class="inline-flex items-center gap-1 px-2 py-1.5 rounded-md border border-emerald-200 text-emerald-700 hover:bg-emerald-50 font-medium"
                                            >
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    class="w-3.5 h-3.5"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                    stroke-width="2"
                                                >
                                                    <path
                                                        stroke-linecap="round"
                                                        stroke-linejoin="round"
                                                        d="M4 4v5h5M20 12a8 8 0 11-2.34-5.66L20 9"
                                                    />
                                                </svg>
                                                Restore
                                            </button>
                                            <button
                                                type="button"
                                                @click="confirmDeleteId = g.id"
                                                class="inline-flex items-center gap-1 px-2 py-1.5 rounded-md border border-red-200 text-red-600 hover:bg-red-50 font-medium"
                                            >
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    class="w-3.5 h-3.5"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                    stroke-width="2"
                                                >
                                                    <path
                                                        stroke-linecap="round"
                                                        stroke-linejoin="round"
                                                        d="M6 18L18 6M6 6l12 12"
                                                    />
                                                </svg>
                                                Permanent Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </section>

        <!-- Preview Modal -->
        <div
            v-if="previewGroup"
            class="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
            @click.self="previewGroup = null"
        >
            <div class="bg-white rounded-xl shadow-xl max-w-md w-full overflow-hidden">
                <div
                    class="px-4 py-3 border-b border-slate-200 flex items-center justify-between"
                >
                    <h2 class="font-semibold text-base">Gender Group Preview</h2>
                    <button
                        type="button"
                        @click="previewGroup = null"
                        aria-label="Close preview"
                        class="text-slate-400 hover:text-slate-700 text-xl leading-none"
                    >
                        &times;
                    </button>
                </div>
                <div class="p-4 space-y-4">
                    <div
                        class="h-24 rounded-lg border border-slate-200 bg-slate-100 flex items-center justify-center text-2xl font-bold text-slate-800"
                    >
                        {{ previewGroup.group_name }}
                    </div>
                    <div class="text-sm space-y-1.5">
                        <div>
                            <span class="text-slate-500">ID:</span>
                            <strong> #{{ previewGroup.id }}</strong>
                        </div>
                        <div>
                            <span class="text-slate-500">Group Name:</span>
                            <strong> {{ previewGroup.group_name }}</strong>
                        </div>
                        <div>
                            <span class="text-slate-500">Remarks:</span>
                            <p class="text-slate-700 mt-0.5 whitespace-pre-wrap">
                                {{ previewGroup.remarks || "—" }}
                            </p>
                        </div>
                    </div>
                </div>
                <div
                    class="px-4 py-3 bg-slate-50 border-t border-slate-200 flex justify-end gap-2 text-sm"
                >
                    <button
                        type="button"
                        @click="openEdit(previewGroup)"
                        class="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium"
                    >
                        Edit Group
                    </button>
                    <button
                        type="button"
                        @click="previewGroup = null"
                        class="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    </AdminLayout>
</template>
