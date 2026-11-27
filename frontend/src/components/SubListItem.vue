<template>
  <article
    class="sub-card"
    :class="{ 'is-menu-open': moreMenuOpen }"
    tabindex="0"
    @click="openPreviewPanel"
    @keydown.enter.self="openPreviewPanel"
  >
    <!-- 卡片主体：图标 + 标题 + 类型/标签 + 流量/包含源信息 -->
    <div class="sub-card-body">
      <div
        v-if="appearanceSetting.isShowIcon"
        class="sub-card-avatar"
        role="button"
        tabindex="0"
        :title="t('subPage.actions.preview')"
        @click.stop="compareSub"
        @keydown.enter.self.stop="compareSub"
      >
        <img
          :src="props[props.type].icon || icon"
          :class="{ 'is-muted': !isIconColor }"
          alt=""
        />
      </div>

      <div class="sub-card-info">
        <div class="sub-card-head">
          <h3 class="sub-card-title" :title="displayName">{{ displayName }}</h3>
          <div class="sub-card-badges">
            <span v-if="updateModeBadge" class="mode-badge" :class="`mode-badge--${updateMode}`">
              {{ updateModeBadge }}
            </span>
            <span class="type-badge" :class="`type-badge--${badgeKind}`">
              {{ badgeLabel }}
            </span>
          </div>
        </div>

        <div v-if="tag && tag.length > 0" class="sub-card-tags">
          <span v-for="item in tag" :key="item" class="tag-chip">{{ item }}</span>
        </div>

        <!-- 详情行 -->
        <div class="sub-card-meta">
          <template v-if="type === 'sub'">
            <p class="meta-line" :title="flowPlanName">
              {{ primaryMetaLine }}
            </p>
            <p v-if="secondaryMetaLine" class="meta-subline" :title="flowPlanName">
              {{ secondaryMetaLine }}
            </p>
            <div v-if="flowProgress !== null" class="flow-progress-track">
              <div class="flow-progress-fill" :style="{ width: `${Math.min(100, Math.max(0, flowProgress * 100))}%` }" />
            </div>
          </template>
          <template v-else>
            <p class="meta-line" :title="collectionDetail">{{ collectionDetail }}</p>
            <p v-if="remarkText" class="meta-subline">{{ remarkText }}</p>
          </template>
        </div>
      </div>
    </div>

    <!-- 卡片底部操作栏：单行清晰文字按钮 -->
    <div class="sub-card-actions" @click.stop>
      <button
        type="button"
        class="card-action-btn card-action-btn--primary"
        :title="t('subPage.previewTitle')"
        @click="openPreviewPanel"
      >
        <font-awesome-icon icon="fa-solid fa-link" />
        <span>{{ t('subPage.actions.clients') }}</span>
      </button>

      <button
        type="button"
        class="card-action-btn"
        :title="t('subPage.actions.preview')"
        @click="compareSub"
      >
        <font-awesome-icon icon="fa-solid fa-eye" />
        <span>{{ t('subPage.actions.preview') }}</span>
      </button>

      <button
        type="button"
        class="card-action-btn"
        :title="t('subPage.actions.edit')"
        @click="onClickEdit"
      >
        <font-awesome-icon icon="fa-solid fa-pen-to-square" />
        <span>{{ t('subPage.actions.edit') }}</span>
      </button>

      <div ref="moreMenuRef" class="card-more-wrapper">
        <button
          type="button"
          class="card-action-btn"
          :class="{ 'is-active': moreMenuOpen }"
          :aria-expanded="moreMenuOpen"
          :title="t('subPage.actions.moreActions')"
          @click="toggleMoreMenu"
        >
          <span>{{ t('subPage.actions.more') }}</span>
          <font-awesome-icon icon="fa-solid fa-chevron-down" class="more-chevron" />
        </button>

        <div v-if="moreMenuOpen" class="card-more-menu" role="menu">
          <button
            type="button"
            class="more-menu-item"
            role="menuitem"
            @click="onClickCopyLink"
          >
            <font-awesome-icon icon="fa-solid fa-clone" />
            <span>{{ t('subPage.actions.copyLink') }}</span>
          </button>

          <button
            v-if="props.type === 'sub'"
            type="button"
            class="more-menu-item"
            role="menuitem"
            @click="onClickRefresh"
          >
            <font-awesome-icon icon="fa-solid fa-arrow-rotate-right" />
            <span>{{ t('subPage.actions.refresh') }}</span>
          </button>

          <button
            v-if="appOpenBtnVisible"
            type="button"
            class="more-menu-item"
            role="menuitem"
            @click="openAppUrl"
          >
            <font-awesome-icon icon="fa-solid fa-square-arrow-up-right" />
            <span>{{ t('subPage.actions.openApp') }}</span>
          </button>

          <button
            type="button"
            class="more-menu-item"
            role="menuitem"
            @click="onClickCopyConfig"
          >
            <font-awesome-icon icon="fa-solid fa-paste" />
            <span>{{ t('subPage.actions.cloneConfig') }}</span>
          </button>

          <button
            type="button"
            class="more-menu-item"
            role="menuitem"
            @click="onClickOpenDownload"
          >
            <font-awesome-icon icon="fa-solid fa-file-export" />
            <span>{{ t('subPage.actions.openDownload') }}</span>
          </button>

          <div class="more-menu-divider" />

          <button
            type="button"
            class="more-menu-item more-menu-item--danger"
            role="menuitem"
            @click="onClickDelete"
          >
            <font-awesome-icon icon="fa-solid fa-trash-can" />
            <span>{{ t('subPage.actions.delete') }}</span>
          </button>
        </div>
      </div>
    </div>
  </article>

  <CompareTable
    v-if="compareTableIsVisible"
    :name="name"
    :compare-data="compareData"
    :show-refresh="true"
    @closeCompare="closeCompare"
    @refresh="refreshCompare"
  />

  <nut-dialog
    v-model:visible="previewPanelVisible"
    pop-class="auto-dialog"
    :title="t('subPage.previewTitle')"
    close-on-popstate
    close-on-click-overlay
    :lock-scroll="false"
    no-ok-btn
    no-cancel-btn
  >
    <PreviewPanel
      v-if="previewPanelVisible"
      :name="name"
      :display-name="displayName"
      :type="props.type"
      :general="t('subPage.panel.general')"
      :notify="t('subPage.copyNotify.succeed')"
      :desc="t('subPage.panel.tips.desc')"
    />
  </nut-dialog>
</template>

<script lang="ts" setup>
import { Dialog, Toast } from "@nutui/nutui";
import { onClickOutside, useClipboard } from "@vueuse/core";
import axios from "axios";
import dayjs from "dayjs";
import { storeToRefs } from "pinia";
import { computed, ref, toRaw } from "vue";
import useV3Clipboard from "vue-clipboard3";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";

import { useCloudflareApi } from "@/api/app";
import logoIcon from "@/assets/icons/logo.png";
import logoRedIcon from "@/assets/icons/logo-red.png";
import PreviewPanel from "@/components/PreviewPanel.vue";
import { usePopupRoute } from "@/hooks/usePopupRoute";
import { useAppNotifyStore } from "@/store/appNotify";
import { useGlobalStore } from "@/store/global";
import { useSettingsStore } from "@/store/settings";
import { useSubsStore } from "@/store/subs";
import { getDownloadLink } from "@/utils/downloadLink";
import { getString } from "@/utils/flowTransfer";
import CompareTable from "@/views/CompareTable.vue";

const props = defineProps<{
  type: "sub" | "collection";
  sub?: Sub;
  collection?: Collection;
  disabled?: boolean;
  isDualColumn?: boolean;
}>();

const { copy, isSupported } = useClipboard();
const { toClipboard: copyFallback } = useV3Clipboard();
const { t } = useI18n();

let scrollTop = 0;

const compareTableIsVisible = ref(false);
usePopupRoute(compareTableIsVisible);
const previewPanelVisible = ref(false);
const moreMenuOpen = ref(false);
const moreMenuRef = ref<HTMLElement | null>(null);

onClickOutside(moreMenuRef, () => {
  moreMenuOpen.value = false;
});

const compareData = ref();
const router = useRouter();
const route = useRoute();
const globalStore = useGlobalStore();
const subsStore = useSubsStore();
const cloudflareApi = useCloudflareApi();
const settingsStore = useSettingsStore();
const { appearanceSetting } = storeToRefs(settingsStore);
const { isFlowFetching } = storeToRefs(globalStore);
const { flows } = storeToRefs(subsStore);
const { showNotify } = useAppNotifyStore();

const itemData = computed(() => (props.type === "sub" ? props.sub : props.collection) as any);
const displayName = computed(() => itemData.value?.displayName || itemData.value?.["display-name"] || itemData.value?.name || "");
const name = computed(() => itemData.value?.name || "");
const tag = computed(() => itemData.value?.tag || []);
const remarkText = computed(() => itemData.value?.remark || "");

const icon = computed(() => (appearanceSetting.value.isDefaultIcon ? logoIcon : logoRedIcon));
const isIconColor = computed(() => itemData.value?.isIconColor !== false);

const badgeKind = computed(() => {
  if (props.type === "collection") return "collection";
  return props.sub?.source === "local" ? "local" : "remote";
});

const badgeLabel = computed(() => {
  if (props.type === "collection") return t("specificWord.collectionSub");
  return props.sub?.source === "local"
    ? t("editorPage.subConfig.basic.source.local")
    : t("editorPage.subConfig.basic.source.remote");
});

const updateMode = computed(() => {
  if (props.type !== "sub" || props.sub?.source !== "remote") return "client";
  return String((props.sub as any)?.updateMode || "client");
});

const updateModeBadge = computed(() => {
  if (updateMode.value === "scheduled") {
    const hours = Number((props.sub as any)?.updateIntervalHours) || 6;
    return t("subPage.subItem.scheduledBadge", { hours });
  }
  if (updateMode.value === "manual") {
    return t("subPage.subItem.manualBadge");
  }
  return "";
});

const collectionDetail = computed(() => {
  const nameList = props.collection?.subscriptions || [];
  if (nameList.length === 0) {
    return t("subPage.collectionItem.noSub");
  }
  const displayNameList = nameList.map((subName) => {
    const sub = subsStore.getOneSub(subName);
    return sub?.displayName || sub?.["display-name"] || sub?.name || `${subName}(🚫)`;
  });
  return `${t("subPage.collectionItem.contain")}: ${displayNameList.join(", ")}`;
});

const flow = computed(() => {
  if (props.type !== "sub" || !props.sub) return undefined;
  const urlList = Object.keys(flows.value);
  if (props.sub.source === "local" && !props.sub.subUserinfo) return t("subPage.subItem.local");
  if (isFlowFetching.value && !urlList.includes(props.sub.url)) return t("subPage.subItem.loading");

  const target = toRaw(flows.value[props.sub.url] || flows.value[props.sub.name]);
  if (!target) {
    return { firstLine: t("subPage.subItem.noRecord"), secondLine: "" };
  }
  if (!target?.status) {
    return { firstLine: t("subPage.subItem.flowError"), secondLine: "" };
  }
  if (target.status === "noFlow") {
    return { firstLine: t("subPage.subItem.noFlow"), secondLine: "" };
  }
  if (target.status === "success" && target.data?.usage) {
    let {
      planName,
      appUrl,
      remainingDays,
      expires,
      total,
      usage: { upload, download },
    } = target.data;
    if (target.hideExpire) expires = undefined;

    let progress = 0;
    try {
      progress = (upload + download) / total;
      progress = Number.parseFloat(progress.toFixed(2));
    } catch {}
    if (!(progress >= 0)) progress = 0;

    let secondLine = remainingDays
      ? `${t("subPage.subItem.remainingDays")}: ${remainingDays}${t("subPage.subItem.remainingDaysUnit")}`
      : "";
    let expiresInfo = !expires
      ? t("subPage.subItem.noExpiresInfo")
      : `${t("subPage.subItem.expires")}: ${dayjs.unix(expires).format("YYYY-MM-DD HH:mm")}`;
    if (target.hideExpire) expiresInfo = "";
    if (expiresInfo) {
      secondLine = secondLine ? `${secondLine} · ${expiresInfo}` : expiresInfo;
    }

    return {
      planName,
      appUrl,
      firstLine: `${t(
        target.showRemaining
          ? "subPage.subItem.showRemainingFlow"
          : "subPage.subItem.flow",
      )}: ${getString(
        target.showRemaining ? total - upload - download : upload + download,
        total,
        "B",
      )}`,
      secondLine,
      progress,
    };
  }
  if (target.status === "failed") {
    if (target.error?.code === "NO_FLOW_INFO") {
      return { firstLine: t("subPage.subItem.noFlowInfo"), secondLine: "" };
    }
    return {
      firstLine: `⚠️ ${target.error?.type}`,
      secondLine: `${target.error?.message || ""}`,
    };
  }
  return { firstLine: t("subPage.subItem.noFlowInfo"), secondLine: "" };
});

const flowPlanName = computed(() =>
  typeof flow.value === "object" ? flow.value?.planName : undefined,
);

const flowProgress = computed<number | null>(() => {
  if (typeof flow.value === "object" && typeof flow.value?.progress === "number") {
    return flow.value.progress;
  }
  return null;
});

const primaryMetaLine = computed(() => {
  if (typeof flow.value === "string") return flow.value;
  return flow.value?.firstLine || "";
});

const secondaryMetaLine = computed(() => {
  const parts: string[] = [];
  if (typeof flow.value === "object" && flow.value?.secondLine) {
    parts.push(flow.value.secondLine);
  }
  if (remarkText.value) {
    parts.push(remarkText.value);
  }
  return parts.join(" · ");
});

const appOpenBtnVisible = computed(() =>
  props.type === "sub" && typeof flow.value === "object" && Boolean(flow.value?.appUrl),
);

const toggleMoreMenu = () => {
  moreMenuOpen.value = !moreMenuOpen.value;
};

const openAppUrl = () => {
  moreMenuOpen.value = false;
  if (typeof flow.value === "object" && flow.value?.appUrl) {
    window.open(flow.value.appUrl, "_blank");
  }
};

const openPreviewPanel = () => {
  moreMenuOpen.value = false;
  previewPanelVisible.value = true;
};

const fetchCompareData = async (data?: any) => {
  Toast.loading(t("comparePage.loading"), {
    id: "compare",
    cover: true,
    duration: 1500,
  });
  try {
    const res = await cloudflareApi.previewItem(
      props.type,
      data ?? props.sub ?? props.collection,
    );
    compareData.value = res?.data?.status === "success" ? res.data.data : null;
  } catch (e) {
    console.error(e);
    compareData.value = null;
  }
  await refreshSubFlowsIfNeeded();
  Toast.hide("compare");
};

const openComparePanel = () => {
  scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
  globalStore.setSavedPositions(route.path, { left: 0, top: scrollTop });

  document.querySelector("html")!.style["overflow-y"] = "hidden";
  document.querySelector("html")!.style.height = "100%";
  document.body.style.height = "100%";
  document.body.style["overflow-y"] = "hidden";
  (document.querySelector("#app") as HTMLElement).style["overflow-y"] = "hidden";
  (document.querySelector("#app") as HTMLElement).style.height = "100%";

  compareTableIsVisible.value = true;
};

const closeCompare = () => {
  document.querySelector("html")!.style["overflow-y"] = "";
  document.querySelector("html")!.style.height = "";
  document.body.style.height = "";
  document.body.style["overflow-y"] = "";
  (document.querySelector("#app") as HTMLElement).style["overflow-y"] = "";
  (document.querySelector("#app") as HTMLElement).style.height = "";

  compareTableIsVisible.value = false;
  window.scrollTo({ top: scrollTop, behavior: "instant" as any });
  router.back();
};

const compareSub = async () => {
  moreMenuOpen.value = false;
  await fetchCompareData();
  openComparePanel();
};

const refreshCompare = async () => {
  try {
    const type = props.type === "collection" ? "collection" : "sub";
    const infoRes = await cloudflareApi.getOne(type, name.value);
    const latestData = (infoRes?.data?.status === "success" ? infoRes.data.data : null) ?? (props.sub ?? props.collection);
    await fetchCompareData(latestData);
    subsStore.setOneData(props.type === "collection" ? "collections" : "subs", name.value, latestData);
  } catch (e) {
    console.error(e);
    compareData.value = null;
    Toast.hide("compare");
  }
};

const onClickEdit = () => {
  moreMenuOpen.value = false;
  router.push(`/edit/${props.type}s/${encodeURIComponent(name.value)}`);
};

const onDeleteConfirm = async () => {
  await subsStore.deleteItem(props.type, name.value, "permanent");
};

const onClickDelete = () => {
  moreMenuOpen.value = false;
  Dialog({
    title: t("subPage.deleteItem.title"),
    content: t("subPage.deleteItem.desc", { displayName: displayName.value }),
    cancelText: t("subPage.deleteItem.btn.cancel"),
    okText: t("subPage.deleteItem.btn.confirm"),
    closeOnPopstate: true,
    lockScroll: false,
    onOk: () => onDeleteConfirm(),
  });
};

const onClickCopyConfig = async () => {
  moreMenuOpen.value = false;
  const data: Sub | Collection = JSON.parse(
    JSON.stringify(toRaw(props.type === "sub" ? props.sub : props.collection)),
  );
  data.name += `-copy-${crypto.randomUUID().slice(0, 8)}`;

  Toast.loading(t("subPage.copyConfigNotify.loading"), { id: "copyConfig" });
  await cloudflareApi.createItem(`${props.type}s`, data);
  await subsStore.fetchSubsData();
  Toast.hide("copyConfig");
  showNotify({ title: t("subPage.copyConfigNotify.succeed") });
};

const resolveDownloadLink = async () => {
  try {
    return await getDownloadLink(props.type, name.value);
  } catch (e) {
    if (!axios.isAxiosError(e)) {
      showNotify({ type: "danger", title: t("subPage.copyNotify.linkFailed") });
    }
    return undefined;
  }
};

const onClickCopyLink = async () => {
  moreMenuOpen.value = false;
  const url = await resolveDownloadLink();
  if (!url) return;

  if (isSupported) {
    await copy(url);
  } else {
    await copyFallback(url);
  }
  showNotify({ title: t("subPage.copyNotify.succeed") });
};

const onClickOpenDownload = async () => {
  moreMenuOpen.value = false;
  const url = await resolveDownloadLink();
  if (!url) return;
  window.open(url, "_blank");
};

const onClickRefresh = async () => {
  moreMenuOpen.value = false;
  Toast.loading(t("globalNotify.refresh.loading"), {
    cover: true,
    id: "refresh",
  });
  let succeeded = false;
  try {
    if (props.type === "sub" && props.sub?.source === "remote") {
      await cloudflareApi.syncSource(name.value);
      await subsStore.fetchSubsData();
    } else {
      await cloudflareApi.downloadSource(name.value, { noCache: true });
    }
    succeeded = true;
  } catch (e) {
    console.error(e);
  }
  await refreshSubFlowsIfNeeded(true);
  Toast.hide("refresh");
  if (succeeded) {
    showNotify({ title: t("globalNotify.refresh.succeed") });
  }
};

const refreshSubFlowsIfNeeded = async (force = false) => {
  if (!props.sub) return;
  try {
    await subsStore.fetchFlows([props.sub], { force });
  } catch (e) {
    console.error(e);
  }
};
</script>

<style lang="scss" scoped>
.sub-card {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background: var(--card-color);
  border: 1px solid var(--divider-color);
  border-radius: 14px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  cursor: pointer;
  transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
  height: 100%;
  box-sizing: border-box;

  &:hover {
    border-color: color-mix(in srgb, var(--primary-color) 45%, var(--divider-color));
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
    transform: translateY(-1px);
  }

  &.is-menu-open {
    z-index: 20;
  }
}

.sub-card-body {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 16px 16px 14px;
  min-width: 0;
}

.sub-card-avatar {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  background: var(--background-color);
  border: 1px solid var(--divider-color);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  overflow: hidden;

  img {
    width: 30px;
    height: 30px;
    object-fit: contain;

    &.is-muted {
      opacity: 0.78;
      filter: brightness(var(--img-brightness));
    }
  }
}

.sub-card-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.sub-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-width: 0;
}

.sub-card-title {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  color: var(--primary-text-color);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}

.sub-card-badges {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
}

.mode-badge {
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.5;

  &--scheduled {
    background: color-mix(in srgb, var(--primary-color) 10%, transparent);
    color: var(--primary-color);
    border: 1px solid color-mix(in srgb, var(--primary-color) 28%, transparent);
  }

  &--manual {
    background: color-mix(in srgb, var(--comment-text-color) 12%, transparent);
    color: var(--second-text-color);
    border: 1px solid var(--divider-color);
  }
}

.type-badge {
  flex-shrink: 0;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.5;

  &--remote {
    background: color-mix(in srgb, var(--primary-color) 12%, transparent);
    color: var(--primary-color);
  }

  &--local {
    background: color-mix(in srgb, var(--third-color) 14%, transparent);
    color: var(--third-color);
  }

  &--collection {
    background: color-mix(in srgb, var(--second-color) 14%, transparent);
    color: var(--second-color);
  }
}

.sub-card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.tag-chip {
  padding: 1px 7px;
  border-radius: 6px;
  background: var(--background-color);
  border: 1px solid var(--divider-color);
  color: var(--second-text-color);
  font-size: 11px;
  line-height: 1.5;
}

.sub-card-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;

  .meta-line {
    margin: 0;
    font-size: 13px;
    color: var(--second-text-color);
    line-height: 1.45;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .meta-subline {
    margin: 0;
    font-size: 12px;
    color: var(--comment-text-color);
    line-height: 1.4;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.flow-progress-track {
  margin-top: 4px;
  height: 5px;
  width: 100%;
  border-radius: 999px;
  background: var(--background-color);
  overflow: hidden;
}

.flow-progress-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--primary-color), var(--primary-color-end));
  transition: width 0.25s ease;
}

.sub-card-actions {
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  gap: 6px;
  padding: 11px 14px;
  border-top: 1px solid var(--divider-color);
  background: color-mix(in srgb, var(--background-color) 50%, var(--card-color));
  border-bottom-left-radius: 13px;
  border-bottom-right-radius: 13px;

  @media screen and (max-width: 420px) {
    flex-wrap: wrap;
  }
}

.card-action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 30px;
  padding: 0 10px;
  border-radius: 7px;
  border: 1px solid var(--divider-color);
  background: var(--card-color);
  color: var(--second-text-color);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.15s ease;

  svg {
    width: 12px;
    height: 12px;
    flex-shrink: 0;
  }

  &:hover,
  &.is-active {
    border-color: color-mix(in srgb, var(--primary-color) 45%, var(--divider-color));
    color: var(--primary-color);
    background: color-mix(in srgb, var(--primary-color) 6%, var(--card-color));
  }

  &--primary {
    border-color: color-mix(in srgb, var(--primary-color) 35%, transparent);
    background: color-mix(in srgb, var(--primary-color) 10%, var(--card-color));
    color: var(--primary-color);
    font-weight: 600;

    &:hover {
      background: var(--primary-color);
      border-color: var(--primary-color);
      color: #ffffff;
    }
  }
}

.card-more-wrapper {
  position: relative;
  margin-left: auto;

  .more-chevron {
    width: 10px;
    height: 10px;
  }
}

.card-more-menu {
  position: absolute;
  right: 0;
  top: calc(100% + 6px);
  min-width: 152px;
  padding: 6px;
  border-radius: 10px;
  background: var(--card-color);
  border: 1px solid var(--divider-color);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.14);
  display: flex;
  flex-direction: column;
  gap: 2px;
  z-index: 40;
}

.more-menu-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 8px 10px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--second-text-color);
  font-size: 12px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  white-space: nowrap;

  svg {
    width: 13px;
    height: 13px;
    color: var(--comment-text-color);
    flex-shrink: 0;
  }

  &:hover {
    background: color-mix(in srgb, var(--primary-text-color) 6%, transparent);
    color: var(--primary-text-color);

    svg {
      color: var(--primary-text-color);
    }
  }

  &--danger {
    color: var(--danger-color);

    svg {
      color: var(--danger-color);
    }

    &:hover {
      background: color-mix(in srgb, var(--danger-color) 10%, transparent);
      color: var(--danger-color);

      svg {
        color: var(--danger-color);
      }
    }
  }
}

.more-menu-divider {
  height: 1px;
  margin: 4px 0;
  background: var(--divider-color);
}
</style>
