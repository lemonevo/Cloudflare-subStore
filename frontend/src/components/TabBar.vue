<template>
  <nav class="tab-bar-wrapper" aria-label="Mobile Navigation">
    <button
      v-for="item in navItems"
      :key="item.path"
      type="button"
      class="tab-item"
      :class="{ active: activeTab === item.index }"
      @click="router.push(item.path)"
    >
      <font-awesome-icon class="tab-icon" :icon="item.icon" />
      <span class="tab-label">{{ item.label }}</span>
    </button>
  </nav>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';

const route = useRoute();
const router = useRouter();
const { t } = useI18n();
const routeList = ['/subs', '/tools', '/my'];
const activeTab = ref(0);

const navItems = computed(() => [
  { index: 0, path: '/subs', icon: 'fa-solid fa-layer-group', label: t('tabBar.sub') },
  { index: 1, path: '/tools', icon: 'fa-solid fa-wrench', label: t('tabBar.tools') },
  { index: 2, path: '/my', icon: 'fa-solid fa-gear', label: t('tabBar.my') },
]);

watch(
  () => route.path,
  (newPath) => {
    const idx = routeList.indexOf(newPath);
    if (idx !== -1) activeTab.value = idx;
  },
  { immediate: true },
);
</script>

<style lang="scss" scoped>
.tab-bar-wrapper {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 101;
  display: flex;
  align-items: center;
  justify-content: space-around;
  height: calc(58px + env(safe-area-inset-bottom));
  padding-bottom: env(safe-area-inset-bottom);
  background: var(--tab-bar-color);
  backdrop-filter: blur(var(--tab-bar-blur));
  -webkit-backdrop-filter: blur(var(--tab-bar-blur));
  border-top: 1px solid var(--divider-color);

  @media screen and (min-width: 768px) {
    display: none !important;
  }
}

.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 100%;
  border: 0;
  background: transparent;
  color: var(--comment-text-color);
  cursor: pointer;

  .tab-icon {
    font-size: 18px;
  }

  .tab-label {
    font-size: 11px;
    font-weight: 600;
  }

  &.active {
    color: var(--primary-color);
  }
}
</style>
