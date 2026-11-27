<template>
  <header class="nav-bar-wrapper">
    <div class="nav-bar-inner">
      <div class="nav-left">
        <button
          v-if="isNeedBack"
          type="button"
          class="nav-btn nav-btn--ghost"
          :aria-label="t('navBar.actions.back')"
          @click.stop="back"
        >
          <font-awesome-icon icon="fa-solid fa-arrow-left" />
          <span>{{ t('navBar.actions.back') }}</span>
        </button>
        <h1 class="nav-title">{{ currentTitle }}</h1>
      </div>

      <div class="nav-right">
        <div
          v-if="showSearchButton"
          class="nav-search-box"
          :class="{ 'is-open-mobile': isListSearchActive }"
          @click.stop
        >
          <font-awesome-icon class="search-icon" icon="fa-solid fa-magnifying-glass" />
          <input
            ref="searchInputRef"
            v-model="listSearchQuery"
            class="nav-search-input"
            type="search"
            :placeholder="t('navBar.listSearch.placeholder')"
            :aria-label="t('navBar.listSearch.placeholder')"
            @keydown.esc.stop.prevent="closeListSearch"
          />
          <button
            v-if="listSearchQuery || isListSearchActive"
            type="button"
            class="nav-search-clear"
            :aria-label="listSearchQuery ? t('navBar.listSearch.clear') : t('navBar.listSearch.close')"
            :title="listSearchQuery ? t('navBar.listSearch.clear') : t('navBar.listSearch.close')"
            @click.stop="handleSearchCloseButton"
          >
            <font-awesome-icon icon="fa-solid fa-circle-xmark" />
          </button>
        </div>

        <button
          v-if="showSearchButton && !isListSearchActive"
          type="button"
          class="nav-btn nav-btn--ghost mobile-search-trigger"
          :aria-label="t('navBar.listSearch.open')"
          :title="t('navBar.listSearch.open')"
          @click.stop="openListSearch"
        >
          <font-awesome-icon icon="fa-solid fa-magnifying-glass" />
        </button>

        <button
          v-if="showRefreshButton"
          type="button"
          class="nav-btn nav-btn--secondary"
          :aria-label="t('navBar.actions.refresh')"
          :title="t('navBar.actions.refresh')"
          @click.stop="refresh"
        >
          <font-awesome-icon icon="fa-solid fa-arrow-rotate-right" />
          <span class="btn-label">{{ t('navBar.actions.refresh') }}</span>
        </button>

        <button
          v-if="showAddButton"
          type="button"
          class="nav-btn nav-btn--primary"
          :aria-label="t('navBar.actions.add')"
          :title="t('navBar.actions.add')"
          @click.stop="add(route)"
        >
          <font-awesome-icon icon="fa-solid fa-plus" />
          <span class="btn-label">{{ t('navBar.actions.add') }}</span>
        </button>
      </div>
    </div>
  </header>
</template>

<script lang="ts" setup>
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";
import { useSystemStore } from "@/store/system";
import { useSettingsStore } from '@/store/settings';
import { storeToRefs } from "pinia";
import { initStores } from "@/utils/initApp";
import { useMethodStore } from '@/store/methodStore';
import { useAppNotifyStore } from "@/store/appNotify";
import { useListSearchStore } from "@/store/listSearch";
import i18n from "@/locales";

const { t: i18n_global } = i18n.global;
const { showNotify } = useAppNotifyStore();
const { t } = useI18n();
const router = useRouter();
const route = useRoute();
const methodStore = useMethodStore();
const systemStore = useSystemStore();
const settingsStore = useSettingsStore();
const listSearchStore = useListSearchStore();
const { appearanceSetting } = storeToRefs(settingsStore);

onMounted(() => {
  systemStore.initSystemState();
});

const searchInputRef = ref<HTMLInputElement | null>(null);

const isNeedBack = computed(() => {
  return route.meta.needNavBack ?? false;
});

const currentTitle = computed(() => {
  if (route.meta.title === "subEditor") {
    const isCollection = route.params.editType === "collections";
    const isCreate = route.params.id === "UNTITLED";
    const titleKey = isCollection
      ? (isCreate ? "collectionCreate" : "collectionEdit")
      : (isCreate ? "sourceCreate" : "sourceEdit");
    return t(`navBar.pagesTitle.${titleKey}`);
  }

  const metaTitle = route.meta.title;
  return metaTitle ? t(`navBar.pagesTitle.${metaTitle}`) : "";
});

const showRefreshButton = computed(() => {
  return !isNeedBack.value && !appearanceSetting.value.showFloatingRefreshButton;
});
const showAddButton = computed(() => {
  return ["/subs"].includes(route.path)
    && !appearanceSetting.value.showFloatingAddButton;
});
const showSearchButton = computed(() => {
  return Boolean(route.meta.supportsListSearch);
});
const isListSearchActive = computed(() => {
  return showSearchButton.value
    && listSearchStore.isSearchOpen
    && listSearchStore.activeRoutePath === route.path;
});
const listSearchQuery = computed({
  get: () => listSearchStore.query,
  set: (value: string) => {
    listSearchStore.setQuery(value);
  },
});

watch(
  () => route.path,
  () => {
    listSearchStore.syncRoute(route.path, Boolean(route.meta.supportsListSearch));
  },
  { immediate: true },
);

const focusSearchInput = async () => {
  await nextTick();
  searchInputRef.value?.focus();
};

const openListSearch = async () => {
  listSearchStore.open(route.path);
  await focusSearchInput();
};

const closeListSearch = () => {
  listSearchStore.close();
};

const handleSearchCloseButton = async () => {
  if (listSearchQuery.value) {
    listSearchStore.setQuery("");
    await focusSearchInput();
    return;
  }

  closeListSearch();
};

const add = (currentRoute: any) => {
  const routePath = currentRoute.path;
  const addMethodMap: Record<string, string> = {
    "/subs": "addSub",
  };
  if (addMethodMap[routePath]) {
    methodStore.invokeMethod(addMethodMap[routePath], {});
  }
};

const back = () => {
  if (isNeedBack.value) {
    try {
      if (router.options.history.state.back) {
        router.back();
      } else {
        router.push("/");
      }
    } catch {
      router.push("/");
    }
  }
};

const refresh = async () => {
  if (["/preview"].includes(route.path)) {
    window.location.reload();
  } else if (["/subs"].includes(route.path)) {
    initStores(true, true, { forceFlows: true });
  } else {
    showNotify({ title: i18n_global("globalNotify.refresh.loading"), type: "primary" });
    await initStores(true, true, { forceFlows: true });
  }
};
</script>

<style lang="scss" scoped>
.nav-bar-wrapper {
  top: 0;
  height: 56px;
  box-sizing: border-box;
  z-index: 100;
  background: var(--nav-bar-color);
  backdrop-filter: blur(var(--nav-bar-blur));
  -webkit-backdrop-filter: blur(var(--nav-bar-blur));
  border-bottom: 1px solid var(--divider-color);
  @include centered-fixed-container;

  @media screen and (min-width: 768px) {
    height: 64px;
  }
}

.nav-bar-inner {
  height: 100%;
  max-width: 1360px;
  margin: 0 auto;
  padding: 0 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  box-sizing: border-box;

  @media screen and (min-width: 768px) {
    padding: 0 28px;
  }

  @media screen and (min-width: 1200px) {
    padding: 0 36px;
  }
}

.nav-left {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  height: 100%;
}

.nav-title {
  margin: 0;
  padding: 0;
  line-height: 1.2;
  font-size: 17px;
  font-weight: 700;
  color: var(--primary-text-color);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  letter-spacing: -0.015em;

  @media screen and (min-width: 768px) {
    font-size: 18px;
  }
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;

  @media screen and (min-width: 768px) {
    gap: 10px;
  }
}

.nav-search-box {
  display: none;
  position: relative;
  align-items: center;
  width: 240px;

  @media screen and (min-width: 768px) {
    display: flex;
  }

  @media screen and (min-width: 1024px) {
    width: 270px;
  }

  &.is-open-mobile {
    display: flex;
    width: 170px;
  }

  .search-icon {
    position: absolute;
    left: 11px;
    font-size: 12px;
    color: var(--comment-text-color);
    pointer-events: none;
  }

  .nav-search-input {
    width: 100%;
    height: 36px;
    box-sizing: border-box;
    border: 1px solid var(--divider-color);
    border-radius: 10px;
    background: var(--background-color);
    color: var(--primary-text-color);
    padding: 0 30px 0 32px;
    font-size: 13px;
    outline: none;
    transition: border-color 0.16s ease, box-shadow 0.16s ease, background-color 0.16s ease;

    &::placeholder {
      color: var(--comment-text-color);
    }

    &::-webkit-search-cancel-button,
    &::-webkit-search-decoration {
      -webkit-appearance: none;
      appearance: none;
      display: none;
    }

    &:focus {
      border-color: var(--primary-color);
      background: var(--card-color);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary-color) 15%, transparent);
    }
  }

  .nav-search-clear {
    position: absolute;
    right: 6px;
    width: 22px;
    height: 22px;
    border: 0;
    background: transparent;
    color: var(--comment-text-color);
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0;

    &:hover {
      color: var(--primary-text-color);
    }
  }
}

.mobile-search-trigger {
  @media screen and (min-width: 768px) {
    display: none !important;
  }
}

.nav-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 36px;
  padding: 0 14px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  border: 1px solid transparent;
  transition: all 0.16s ease;

  svg {
    width: 13px;
    height: 13px;
    flex-shrink: 0;
  }

  &--primary {
    background: linear-gradient(135deg, var(--primary-color), var(--primary-color-end));
    color: #ffffff;
    box-shadow: 0 2px 8px color-mix(in srgb, var(--primary-color) 32%, transparent);

    &:hover {
      filter: brightness(1.08);
      transform: translateY(-0.5px);
    }
  }

  &--secondary {
    background: var(--card-color);
    border-color: var(--divider-color);
    color: var(--second-text-color);

    &:hover {
      border-color: color-mix(in srgb, var(--primary-color) 45%, var(--divider-color));
      color: var(--primary-text-color);
    }
  }

  &--ghost {
    background: transparent;
    color: var(--second-text-color);
    padding: 0 10px;

    &:hover {
      background: color-mix(in srgb, var(--primary-text-color) 6%, transparent);
      color: var(--primary-text-color);
    }
  }

  @media screen and (max-width: 767px) {
    height: 34px;
    padding: 0 10px;

    .btn-label {
      display: none;
    }
  }
}
</style>
