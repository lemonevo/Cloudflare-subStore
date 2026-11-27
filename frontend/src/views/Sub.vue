<template>
  <div
    class="sub-page"
    @touchstart="onTouchStart"
    @touchmove="onTouchMove"
    @touchend="onTouchEnd"
  >
    <!-- 添加订阅弹窗（桌面端居中对话框风格） -->
    <nut-popup
      v-model:visible="addSubBtnIsVisible"
      pop-class="add-sub-popup"
      position="center"
      :style="{
        width: 'min(92vw, 480px)',
        padding: '24px',
        borderRadius: '16px',
      }"
      close-icon="close-little"
      z-index="11000"
      closeable
      round
    >
      <div class="add-modal-header">
        <h3>{{ $t('subPage.addSubTitle') }}</h3>
      </div>

      <div class="add-modal-grid">
        <router-link to="/edit/subs/UNTITLED" class="add-option-card" @click="addSubBtnIsVisible = false">
          <div class="add-option-icon">
            <svg-icon name="singleSubs" />
          </div>
          <div class="add-option-body">
            <strong>{{ $t('specificWord.singleSub') }}</strong>
            <span>{{ $t('editorPage.subConfig.basic.source.remote') }} / {{ $t('editorPage.subConfig.basic.source.local') }}</span>
          </div>
        </router-link>

        <router-link to="/edit/collections/UNTITLED" class="add-option-card" @click="addSubBtnIsVisible = false">
          <div class="add-option-icon">
            <svg-icon name="collectionSubs" />
          </div>
          <div class="add-option-body">
            <strong>{{ $t('specificWord.collectionSub') }}</strong>
            <span>{{ $t('subPage.collectionItem.noSub') }}</span>
          </div>
        </router-link>
      </div>

      <div class="add-modal-footer">
        <input ref="fileInput" type="file" accept="application/json,text/json,.json" style="display: none" @change="fileChange">
        <button
          type="button"
          class="import-inline-btn"
          :disabled="restoreIsLoading"
          @click="upload()"
        >
          <font-awesome-icon icon="fa-solid fa-file-import" />
          <span>{{ $t('subPage.import.label') }} JSON</span>
        </button>
        <button type="button" class="import-tip-btn" :title="$t('subPage.import.tipsTitle')" @click="importTips">
          <font-awesome-icon icon="fa-solid fa-circle-question" />
        </button>
      </div>
    </nut-popup>

    <!-- 页面内容：有数据 -->
    <div v-if="hasSubs || hasCollections" class="subs-list-wrapper">
      <!-- 顶部数据概览条 -->
      <section class="overview-strip">
        <div class="overview-stat-card">
          <div class="stat-icon stat-icon--blue">
            <font-awesome-icon icon="fa-solid fa-globe" />
          </div>
          <div class="stat-content">
            <span class="stat-label">{{ $t('specificWord.singleSub') }}</span>
            <strong class="stat-value">{{ subs.length }}</strong>
          </div>
        </div>

        <div class="overview-stat-card">
          <div class="stat-icon stat-icon--amber">
            <font-awesome-icon icon="fa-solid fa-layer-group" />
          </div>
          <div class="stat-content">
            <span class="stat-label">{{ $t('specificWord.collectionSub') }}</span>
            <strong class="stat-value">{{ collections.length }}</strong>
          </div>
        </div>

        <div class="overview-stat-card overview-stat-card--actions">
          <router-link to="/edit/subs/UNTITLED" class="overview-quick-btn">
            <font-awesome-icon icon="fa-solid fa-plus" />
            <span>{{ $t('navBar.pagesTitle.sourceCreate') }}</span>
          </router-link>
          <router-link to="/edit/collections/UNTITLED" class="overview-quick-btn">
            <font-awesome-icon icon="fa-solid fa-layer-group" />
            <span>{{ $t('navBar.pagesTitle.collectionCreate') }}</span>
          </router-link>
        </div>
      </section>

      <!-- 筛选栏 -->
      <div v-if="tags && tags.length > 0" class="subs-toolbar">
        <div class="filter-pills" role="tablist">
          <button
            v-for="i in tags"
            :key="i.value"
            type="button"
            class="filter-pill"
            :class="{ active: i.value === tag }"
            :aria-pressed="i.value === tag"
            @click="setTag(i.value)"
          >
            {{ i.label }}
          </button>
        </div>
      </div>

      <div class="subs-list-container">
        <section v-if="hasSubs && !hasCollections" class="onboarding-card onboarding-inline">
          <div>
            <span class="onboarding-kicker">{{ $t('subPage.onboarding.step2') }}</span>
            <h3>{{ $t('subPage.onboarding.collectionTitle') }}</h3>
            <p>{{ $t('subPage.onboarding.collectionDesc') }}</p>
          </div>
          <router-link to="/edit/collections/UNTITLED" class="onboarding-action">
            <nut-button type="primary" size="small">{{ $t('subPage.onboarding.createCollection') }}</nut-button>
          </router-link>
        </section>

        <!-- 订阅源列表 -->
        <section v-if="filterdSubsCount > 0" class="subs-section">
          <button
            type="button"
            class="section-header"
            :aria-expanded="!isFold('sub')"
            @click="toggleFold('sub')"
          >
            <span class="section-title">{{ $t('specificWord.singleSub') }}</span>
            <span class="section-count">{{ filterdSubsCount }}</span>
            <font-awesome-icon
              class="section-chevron"
              :class="{ folded: isFold('sub') }"
              icon="fa-solid fa-chevron-down"
            />
          </button>

          <draggable
            v-if="!isFold('sub')"
            class="cards-grid"
            v-model="filteredSubs"
            item-key="name"
            :scroll-sensitivity="200"
            :force-fallback="true"
            :scroll-speed="8"
            :scroll="true"
            v-bind="{
              animation: 200,
              disabled: false,
              delay: 250,
              delayOnTouchOnly: true,
              chosenClass: 'chosensub',
              filter: 'button, a, input, .card-more-menu',
              preventOnFilter: false,
            }"
            @change="changeSort('subs', subs)"
            @start="handleDragStart(subs)"
            @end="handleDragEnd(subs)"
          >
            <template #item="{ element }">
              <div :key="element.name" class="draggable-item">
                <SubListItem
                  :sub="element"
                  type="sub"
                  :disabled="swipeDisabled"
                  :is-dual-column="true"
                />
              </div>
            </template>
          </draggable>
        </section>

        <!-- 组合订阅列表 -->
        <section v-if="filterdColsCount > 0" class="subs-section">
          <button
            type="button"
            class="section-header"
            :aria-expanded="!isFold('col')"
            @click="toggleFold('col')"
          >
            <span class="section-title">{{ $t('specificWord.collectionSub') }}</span>
            <span class="section-count">{{ filterdColsCount }}</span>
            <font-awesome-icon
              class="section-chevron"
              :class="{ folded: isFold('col') }"
              icon="fa-solid fa-chevron-down"
            />
          </button>

          <draggable
            v-if="!isFold('col')"
            class="cards-grid"
            v-model="filteredCollections"
            item-key="name"
            :scroll-sensitivity="200"
            :force-fallback="true"
            :scroll-speed="8"
            :scroll="true"
            v-bind="{
              animation: 200,
              disabled: false,
              delay: 250,
              delayOnTouchOnly: true,
              chosenClass: 'chosensub',
              filter: 'button, a, input, .card-more-menu',
              preventOnFilter: false,
            }"
            @change="changeSort('collections', collections)"
            @start="handleDragStart(collections)"
            @end="handleDragEnd(collections)"
          >
            <template #item="{ element }">
              <div :key="element.name" class="draggable-item">
                <SubListItem
                  :collection="element"
                  type="collection"
                  :disabled="swipeDisabled"
                  :is-dual-column="true"
                />
              </div>
            </template>
          </draggable>
        </section>
      </div>
    </div>

    <!-- 没有数据 -->
    <div
      v-if="!isLoading && fetchResult && !hasSubs && !hasCollections"
      class="empty-state-wrapper"
    >
      <section class="onboarding-card onboarding-empty">
        <img class="empty-state-image" :src="logoRedIcon" alt="" />
        <span class="onboarding-kicker">{{ $t('subPage.onboarding.welcome') }}</span>
        <h3>{{ $t('subPage.onboarding.title') }}</h3>
        <p class="onboarding-desc">{{ $t('subPage.onboarding.desc') }}</p>
        <ol class="onboarding-steps">
          <li><strong>1</strong><span>{{ $t('subPage.onboarding.addSource') }}</span></li>
          <li><strong>2</strong><span>{{ $t('subPage.onboarding.addCollection') }}</span></li>
          <li><strong>3</strong><span>{{ $t('subPage.onboarding.copyLink') }}</span></li>
        </ol>
        <div class="onboarding-buttons">
          <router-link to="/edit/subs/UNTITLED" class="onboarding-action">
            <nut-button type="primary">{{ $t('subPage.onboarding.createSource') }}</nut-button>
          </router-link>
          <a href="https://github.com/realchendahuang/sub-store-cloudflare/blob/main/docs/quick-start.md" target="_blank" rel="noreferrer">
            {{ $t('subPage.onboarding.openGuide') }}
          </a>
        </div>
      </section>
    </div>

    <!-- 未登录 / 登录界面 -->
    <div v-if="!isLoading && !fetchResult" class="login-stage">
      <section class="login-card">
        <div class="login-header">
          <div class="login-logo-box">
            <img :src="logoRedIcon" alt="Sub-Store" />
          </div>
          <h2>{{ $t('subPage.loadFailed.title') }}</h2>
          <p>{{ $t('subPage.loadFailed.desc') }}</p>
        </div>

        <div class="login-tabs" role="tablist">
          <button
            type="button"
            class="login-tab-btn"
            :class="{ active: loginMode === 'password' }"
            @click="loginMode = 'password'; loginError = ''"
          >
            {{ $t('subPage.loadFailed.tabPassword') }}
          </button>
          <button
            type="button"
            class="login-tab-btn"
            :class="{ active: loginMode === 'token' }"
            @click="loginMode = 'token'; loginError = ''"
          >
            {{ $t('subPage.loadFailed.tabToken') }}
          </button>
        </div>

        <form v-if="loginMode === 'password'" class="login-form" @submit.prevent="loginWithAccount">
          <div class="login-field">
            <label for="admin-username">{{ $t('subPage.loadFailed.usernameLabel') }}</label>
            <input
              id="admin-username"
              v-model.trim="loginUsername"
              type="text"
              autocomplete="username"
              :placeholder="$t('subPage.loadFailed.usernamePlaceholder')"
              spellcheck="false"
            />
          </div>
          <div class="login-field">
            <label for="admin-password">{{ $t('subPage.loadFailed.passwordLabel') }}</label>
            <input
              id="admin-password"
              v-model="loginPassword"
              type="password"
              autocomplete="current-password"
              :placeholder="$t('subPage.loadFailed.passwordPlaceholder')"
              spellcheck="false"
            />
          </div>
          <p v-if="loginError" class="login-error">{{ loginError }}</p>
          <button
            type="submit"
            class="login-submit-btn"
            :disabled="loginLoading || !loginUsername.trim() || !loginPassword"
          >
            {{ loginLoading ? $t('subPage.loadFailed.loggingIn') : $t('subPage.loadFailed.loginBtn') }}
          </button>
        </form>

        <form v-else class="login-form" @submit.prevent="saveTokenAndRetry">
          <div class="login-field">
            <label for="admin-token">{{ $t('subPage.loadFailed.tokenLabel') }}</label>
            <input
              id="admin-token"
              v-model="adminToken"
              type="password"
              autocomplete="off"
              :placeholder="$t('subPage.loadFailed.tokenPlaceholder')"
              spellcheck="false"
            />
          </div>
          <button
            type="submit"
            class="login-submit-btn"
            :disabled="!adminToken.trim()"
          >
            {{ $t('subPage.loadFailed.saveAndRetry') }}
          </button>
        </form>

        <div class="login-footer">
          <button type="button" class="login-link-btn" @click="refresh">
            <font-awesome-icon icon="fa-solid fa-arrow-rotate-right" />
            <span>{{ $t('subPage.loadFailed.btn') }}</span>
          </button>
          <a
            href="https://github.com/realchendahuang/sub-store-cloudflare/blob/main/docs/deployment.md"
            target="_blank"
            rel="noreferrer"
          >
            {{ $t('subPage.loadFailed.doc') }}
            <font-awesome-icon icon="fa-solid fa-arrow-up-right-from-square" />
          </a>
        </div>
      </section>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { Dialog } from '@nutui/nutui';
import { storeToRefs } from "pinia";
import { computed, onMounted, ref, toRaw, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute } from 'vue-router';
import draggable from "vuedraggable";

import { useCloudflareApi } from "@/api/app";
import logoRedIcon from "@/assets/icons/logo-red.png";
import SubListItem from "@/components/SubListItem.vue";
import { useFilteredDraggableList } from "@/hooks/useFilteredDraggableList";
import { useAppNotifyStore } from "@/store/appNotify";
import { useGlobalStore } from "@/store/global";
import { useListSearchStore } from "@/store/listSearch";
import { useMethodStore } from '@/store/methodStore';
import { useSettingsStore } from '@/store/settings';
import { useSubsStore } from "@/store/subs";
import { initStores } from "@/utils/initApp";
import { adminTokenState, getStoredAdminToken, setStoredAdminToken } from "@/utils/adminToken";
import { listItemMatchesSearch, shouldSearchListRemark } from "@/utils/listSearch";

const { showNotify } = useAppNotifyStore();
const cloudflareApi = useCloudflareApi();
const { t } = useI18n();
const fileInput = ref<HTMLInputElement | null>(null);
const restoreIsLoading = ref(false);
const addSubBtnIsVisible = ref(false);
const adminToken = ref(getStoredAdminToken());
const loginMode = ref<'password' | 'token'>('password');
const loginUsername = ref('admin');
const loginPassword = ref('');
const loginLoading = ref(false);
const loginError = ref('');

watch(adminTokenState, (value) => {
  adminToken.value = value;
});

const methodStore = useMethodStore();
const subsStore = useSubsStore();
const globalStore = useGlobalStore();
const settingsStore = useSettingsStore();
const listSearchStore = useListSearchStore();
const { hasSubs, hasCollections, subs, collections } = storeToRefs(subsStore);
const { appearanceSetting } = storeToRefs(settingsStore);
const { isLoading, fetchResult } = storeToRefs(globalStore);

const swipeDisabled = ref(false);
const touchStartY = ref<number | null>(null);
const touchStartX = ref<number | null>(null);
const sortFailed = ref(false);

const getTag = () => {
  return localStorage.getItem('sub-tag') || 'all';
};
const tag = ref(getTag());

const tags = computed(() => {
  if (!hasSubs.value && !hasCollections.value) return [];
  const set = new Set<string>();
  let localFound = false;
  let remoteFound = false;
  let untaggedFound = false;

  subs.value.forEach(sub => {
    if (sub.source === 'remote') remoteFound = true;
    else localFound = true;
    if (Array.isArray(sub.tag) && sub.tag.length > 0) {
      sub.tag.forEach(i => set.add(i));
    } else {
      untaggedFound = true;
    }
  });
  collections.value.forEach(col => {
    if (Array.isArray(col.tag) && col.tag.length > 0) {
      col.tag.forEach(i => set.add(i));
    } else {
      untaggedFound = true;
    }
  });

  const customTags = Array.from(set).map(i => ({ label: i, value: i }));
  if (customTags.length === 0 && !remoteFound && !localFound) return [];

  const result = [{ label: t("specificWord.all"), value: "all" }, ...customTags];
  if (remoteFound) result.push({ label: t("editorPage.subConfig.basic.source.remote"), value: "remote" });
  if (localFound) result.push({ label: t("editorPage.subConfig.basic.source.local"), value: "local" });
  if (customTags.length > 0 && untaggedFound) result.push({ label: t("specificWord.untagged"), value: "untagged" });

  if (!result.find(i => i.value === tag.value)) {
    tag.value = 'all';
  }
  return result;
});

const shouldShowElementByTag = (element: any) => {
  if (tag.value === 'all') return true;
  if (tag.value === 'untagged') return !Array.isArray(element.tag) || element.tag.length === 0;
  if (tag.value === 'remote') return element.source === 'remote';
  if (tag.value === 'local') return element.source === 'local';
  return element.tag?.includes(tag.value);
};

const shouldShowElement = (element: any) => {
  return shouldShowElementByTag(element)
    && listItemMatchesSearch(element, listSearchStore.normalizedQuery, {
      includeRemark: shouldSearchListRemark(appearanceSetting.value),
    });
};

const filterdSubsCount = computed(() => subs.value.filter(shouldShowElement).length);
const filterdColsCount = computed(() => collections.value.filter(shouldShowElement).length);

const filteredSubs = useFilteredDraggableList(subs, shouldShowElement);
const filteredCollections = useFilteredDraggableList(collections, shouldShowElement);

const onTouchStart = (event: TouchEvent) => {
  touchStartY.value = Math.abs(event.touches[0].clientY);
  touchStartX.value = Math.abs(event.touches[0].clientX);
};

const onTouchMove = (event: TouchEvent) => {
  if (touchStartY.value === null || touchStartX.value === null) return;
  const deltaY = Math.abs(event.changedTouches[0].clientY - touchStartY.value);
  const deltaX = Math.abs(event.changedTouches[0].clientX - touchStartX.value);
  if (deltaX > 2 && deltaY < 10) {
    event.preventDefault();
  }
};

const onTouchEnd = () => {
  touchStartY.value = null;
  touchStartX.value = null;
};

const refresh = async () => {
  await initStores(true, true, { forceFlows: true });
};

const saveTokenAndRetry = async () => {
  loginError.value = '';
  setStoredAdminToken(adminToken.value);
  adminToken.value = getStoredAdminToken();
  await refresh();
};

const loginWithAccount = async () => {
  if (!loginUsername.value.trim() || !loginPassword.value || loginLoading.value) return;
  loginLoading.value = true;
  loginError.value = '';
  try {
    const res = await cloudflareApi.loginWithPassword(loginUsername.value.trim(), loginPassword.value);
    const payload = res?.data as any;
    const token = payload?.data?.token;
    if (payload?.status === 'success' && token) {
      loginPassword.value = '';
      setStoredAdminToken(token);
      await refresh();
    } else {
      loginError.value = t('subPage.loadFailed.invalidCredentials');
    }
  } catch (error: any) {
    const backendMsg = error?.response?.data?.error?.message;
    loginError.value = backendMsg || t('subPage.loadFailed.invalidCredentials');
  } finally {
    loginLoading.value = false;
  }
};

const addSub = () => {
  addSubBtnIsVisible.value = true;
};

const route = useRoute();

const detectAuthMode = async () => {
  try {
    const res = await cloudflareApi.getAuthStatus();
    const passwordEnabled = Boolean((res?.data as any)?.data?.passwordEnabled);
    loginMode.value = passwordEnabled ? 'password' : 'token';
  } catch {
    // 默认保留密码登录标签，用户仍可手动切换
  }
};

watch(fetchResult, (ok) => {
  if (!ok) {
    detectAuthMode();
  }
});

onMounted(() => {
  methodStore.registerMethod("addSub", addSub);
  refreshMissingFlows();
  if (!fetchResult.value) {
    detectAuthMode();
  }
});

const refreshMissingFlows = async () => {
  if (route.path !== "/subs" || isLoading.value || !fetchResult.value) return;
  try {
    await subsStore.fetchFlows(undefined, { missingOnly: true });
  } catch (error) {
    console.error(error);
  }
};

let dragData: any = null;
const changeSort = async (subColl: "subs" | "collections", dataValue: any[]) => {
  try {
    const nameSortArray = dataValue.map((k: { name: string }) => k.name);
    const sortDataRes = await cloudflareApi.reorderItems(
      subColl,
      JSON.parse(JSON.stringify(toRaw(nameSortArray))),
    );
    if (sortDataRes?.data?.status !== "success") {
      sortFailed.value = true;
      showNotify({
        title: t("subPage.sort.failed"),
        type: "danger",
        content: JSON.stringify(sortDataRes),
      });
    }
  } catch {
    sortFailed.value = true;
  }
};

const handleDragStart = (dataValue: any) => {
  swipeDisabled.value = true;
  dragData = dataValue.value;
};

const handleDragEnd = (dataValue: any) => {
  if (sortFailed.value) {
    dataValue.value = dragData;
  } else {
    dragData = null;
  }
  swipeDisabled.value = false;
};

function getFoldState() {
  let states: Record<string, any> = {};
  try {
    const raw = localStorage.getItem('sub-fold');
    states = raw ? JSON.parse(raw) : {};
  } catch {}
  return states;
}
const fold = ref(getFoldState());
const isFold = (type: string) => {
  return Boolean(fold.value?.[type]?.[tag.value]);
};
const toggleFold = (type: string) => {
  if (fold.value?.[type]?.[tag.value]) {
    delete fold.value[type][tag.value];
  } else {
    if (!fold.value[type]) {
      fold.value[type] = {};
    }
    fold.value[type][tag.value] = 1;
  }
  localStorage.setItem('sub-fold', JSON.stringify(fold.value));
};

const setTag = (current: string) => {
  tag.value = current;
  if (current === 'all') {
    localStorage.removeItem('sub-tag');
  } else {
    localStorage.setItem('sub-tag', current);
  }
};

const upload = () => {
  fileInput.value?.click();
};

const fileChange = async (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  target.value = "";
  if (!file) return;
  restoreIsLoading.value = true;
  try {
    const item = JSON.parse(await file.text());
    const suffix = Date.now();
    item.name = `${item.name || 'sub'}_${suffix}`;
    item.displayName = `${item.displayName || item.name}_${suffix}`;
    item['display-name'] = item.displayName;
    const res = await cloudflareApi.createItem(item.subscriptions ? 'collections' : 'subs', item);

    if (res?.data?.status === "success") {
      await initStores(false, true);
      showNotify({
        type: "success",
        title: t(`subPage.import.succeed`),
      });
      addSubBtnIsVisible.value = false;
    } else {
      throw new Error('restore failed');
    }
  } catch (e: any) {
    showNotify({
      type: "danger",
      title: t(`subPage.import.failed`, { e: e?.message ?? e }),
    });
    console.error(e);
  } finally {
    restoreIsLoading.value = false;
  }
};

const importTips = () => {
  addSubBtnIsVisible.value = false;
  Dialog({
    title: t(`subPage.import.tipsTitle`),
    content: t(`subPage.import.tipsContent`),
    popClass: 'auto-dialog',
    okText: 'OK',
    noCancelBtn: true,
    closeOnPopstate: true,
    lockScroll: false,
  });
};
</script>

<style lang="scss" scoped>
.sub-page {
  width: 100%;
}

.subs-list-wrapper {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 22px;
}

/* 顶部概览条 */
.overview-strip {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;

  @media screen and (min-width: 900px) {
    grid-template-columns: 1fr 1fr 1.6fr;
    gap: 16px;
  }
}

.overview-stat-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 18px;
  border-radius: 14px;
  border: 1px solid var(--divider-color);
  background: var(--card-color);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);

  &--actions {
    grid-column: 1 / -1;
    justify-content: flex-end;
    flex-wrap: wrap;
    gap: 10px;

    @media screen and (min-width: 900px) {
      grid-column: auto;
    }
  }
}

.stat-icon {
  width: 40px;
  height: 40px;
  border-radius: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  flex-shrink: 0;

  &--blue {
    background: color-mix(in srgb, var(--primary-color) 14%, transparent);
    color: var(--primary-color);
  }

  &--amber {
    background: color-mix(in srgb, var(--second-color) 14%, transparent);
    color: var(--second-color);
  }
}

.stat-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.stat-label {
  font-size: 12px;
  font-weight: 500;
  color: var(--comment-text-color);
}

.stat-value {
  font-size: 22px;
  font-weight: 700;
  color: var(--primary-text-color);
  line-height: 1.2;
}

.overview-quick-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  height: 36px;
  padding: 0 14px;
  border-radius: 9px;
  border: 1px solid var(--divider-color);
  background: var(--background-color);
  color: var(--second-text-color);
  font-size: 13px;
  font-weight: 600;
  transition: all 0.16s ease;

  svg {
    width: 12px;
    height: 12px;
    color: var(--primary-color);
  }

  &:hover {
    border-color: var(--primary-color);
    color: var(--primary-color);
    background: color-mix(in srgb, var(--primary-color) 8%, var(--card-color));
  }
}

/* 筛选胶囊栏 */
.subs-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.filter-pills {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
  padding: 4px;
  border-radius: 11px;
  border: 1px solid var(--divider-color);
  background: var(--card-color);
}

.filter-pill {
  height: 30px;
  padding: 0 14px;
  border-radius: 8px;
  border: 0;
  background: transparent;
  color: var(--second-text-color);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.16s ease;

  &:hover:not(.active) {
    color: var(--primary-text-color);
    background: color-mix(in srgb, var(--primary-text-color) 5%, transparent);
  }

  &.active {
    background: var(--primary-color);
    color: #ffffff;
    font-weight: 600;
    box-shadow: 0 1px 4px color-mix(in srgb, var(--primary-color) 35%, transparent);
  }
}

.subs-list-container {
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.subs-section {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.section-header {
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  gap: 8px;
  padding: 2px 2px;
  border: 0;
  background: transparent;
  cursor: pointer;
  user-select: none;

  .section-title {
    font-size: 15px;
    font-weight: 700;
    color: var(--primary-text-color);
  }

  .section-count {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 22px;
    height: 20px;
    padding: 0 7px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
    color: var(--second-text-color);
    font-size: 12px;
    font-weight: 600;
  }

  .section-chevron {
    width: 11px;
    height: 11px;
    color: var(--comment-text-color);
    transition: transform 0.2s ease;

    &.folded {
      transform: rotate(-90deg);
    }
  }
}

.cards-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 18px;
  align-items: stretch;

  @media screen and (min-width: 768px) {
    grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
  }
}

.draggable-item {
  min-width: 0;
  border-radius: 14px;
}

.chosensub {
  box-shadow: 0 0 0 2px var(--primary-color);
  border-radius: 14px;
}

/* 添加订阅居中弹窗 */
.add-sub-popup {
  background-color: var(--popup-color);
}

.add-modal-header {
  margin-bottom: 18px;

  h3 {
    margin: 0;
    font-size: 17px;
    font-weight: 700;
    color: var(--primary-text-color);
  }
}

.add-modal-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;

  @media screen and (max-width: 480px) {
    grid-template-columns: 1fr;
  }
}

.add-option-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  padding: 18px 16px;
  border-radius: 12px;
  border: 1px solid var(--divider-color);
  background: var(--background-color);
  transition: border-color 0.16s ease, background-color 0.16s ease, transform 0.16s ease;

  &:hover {
    border-color: var(--primary-color);
    background: color-mix(in srgb, var(--primary-color) 6%, var(--card-color));
    transform: translateY(-1px);
  }

  .add-option-icon {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    background: color-mix(in srgb, var(--primary-color) 12%, transparent);
    display: flex;
    align-items: center;
    justify-content: center;

    > svg {
      width: 24px;
      height: 24px;
      color: var(--primary-color);
    }
  }

  .add-option-body {
    display: flex;
    flex-direction: column;
    gap: 4px;

    strong {
      font-size: 15px;
      color: var(--primary-text-color);
    }

    span {
      font-size: 12px;
      color: var(--comment-text-color);
      line-height: 1.4;
    }
  }
}

.add-modal-footer {
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid var(--divider-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.import-inline-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 34px;
  padding: 0 12px;
  border-radius: 8px;
  border: 1px solid var(--divider-color);
  background: transparent;
  color: var(--second-text-color);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;

  &:hover {
    border-color: var(--primary-color);
    color: var(--primary-color);
  }
}

.import-tip-btn {
  width: 30px;
  height: 30px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--comment-text-color);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;

  &:hover {
    color: var(--primary-text-color);
  }
}

.login-stage {
  width: 100%;
  min-height: calc(100vh - 150px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px 0;
}

.login-card {
  width: min(100%, 420px);
  padding: 28px 26px 24px;
  box-sizing: border-box;
  border-radius: 16px;
  border: 1px solid var(--divider-color);
  background: var(--card-color);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.login-header {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;

  h2 {
    margin: 4px 0 0;
    font-size: 20px;
    font-weight: 700;
    color: var(--primary-text-color);
  }

  p {
    margin: 0;
    font-size: 13px;
    color: var(--comment-text-color);
    line-height: 1.5;
  }
}

.login-logo-box {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  border: 1px solid var(--divider-color);
  background: var(--background-color);
  display: flex;
  align-items: center;
  justify-content: center;

  img {
    width: 36px;
    height: 36px;
    object-fit: contain;
  }
}

.login-tabs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 4px;
  padding: 4px;
  border-radius: 10px;
  border: 1px solid var(--divider-color);
  background: var(--background-color);
}

.login-tab-btn {
  height: 34px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--second-text-color);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;

  &.active {
    background: var(--card-color);
    color: var(--primary-color);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  }
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.login-field {
  display: flex;
  flex-direction: column;
  gap: 6px;

  label {
    font-size: 13px;
    font-weight: 600;
    color: var(--second-text-color);
  }

  input {
    width: 100%;
    height: 40px;
    box-sizing: border-box;
    border: 1px solid var(--divider-color);
    border-radius: 10px;
    background: var(--background-color);
    color: var(--primary-text-color);
    padding: 0 13px;
    font-size: 14px;
    outline: none;
    transition: border-color 0.16s ease, box-shadow 0.16s ease;

    &:focus {
      border-color: var(--primary-color);
      background: var(--card-color);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary-color) 15%, transparent);
    }
  }
}

.login-error {
  margin: 0;
  padding: 9px 12px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--danger-color) 12%, transparent);
  border: 1px solid color-mix(in srgb, var(--danger-color) 30%, transparent);
  color: var(--danger-color);
  font-size: 12px;
  font-weight: 500;
}

.login-submit-btn {
  width: 100%;
  height: 40px;
  border: 0;
  border-radius: 10px;
  background: linear-gradient(135deg, var(--primary-color), var(--primary-color-end));
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.15s ease, filter 0.15s ease;

  &:hover:not(:disabled) {
    filter: brightness(1.06);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.login-footer {
  padding-top: 12px;
  border-top: 1px solid var(--divider-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;

  a {
    color: var(--comment-text-color);
    display: inline-flex;
    align-items: center;
    gap: 5px;

    &:hover {
      color: var(--primary-color);
    }
  }
}

.login-link-btn {
  border: 0;
  background: transparent;
  color: var(--comment-text-color);
  font-size: 12px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 0;

  &:hover {
    color: var(--primary-color);
  }
}

.empty-state-image {
  width: 84px;
  height: 84px;
  object-fit: contain;
}

.onboarding-card {
  box-sizing: border-box;
  border: 1px solid color-mix(in srgb, var(--primary-color) 24%, var(--divider-color));
  border-radius: 14px;
  background: linear-gradient(135deg, color-mix(in srgb, var(--primary-color) 7%, var(--card-color)), var(--card-color));
  color: var(--second-text-color);

  h3 {
    margin: 4px 0 6px;
    color: var(--primary-text-color);
    font-size: 18px;
  }

  p {
    margin: 0;
    color: var(--comment-text-color);
    font-size: 13px;
    line-height: 1.6;
  }
}

.onboarding-empty {
  width: min(100%, 560px);
  padding: 28px;
  text-align: center;
}

.onboarding-inline {
  width: 100%;
  padding: 18px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.onboarding-kicker {
  color: var(--primary-color);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.onboarding-desc {
  max-width: 460px;
  margin: 0 auto !important;
}

.onboarding-steps {
  margin: 18px 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  list-style: none;

  li {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px;
    border-radius: 10px;
    background: var(--background-color);
    color: var(--second-text-color);
    font-size: 12px;
    text-align: left;
  }

  strong {
    width: 24px;
    height: 24px;
    flex: 0 0 24px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: var(--primary-color);
    color: #ffffff;
  }
}

.onboarding-buttons {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;

  a:not(.onboarding-action) {
    color: var(--primary-color);
    font-size: 13px;
  }
}

.onboarding-action {
  display: inline-flex;
}

@media (max-width: 520px) {
  .onboarding-inline {
    align-items: flex-start;
    flex-direction: column;
  }

  .onboarding-steps {
    grid-template-columns: 1fr;
  }
}

.load-failed-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
  margin-top: 14px;

  a {
    color: var(--primary-color);
    font-size: 14px;
  }
}
</style>
