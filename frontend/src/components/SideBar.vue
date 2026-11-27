<template>
  <aside class="side-bar-wrapper" aria-label="Primary Navigation">
    <div
      class="sidebar-brand"
      role="button"
      tabindex="0"
      @click="router.push('/subs')"
      @keydown.enter="router.push('/subs')"
    >
      <div class="brand-logo-wrap">
        <img class="brand-logo" :src="logoRedIcon" alt="Sub-Store" />
      </div>
      <div class="brand-text">
        <span class="brand-title">Sub-Store</span>
        <span class="brand-badge">Cloudflare</span>
      </div>
    </div>

    <div class="sidebar-body">
      <nav class="sidebar-nav">
        <button
          v-for="item in navItems"
          :key="item.path"
          type="button"
          class="menu-item"
          :class="{ active: activeTab === item.index }"
          :aria-current="activeTab === item.index ? 'page' : undefined"
          @click="router.push(item.path)"
        >
          <span class="menu-icon">
            <font-awesome-icon :icon="item.icon" />
          </span>
          <span class="label">{{ item.label }}</span>
        </button>
      </nav>

      <div class="sidebar-footer">
        <div class="footer-meta">
          <span class="runtime-dot" />
          <span>Workers · D1</span>
        </div>
        <LanguageSwitcherButton />
      </div>
    </div>
  </aside>
</template>

<script lang="ts" setup>
import logoRedIcon from '@/assets/icons/logo-red.png';
import LanguageSwitcherButton from '@/components/LanguageSwitcherButton.vue';
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();
const { t } = useI18n();

const routeList = ['/subs', '/tools', '/my'];
const activeTab = ref(0);

const navItems = computed(() => [
  {
    index: 0,
    path: '/subs',
    icon: 'fa-solid fa-layer-group',
    label: t('navBar.pagesTitle.sub'),
  },
  {
    index: 1,
    path: '/tools',
    icon: 'fa-solid fa-wrench',
    label: t('navBar.pagesTitle.tools'),
  },
  {
    index: 2,
    path: '/my',
    icon: 'fa-solid fa-gear',
    label: t('navBar.pagesTitle.my'),
  },
]);

watch(
  () => route.path,
  (newPath) => {
    let matchedIndex = routeList.indexOf(newPath);
    if (matchedIndex === -1) {
      if (newPath.includes('/subs') || newPath.startsWith('/edit/')) matchedIndex = 0;
      else if (newPath.includes('/tools')) matchedIndex = 1;
      else if (newPath.includes('/my')) matchedIndex = 2;
    }
    if (matchedIndex !== -1) {
      activeTab.value = matchedIndex;
    }
  },
  { immediate: true }
);
</script>

<style lang="scss" scoped>
.side-bar-wrapper {
  display: none;

  @media screen and (min-width: 768px) {
    display: flex;
    flex-direction: column;
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    width: $sidebar-width-md;
    background: var(--card-color);
    border-right: 1px solid var(--divider-color);
    z-index: 110;
    box-sizing: border-box;
  }

  @media screen and (min-width: 1024px) {
    width: $sidebar-width-lg;
  }
}

/* 与右侧 NavBar 严格等高（64px）且左右通栏，保证底部分割线无缝对齐不断开 */
.sidebar-brand {
  height: 64px;
  padding: 0 20px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 11px;
  border-bottom: 1px solid var(--divider-color);
  cursor: pointer;
  user-select: none;
  flex-shrink: 0;

  .brand-logo-wrap {
    width: 34px;
    height: 34px;
    border-radius: 9px;
    background: color-mix(in srgb, var(--primary-color) 10%, var(--background-color));
    border: 1px solid var(--divider-color);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .brand-logo {
    width: 24px;
    height: 24px;
    object-fit: contain;
  }

  .brand-text {
    display: flex;
    flex-direction: column;
    min-width: 0;
    gap: 2px;
  }

  .brand-title {
    font-size: 15px;
    font-weight: 700;
    color: var(--primary-text-color);
    line-height: 1.2;
    letter-spacing: -0.015em;
  }

  .brand-badge {
    font-size: 11px;
    font-weight: 600;
    color: var(--comment-text-color);
    line-height: 1.1;
  }
}

.sidebar-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 16px 12px 14px;
  min-height: 0;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
}

.menu-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  height: 42px;
  padding: 0 14px;
  border: 1px solid transparent;
  border-radius: 10px;
  background: transparent;
  color: var(--second-text-color);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  text-align: left;
  transition: all 0.16s ease;

  .menu-icon {
    width: 18px;
    height: 18px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 15px;
    color: var(--comment-text-color);
    transition: color 0.16s ease;
    flex-shrink: 0;
  }

  .label {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &:hover:not(.active) {
    background: color-mix(in srgb, var(--primary-text-color) 5%, transparent);
    color: var(--primary-text-color);

    .menu-icon {
      color: var(--primary-text-color);
    }
  }

  &.active {
    background: linear-gradient(
      90deg,
      color-mix(in srgb, var(--primary-color) 16%, transparent),
      color-mix(in srgb, var(--primary-color) 8%, transparent)
    );
    border-color: color-mix(in srgb, var(--primary-color) 28%, transparent);
    color: var(--primary-color);
    font-weight: 600;

    &::before {
      content: "";
      position: absolute;
      left: -1px;
      top: 9px;
      bottom: 9px;
      width: 3px;
      border-radius: 0 3px 3px 0;
      background: var(--primary-color);
    }

    .menu-icon {
      color: var(--primary-color);
    }
  }
}

.sidebar-footer {
  margin-top: auto;
  padding: 12px 6px 0;
  border-top: 1px solid var(--divider-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;

  .footer-meta {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-size: 12px;
    font-weight: 500;
    color: var(--comment-text-color);
  }

  .runtime-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--succeed-color);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--succeed-color) 20%, transparent);
    flex-shrink: 0;
  }
}
</style>
