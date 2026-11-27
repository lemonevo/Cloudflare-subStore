<template>
  <div class="app-layout-wrapper" :class="{ 'has-tabbar': shouldShowTabBar }">
    <div class="app-layout-inner">
      <router-view />
    </div>
  </div>
  <TabBar v-if="shouldShowTabBar" />
</template>

<script lang="ts" setup>
import TabBar from '@/components/TabBar.vue';
import { useWideScreenNarrowMode } from '@/hooks/useWideScreenNarrowMode';

const { shouldShowTabBar } = useWideScreenNarrowMode();
</script>

<style scoped lang="scss">
.app-layout-wrapper {
  flex: 1;
  width: 100%;
  box-sizing: border-box;
  padding-top: 56px;
  padding-bottom: 32px;

  @media screen and (min-width: 768px) {
    padding-top: 64px;
    padding-bottom: 40px;
  }

  &.has-tabbar {
    padding-bottom: calc(72px + env(safe-area-inset-bottom));
  }
}

.app-layout-inner {
  width: 100%;
  max-width: 1360px;
  margin: 0 auto;
  box-sizing: border-box;
  padding: 16px 14px 0;

  @media screen and (min-width: 768px) {
    padding: 24px 28px 0;
  }

  @media screen and (min-width: 1200px) {
    padding: 28px 36px 0;
  }
}
</style>
