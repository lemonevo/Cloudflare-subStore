<template>
  <SideBar v-show="shouldShowSideBar" />
  <div class="app-shell" :class="{ 'has-sidebar': shouldShowSideBar }">
    <NavBar />
    <main class="page-body">
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
import SideBar from "@/components/SideBar.vue";
import NavBar from "@/components/NavBar.vue";
import { useCloudflareApi } from "@/api/app";
import { useWideScreenNarrowMode } from "@/hooks/useWideScreenNarrowMode";
import { useThemes } from "@/hooks/useThemes";
import { useGlobalStore } from "@/store/global";
import { useSubsStore } from "@/store/subs";
import { getFlowsUrlList } from "@/utils/getFlowsUrlList";
import { initStores } from "@/utils/initApp";
import { storeToRefs } from "pinia";
import { ref, watchEffect, onMounted, onUnmounted } from "vue";

const subsStore = useSubsStore();
const globalStore = useGlobalStore();
const cloudflareApi = useCloudflareApi();
const { shouldShowSideBar } = useWideScreenNarrowMode();

const { subs, flows } = storeToRefs(subsStore);

const allLength = ref(null);
const syncingScheduledIds = new Set<string>();
let scheduledTimer: ReturnType<typeof setInterval> | null = null;

const runScheduledSyncCheck = async () => {
  const now = Date.now();
  let didSync = false;
  for (const sub of subs.value as any[]) {
    if (sub?.source !== "remote" || sub?.updateMode !== "scheduled" || !sub?.name) continue;
    if (syncingScheduledIds.has(sub.name)) continue;
    const intervalHours = Math.max(1, Number(sub.updateIntervalHours) || 6);
    const lastSyncedAt = Number(sub.lastSyncedAt) || 0;
    if (lastSyncedAt > 0 && now - lastSyncedAt < intervalHours * 3600 * 1000) continue;

    syncingScheduledIds.add(sub.name);
    try {
      await cloudflareApi.syncSource(sub.name);
      didSync = true;
    } catch (error) {
      console.error("Scheduled sync failed for", sub.name, error);
    } finally {
      syncingScheduledIds.delete(sub.name);
    }
  }
  if (didSync) {
    await subsStore.fetchSubsData();
  }
};

useThemes();

onMounted(() => {
  initStores(true, true).then(() => {
    setTimeout(() => {
      runScheduledSyncCheck();
    }, 3000);
  });
  scheduledTimer = setInterval(() => {
    runScheduledSyncCheck();
  }, 60 * 1000);
});

onUnmounted(() => {
  if (scheduledTimer) {
    clearInterval(scheduledTimer);
    scheduledTimer = null;
  }
});

watchEffect(() => {
  const flowKeys = getFlowsUrlList(subs.value).map(([url]) => url);
  allLength.value = flowKeys.length;
  globalStore.setFlowFetching(
    flowKeys.some(url => !(url in flows.value)),
  );
});
</script>

<style lang="scss">
#app {
  font-family: -apple-system, BlinkMacSystemFont, "Inter", "PingFang SC",
    "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  width: 100%;
  background: var(--background-color);
  color: var(--primary-text-color);

  .app-shell {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
    width: 100%;
    transition: padding-left 0.2s ease;

    &.has-sidebar {
      @media screen and (min-width: 768px) {
        padding-left: $sidebar-width-md;
      }

      @media screen and (min-width: 1024px) {
        padding-left: $sidebar-width-lg;
      }
    }
  }

  .page-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    width: 100%;
    min-width: 0;
  }
}
</style>
