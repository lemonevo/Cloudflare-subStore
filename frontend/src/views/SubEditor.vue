<template>
  <div v-if="isDis">
    <div class="page-wrapper" @click="handleEditGlobalClick">
      <div class="editor-workspace">
        <!-- 左侧主列：基础信息 + 订阅内容 -->
        <div class="editor-main-column form-block-wrapper">
          <nut-form class="form editor-form" :model-value="form" ref="ruleForm">
            <!-- 卡片 1：基础信息 -->
            <section class="editor-card">
              <header class="editor-card-header">
                <div class="editor-card-title-group">
                  <div v-if="appearanceSetting.isShowIcon" class="editor-avatar-preview">
                    <nut-image
                      :class="{ 'sub-item-customer-icon': !form.isIconColor }"
                      :src="subIcon"
                      fit="cover"
                      show-loading
                    />
                  </div>
                  <div>
                    <h2>{{ $t('editorPage.subConfig.editorTabs.display') }}</h2>
                    <p>{{ $t('editorPage.subConfig.basic.label') }}</p>
                  </div>
                </div>
              </header>

              <div class="editor-fields-grid">
                <!-- ID -->
                <nut-form-item
                  required
                  :label="$t('editorPage.subConfig.basic.name.label')"
                  prop="name"
                  class="editor-field"
                  :rules="[
                    {
                      required: true,
                      message: $t('editorPage.subConfig.basic.name.isEmpty'),
                    },
                    {
                      validator: nameValidator,
                      message: $t('editorPage.subConfig.basic.name.isInvalid'),
                    },
                  ]"
                >
                  <input
                    class="modern-input"
                    data-1p-ignore
                    @blur="customerBlurValidate('name')"
                    v-model.trim="form.name"
                    :placeholder="$t('editorPage.subConfig.basic.name.placeholder')"
                    :disabled="isEditMode"
                    maxlength="64"
                    autocapitalize="none"
                    spellcheck="false"
                    type="text"
                  />
                </nut-form-item>

                <!-- 显示名称 -->
                <nut-form-item
                  :label="$t('editorPage.subConfig.basic.displayName.label')"
                  prop="displayName"
                  class="editor-field"
                >
                  <input
                    class="modern-input"
                    data-1p-ignore
                    v-model.trim="form.displayName"
                    :placeholder="$t('editorPage.subConfig.basic.displayName.placeholder')"
                    type="text"
                  />
                </nut-form-item>

                <!-- 标签 -->
                <nut-form-item
                  :label="$t('editorPage.subConfig.basic.tag.label')"
                  prop="tag"
                  class="editor-field"
                >
                  <div class="input-with-action">
                    <input
                      class="modern-input"
                      v-model.trim="form.tag"
                      :placeholder="$t('editorPage.subConfig.basic.tag.placeholder')"
                      type="text"
                    />
                    <button type="button" class="inline-picker-btn" @click="showTagPopup">
                      <font-awesome-icon icon="fa-solid fa-plus" />
                    </button>
                  </div>
                </nut-form-item>

                <!-- 备注 -->
                <nut-form-item
                  :label="$t('editorPage.subConfig.basic.remark.label')"
                  prop="remark"
                  class="editor-field"
                >
                  <input
                    class="modern-input"
                    v-model="form.remark"
                    :placeholder="$t('editorPage.subConfig.basic.remark.placeholder')"
                    maxlength="100"
                    type="text"
                  />
                </nut-form-item>

                <!-- 图标链接 -->
                <nut-form-item
                  :label="$t('editorPage.subConfig.basic.icon.label')"
                  prop="icon"
                  class="editor-field"
                >
                  <input
                    class="modern-input"
                    v-model.trim="form.icon"
                    :placeholder="$t('editorPage.subConfig.basic.icon.placeholder')"
                    type="text"
                  />
                </nut-form-item>

                <!-- 图标原色 -->
                <nut-form-item
                  :label="$t('editorPage.subConfig.basic.isIconColor.label')"
                  prop="isIconColor"
                  class="editor-field editor-field--switch"
                >
                  <div class="switch-row">
                    <nut-switch v-model="form.isIconColor" />
                  </div>
                </nut-form-item>
              </div>
            </section>

            <!-- 卡片 2：订阅内容 -->
            <section class="editor-card">
              <header class="editor-card-header">
                <div>
                  <h2>{{ $t('editorPage.subConfig.editorTabs.content') }}</h2>
                </div>
              </header>

              <div class="editor-card-body">
                <template v-if="editType === 'subs'">
                  <!-- 来源 -->
                  <nut-form-item
                    required
                    :label="$t('editorPage.subConfig.basic.source.label')"
                    prop="source"
                    class="editor-field editor-field--full"
                  >
                    <div class="radio-wrapper radio-wrapper--left">
                      <nut-radiogroup direction="horizontal" v-model="form.source">
                        <nut-radio shape="button" label="remote">
                          {{ $t('editorPage.subConfig.basic.source.remote') }}
                        </nut-radio>
                        <nut-radio shape="button" label="local">
                          {{ $t('editorPage.subConfig.basic.source.local') }}
                        </nut-radio>
                      </nut-radiogroup>
                    </div>
                  </nut-form-item>

                  <!-- 远程订阅链接 -->
                  <nut-form-item
                    required
                    v-if="form.source === 'remote'"
                    prop="url"
                    class="editor-field editor-field--full"
                    :rules="[
                      {
                        required: true,
                        message: $t('editorPage.subConfig.basic.url.isEmpty'),
                      },
                      {
                        validator: urlValidator,
                        message: $t('editorPage.subConfig.basic.url.isIllegal'),
                      },
                    ]"
                  >
                    <template #label>
                      <div class="label-with-link">
                        <span>{{ $t('editorPage.subConfig.basic.url.label') }}</span>
                        <button type="button" class="tip-link-btn" @click="urlTips">
                          {{ $t('editorPage.subConfig.basic.url.tips.label') }}
                        </button>
                      </div>
                    </template>
                    <textarea
                      class="modern-textarea"
                      @blur="customerBlurValidate('url')"
                      @change="strTrim('url')"
                      v-model="form.url"
                      rows="3"
                      :placeholder="$t('editorPage.subConfig.basic.url.placeholder')"
                    />
                  </nut-form-item>

                  <!-- 本地节点内容 -->
                  <nut-form-item
                    v-else-if="form.source === 'local'"
                    :label="undefined"
                    prop="content"
                    class="editor-field editor-field--full"
                  >
                    <div class="local-toolbar">
                      <button type="button" class="cimg-button" @click="isDis = false">
                        <font-awesome-icon icon="fa-solid fa-maximize" />
                        {{ $t('editorPage.subConfig.basic.url.tips.fullScreenEdit') }}
                      </button>
                      <input type="file" ref="fileInput" @change="fileChange" style="display: none">
                      <button type="button" class="cimg-button" @click="upload">
                        <font-awesome-icon icon="fa-solid fa-cloud-arrow-up" />
                        {{ $t('editorPage.subConfig.basic.url.tips.importFromFile') }}
                      </button>
                      <button type="button" class="cimg-button" :disabled="localPreviewLoading || !localContentText.trim()" @click="validateLocalContent()">
                        <font-awesome-icon icon="fa-solid fa-check" />
                        {{ localPreviewLoading ? $t('editorPage.subConfig.basic.content.validation.checking') : $t('editorPage.subConfig.basic.content.validation.action') }}
                      </button>
                      <button type="button" class="tip-link-btn" @click="contentTips">
                        {{ $t('editorPage.subConfig.basic.url.tips.label') }}
                      </button>
                    </div>

                    <div
                      v-if="localPreviewSummary"
                      class="local-preview-summary"
                      :class="`is-${localPreviewSummary.status}`"
                    >
                      <div class="summary-title">
                        <font-awesome-icon :icon="localPreviewSummary.status === 'success' ? 'fa-solid fa-check' : 'fa-solid fa-circle-xmark'" />
                        <span>{{ localPreviewSummary.title }}</span>
                      </div>
                      <div v-if="localPreviewSummary.detail" class="summary-detail">
                        {{ localPreviewSummary.detail }}
                      </div>
                      <div v-if="localPreviewTypeBadges.length > 0" class="summary-types">
                        <nut-tag v-for="item in localPreviewTypeBadges" :key="item">
                          {{ item }}
                        </nut-tag>
                      </div>
                    </div>
                    <div class="cm-editor-box">
                      <cmView :isReadOnly="false" id="SubEditer" />
                    </div>
                  </nut-form-item>

                  <!-- 更新方式（仅远程订阅） -->
                  <div v-if="form.source === 'remote'" class="update-mode-box">
                    <div class="custom-field-label">
                      <span>{{ $t('editorPage.subConfig.basic.updateMode.label') }}</span>
                    </div>
                    <div class="mode-segmented" role="radiogroup">
                      <button
                        v-for="option in UPDATE_MODE_OPTIONS"
                        :key="option"
                        type="button"
                        class="mode-option-btn"
                        :class="{ active: form.updateMode === option }"
                        :aria-pressed="form.updateMode === option"
                        @click="form.updateMode = option"
                      >
                        {{ $t(`editorPage.subConfig.basic.updateMode.${option}`) }}
                      </button>
                    </div>

                    <div v-if="form.updateMode === 'scheduled'" class="interval-row">
                      <span class="interval-label">{{ $t('editorPage.subConfig.basic.updateMode.intervalLabel') }}</span>
                      <div class="interval-chips">
                        <button
                          v-for="hours in UPDATE_INTERVAL_OPTIONS"
                          :key="hours"
                          type="button"
                          class="interval-chip"
                          :class="{ active: Number(form.updateIntervalHours) === hours }"
                          @click="form.updateIntervalHours = hours"
                        >
                          {{ $t('editorPage.subConfig.basic.updateMode.hoursUnit', { hours }) }}
                        </button>
                      </div>
                    </div>

                    <p class="mode-hint">{{ updateModeHint }}</p>

                    <div v-if="isEditMode && form.updateMode !== 'client'" class="snapshot-bar">
                      <span class="snapshot-status">{{ lastSyncedLabel }}</span>
                      <button
                        type="button"
                        class="sync-now-btn"
                        :disabled="syncingSnapshot"
                        @click="syncSnapshotNow"
                      >
                        <font-awesome-icon icon="fa-solid fa-arrow-rotate-right" />
                        <span>{{ syncingSnapshot ? $t('editorPage.subConfig.basic.updateMode.syncing') : $t('editorPage.subConfig.basic.updateMode.syncNow') }}</span>
                      </button>
                    </div>
                  </div>

                  <!-- 高级请求与流量设置（两列紧凑排布） -->
                  <div class="editor-fields-grid editor-fields-grid--sub">
                    <nut-form-item
                      v-if="form.source === 'remote'"
                      :label="$t('editorPage.subConfig.basic.ua.label')"
                      prop="ua"
                      class="editor-field"
                    >
                      <template #label>
                        <div class="label-with-link">
                          <span>{{ $t('editorPage.subConfig.basic.ua.label') }}</span>
                          <button type="button" class="tip-link-btn" @click="uaTips">?</button>
                        </div>
                      </template>
                      <input
                        class="modern-input"
                        v-model.trim="form.ua"
                        :placeholder="userAgentPlaceholder"
                        :readonly="passThroughUAOn"
                        type="text"
                      />
                    </nut-form-item>

                    <nut-form-item
                      v-if="form.source === 'remote'"
                      :label="$t('editorPage.subConfig.basic.passThroughUA.label')"
                      prop="passThroughUA"
                      class="editor-field editor-field--switch"
                    >
                      <div class="switch-row">
                        <nut-switch v-model="form.passThroughUA" @change="handlePassThroughUAChange" />
                      </div>
                    </nut-form-item>

                    <nut-form-item
                      prop="subUserinfo"
                      class="editor-field editor-field--full"
                    >
                      <template #label>
                        <div class="label-with-link">
                          <span>{{ $t('editorPage.subConfig.basic.subUserinfo.label') }}</span>
                          <button type="button" class="tip-link-btn" @click="subUserinfoTips">?</button>
                        </div>
                      </template>
                      <input
                        class="modern-input"
                        v-model.trim="form.subUserinfo"
                        :placeholder="$t('editorPage.subConfig.basic.subUserinfo.placeholder')"
                        type="text"
                      />
                    </nut-form-item>
                  </div>
                </template>

                <!-- 组合订阅内容 -->
                <template v-else-if="editType === 'collections'">
                  <div class="editor-fields-grid editor-fields-grid--sub">
                    <div class="editor-field">
                      <div class="custom-field-label">
                        <span>{{ $t('editorPage.subConfig.basic.template.label') }}</span>
                        <button type="button" class="tip-link-btn" @click.stop="templateTips">?</button>
                      </div>
                      <button type="button" class="picker-select-btn" @click.stop="openTemplatePicker">
                        <span>{{ selectedTemplateLabel }}</span>
                        <font-awesome-icon icon="fa-solid fa-chevron-down" />
                      </button>
                    </div>

                    <div class="editor-field">
                      <div class="custom-field-label">
                        <span>{{ $t('editorPage.subConfig.basic.ignoreFailedRemoteSub.label') }}</span>
                      </div>
                      <button type="button" class="picker-select-btn" @click.stop="openSubFailureModePicker">
                        <span>{{ subFailureModeLabel }}</span>
                        <font-awesome-icon icon="fa-solid fa-chevron-down" />
                      </button>
                    </div>
                  </div>

                  <div class="collection-subs-box">
                    <button type="button" class="collection-subs-header" @click.stop="toggleManualSubscriptionsFold">
                      <span class="collection-subs-title">{{ $t('editorPage.subConfig.basic.subscriptions.label') }}</span>
                      <span class="collection-subs-value">
                        {{ selectedSubsDisplay }}
                        <font-awesome-icon
                          icon="fa-solid fa-chevron-down"
                          :class="{ 'is-folded': manualSubscriptionsIsFold }"
                        />
                      </span>
                    </button>

                    <div v-show="!manualSubscriptionsIsFold" class="include-subs-wrapper">
                      <div v-show="!manualSubscriptionsIsFold && tags && tags.length > 0" class="tag-check">
                        <div class="radio-wrapper">
                          <span
                            v-for="i in tags"
                            :key="i.value"
                            :class="{ tag: true, current: i.value === tag }"
                            @click="setTag(i.value)"
                          >
                            {{ i.label }}
                          </span>
                        </div>
                        <nut-checkbox v-model="subCheckbox" :indeterminate="subCheckboxIndeterminate" @click="subCheckboxClick"></nut-checkbox>
                      </div>
                      <nut-checkboxgroup
                        v-show="!manualSubscriptionsIsFold"
                        v-model="visibleSelectedSubscriptions"
                        :class="[
                          'subs-checkbox-wrapper',
                          {
                            'is-simple-mode': appearanceSetting.isSimpleMode,
                            'is-dragging': isDragging,
                          },
                        ]"
                      >
                        <draggable
                          v-model="displayedSubsSelectList"
                          item-key="0"
                          animation="300"
                          :scroll-sensitivity="200"
                          :force-fallback="true"
                          :scroll-speed="8"
                          :scroll="true"
                          handle=".drag-handle"
                          @start="onStartDrag"
                          @end="onEndDrag"
                        >
                          <template #item="{ element }">
                            <nut-checkbox
                              :key="element[0]"
                              :label="element[0]"
                              text-position="left"
                              class="subs-checkbox"
                            >
                              <div class="sub-img-wrapper">
                                <nut-avatar
                                  :class="{ 'sub-item-customer-icon': !element[4], 'icon': true }"
                                  v-if="element[2]"
                                  :size="chooserAvatarSize"
                                  :url="element[2]"
                                  bg-color=""
                                ></nut-avatar>
                                <span class="sub-item">
                                  <span class="name">{{ element[1] }}</span>
                                  <span class="tag" v-for="i in element[3]" :key="i">
                                    <nut-tag>{{ i }}</nut-tag>
                                  </span>
                                </span>
                                <font-awesome-icon icon="fa-solid fa-bars" class="drag-handle" />
                              </div>
                            </nut-checkbox>
                          </template>
                        </draggable>
                      </nut-checkboxgroup>
                    </div>
                  </div>

                  <nut-form-item
                    prop="subUserinfo"
                    class="editor-field editor-field--full"
                  >
                    <template #label>
                      <div class="label-with-link">
                        <span>{{ $t('editorPage.subConfig.basic.subUserinfo.label') }}</span>
                        <button type="button" class="tip-link-btn" @click="subUserinfoTips">?</button>
                      </div>
                    </template>
                    <input
                      class="modern-input"
                      v-model.trim="form.subUserinfo"
                      :placeholder="$t('editorPage.subConfig.basic.subUserinfo.placeholder')"
                      type="text"
                    />
                  </nut-form-item>
                </template>
              </div>
            </section>
          </nut-form>
        </div>

        <!-- 右侧副列：常用配置 + 节点操作 -->
        <aside class="editor-side-column">
          <CommonBlock />
          <ActionBlock
            ref="actionBlockRef"
            :checked="actionsChecked"
            :list="actionsList"
            @updateCustomNameModeFlag="updateCustomNameModeFlag"
            @addAction="addAction"
            @deleteAction="deleteAction"
            @toggleAction="toggleAction"
          />
        </aside>
      </div>
    </div>

    <div class="bottom-btn-wrapper">
      <div class="bottom-btn-inner">
        <button type="button" @click="compare" class="editor-footer-btn editor-footer-btn--secondary">
          <font-awesome-icon icon="fa-solid fa-eye" />
          <span>{{ $t('editorPage.subConfig.btn.compare') }}</span>
        </button>
        <button type="button" @click="submit" class="editor-footer-btn editor-footer-btn--primary">
          <font-awesome-icon icon="fa-solid fa-floppy-disk" />
          <span>{{ $t('editorPage.subConfig.btn.save') }}</span>
        </button>
      </div>
    </div>
  </div>
<div v-else style="width: 100%;max-height: 95vh;">
    <button class="cimg-button" @click="isDis = true">
      <font-awesome-icon icon="fa-solid fa-minimize" />
      {{ $t(`editorPage.subConfig.basic.url.tips.fullScreenEditCancel`) }}
    </button>
    <cmView :isReadOnly="false" id="SubEditer" />
  </div>
  <CompareTable
    v-if="compareTableIsVisible"
    :name="configName"
    :compareData="compareData"
    :showRefresh="true"
    @closeCompare="closeCompare"
    @refresh="refreshCompare"
  />
  <DesktopPicker
    v-if="editType === 'collections'"
    v-model="selectedSubFailureMode"
    v-model:visible="showSubFailureModePicker"
    :columns="subFailureModeColumns"
    :title="$t(`editorPage.subConfig.basic.ignoreFailedRemoteSub.label`)"
    :cancel-text="$t(`editorPage.subConfig.sourceNamePicker.cancel`)"
    :ok-text="$t(`editorPage.subConfig.sourceNamePicker.confirm`)"
    @confirm="handleSubFailureModeConfirm"
  />
  <DesktopPicker
    v-model="selectedTemplateValue"
    v-model:visible="showTemplatePicker"
    :columns="templateColumns"
    :title="$t(`editorPage.subConfig.basic.template.pickerTitle`)"
    :cancel-text="$t(`editorPage.subConfig.sourceNamePicker.cancel`)"
    :ok-text="$t(`editorPage.subConfig.sourceNamePicker.confirm`)"
    @confirm="handleTemplateConfirm"
  />
  <tag-popup
    v-model:visible="tagPopupVisible"
    ref="tagPopupRef"
    :currentTag="currentTag"
    @setTag="setTagValue">
  </tag-popup>
</template>

<script lang="ts" setup>
import { useCloudflareApi } from "@/api/app";
import logoIcon from "@/assets/icons/logo.png";
import logoRedIcon from "@/assets/icons/logo-red.png";
import { usePopupRoute } from "@/hooks/usePopupRoute";
import { useAppNotifyStore } from "@/store/appNotify";
import { useGlobalStore } from "@/store/global";
import { useSettingsStore } from '@/store/settings';
import { useSubsStore } from "@/store/subs";
import { useSystemStore } from "@/store/system";
import { addItem, deleteItem, toggleItem } from "@/utils/actionsOperate";
import { actionsToProcess } from "@/utils/actionsToPorcess";
import {
  getEditorFoldState,
  getEditorIsFolded,
  getEditorRouteValue,
  setEditorFoldState,
  setEditorRouteValue,
} from "@/utils/editorFoldState";
import {
  getEditorActiveTab,
  setEditorActiveTab,
} from "@/utils/editorTabState";
import { getEditorTabForValidationErrors } from "@/utils/editorTabValidation";
import { initStores } from "@/utils/initApp";
import draggable from "vuedraggable";
import CompareTable from "@/views/CompareTable.vue";
import ActionBlock from "@/views/editor/ActionBlock.vue";
import ScriptAction from "@/views/editor/components/ScriptAction.vue";
import CommonBlock from "@/views/editor/CommonBlock.vue";
import ActionRadio from "@/views/editor/components/ActionRadio.vue";
import FilterSelect from "@/views/editor/components/FilterSelect.vue";
import HandleDuplicate from "@/views/editor/components/HandleDuplicate.vue";
import Regex from "@/views/editor/components/Regex.vue";
import Sort from "@/views/editor/components/Sort.vue";
import TagPopup from "@/components/TagPopup.vue";
import DesktopPicker from "@/components/DesktopPicker.vue";
import EditorGroupingTips from "@/components/EditorGroupingTips.vue";
import { Dialog, Toast } from "@nutui/nutui";
import { storeToRefs } from "pinia";
import {
  computed,
  provide,
  reactive,
  ref,
  shallowRef,
  toRaw,
  watchEffect,
  watch,
} from "vue";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";
import cmView from "@/views/editCode/cmView.vue";
import { useCodeStore } from "@/store/codeStore";
const cmStore = useCodeStore();
const isDis = ref(true)
const { t, locale } = useI18n();
const route = useRoute();
const router = useRouter();
const SUB_EDITOR_TAB_STORAGE_KEY = "sub-editor-active-tab";
const MANUAL_SUBSCRIPTIONS_FOLD_STORAGE_KEY = "manual-subscriptions-fold";
const MANUAL_SUBSCRIPTIONS_GROUP_STORAGE_KEY = "manual-subscriptions-group";
const cloudflareApi = useCloudflareApi();
const editType = route.params.editType as string;
const configName = route.params.id as string;
const subsStore = useSubsStore();
const { showNotify } = useAppNotifyStore();

const globalStore = useGlobalStore();
const systemStore = useSystemStore();
const settingsStore = useSettingsStore();
const { appearanceSetting } = storeToRefs(settingsStore);
const { navBarHeight } = storeToRefs(systemStore);

const padding = "env(safe-area-inset-bottom)";
const routeConfigName = computed(() => route.params.id as string);
const isEditMode = computed(() => routeConfigName.value !== "UNTITLED");
const editorGroupingMode = computed<EditorGroupingMode>(() => appearanceSetting.value.editorGroupingMode || "edit-only");
const editorTabsEnabled = computed(() => {
  if (editorGroupingMode.value === "disabled") return false;
  return true;
});
const SUB_EDITOR_TABS = ["display", "content", "actions"] as const;
type SubEditorTab = (typeof SUB_EDITOR_TABS)[number];
const SUB_EDITOR_PROP_TO_TAB: Partial<Record<string, SubEditorTab>> = {
  name: "display",
  displayName: "display",
  remark: "display",
  tag: "display",
  icon: "display",
  isIconColor: "display",
  source: "content",
  url: "content",
  content: "content",
  passThroughUA: "content",
  ua: "content",
  subUserinfo: "content",
  ignoreFailedRemoteSub: "content",
};
const availableEditorTabs = computed(() => [...SUB_EDITOR_TABS]);
const getSubEditorActiveTab = (
  path: string,
  tabs: readonly (typeof SUB_EDITOR_TABS)[number][],
) => {
  const defaultTab = tabs[0] || "display";

  if (!isEditMode.value) {
    return defaultTab;
  }

  return getEditorActiveTab(
    SUB_EDITOR_TAB_STORAGE_KEY,
    path,
    tabs,
    defaultTab,
  );
};
const activeEditorTab = ref(getSubEditorActiveTab(route.path, availableEditorTabs.value));
const isSubFormTabActive = computed(() => {
  return !editorTabsEnabled.value || ["display", "content"].includes(activeEditorTab.value);
});
watch(
  [() => route.path, availableEditorTabs, isEditMode],
  ([path, tabs]) => {
    activeEditorTab.value = getSubEditorActiveTab(path, tabs);
  },
  { immediate: true },
);
watch(activeEditorTab, (tab) => {
  if (!isEditMode.value) return;

  setEditorActiveTab(SUB_EDITOR_TAB_STORAGE_KEY, route.path, tab);
});
const setActiveSubEditorTab = (tab: SubEditorTab) => {
  if (!editorTabsEnabled.value) return;

  activeEditorTab.value = tab;
};
const focusValidationErrorTab = (errors: unknown) => {
  const tab = getEditorTabForValidationErrors(errors, SUB_EDITOR_PROP_TO_TAB);
  if (tab) {
    setActiveSubEditorTab(tab);
  }
};
const manualSubscriptionsDefaultFolded = computed(() => {
  return (appearanceSetting.value.manualSubscriptionsDisplayMode || "collapsed") === "collapsed";
});
const manualSubscriptionsIsFold = ref(
  getEditorIsFolded(
    MANUAL_SUBSCRIPTIONS_FOLD_STORAGE_KEY,
    route.path,
    manualSubscriptionsDefaultFolded.value,
  ),
);
const toggleManualSubscriptionsFold = () => {
  manualSubscriptionsIsFold.value = !manualSubscriptionsIsFold.value;
  setEditorFoldState(
    MANUAL_SUBSCRIPTIONS_FOLD_STORAGE_KEY,
    route.path,
    manualSubscriptionsIsFold.value,
  );
};
watch(
  [() => route.path, manualSubscriptionsDefaultFolded],
  ([path, defaultFolded]) => {
    if (getEditorFoldState(MANUAL_SUBSCRIPTIONS_FOLD_STORAGE_KEY, path) === undefined) {
      manualSubscriptionsIsFold.value = defaultFolded;
      return;
    }

    manualSubscriptionsIsFold.value = getEditorIsFolded(
      MANUAL_SUBSCRIPTIONS_FOLD_STORAGE_KEY,
      path,
      defaultFolded,
    );
  },
);
const chooserAvatarSize = computed(() => {
  return appearanceSetting.value.isSimpleMode ? "28" : "32";
});

type SubSelectRow = [string, string, string | undefined, string[] | undefined, boolean];

  const sub = computed(() => subsStore.getOneSub(configName));
  const collection = computed(() => subsStore.getOneCollection(configName));

  
  const subsSelectList = computed<SubSelectRow[]>(() => {
    return subsStore.subs.map(item => {
      return [
        item.name,
        item.displayName || item['display-name'] || item.name,
        item.icon || (appearanceSetting.value.isDefaultIcon ? logoIcon : logoRedIcon),
        item.tag,
        item.isIconColor !== false
      ];
    });
  });
  const hasUntagged = ref(false);
  const tags = computed(() => {
    if(!subsStore.subs || subsStore.subs.length === 0) return []
    const set = new Set()
    subsStore.subs.forEach(sub => {
      if (Array.isArray(sub.tag) && sub.tag.length > 0) {
        sub.tag.forEach(i => {
          set.add(i)
        });
      } else {
        hasUntagged.value = true
      }
    })

    let tags: any[] = Array.from(set)
    // if(tags.length === 0) return []
    tags = tags.map(i => ({ label: i, value: i }));
    const result = [{ label: t("specificWord.all"), value: "all" }, ...tags]
    if(hasUntagged.value) result.push({ label: t("specificWord.untagged"), value: "untagged" })
    return result
  });
  const tag = ref('all');
  const manualSubscriptionsGroupInitialized = ref(false);
  const manualSubscriptionsGroupTouched = ref(false);
  const tagPopupVisible = ref(false);
  const tagPopupRef = ref(null);
  const currentTag = computed(() => form.tag)
  const showTagPopup = () => {
    tagPopupVisible.value = true
  };
  const setTagValue = (tag: any) => {
    form.tag = tag;
  };
const selectedSubs = computed(() => {
  const subscriptions = form.subscriptions || [];
  if(!Array.isArray(subscriptions) || subscriptions.length === 0) {
    if (!Array.isArray(subsSelectList.value) || subsSelectList.value.length === 0) return `: ${t(`editorPage.subConfig.basic.subscriptions.empty`)}`
    return `: ${t(`editorPage.subConfig.basic.subscriptions.allEnabled`)}`
  }
    return `: ${subscriptions.map((name) => {
      const sub = subsStore.getOneSub(name);
      if(!sub) form.subscriptions = form.subscriptions.filter((n) => n !== name);
      return sub?.displayName || sub?.["display-name"] || sub?.name || `${name}(🚫)`;
    }).join(', ')}`
  });
const selectedSubsDisplay = computed(() => selectedSubs.value.replace(/^:\s*/, ""));
  const subFailureModeOptions = computed(() => {
    const prefix = "editorPage.subConfig.basic.ignoreFailedRemoteSub";
    return [
      {
        value: "disabled",
        label: t(`${prefix}.disabled`),
        note: t(`${prefix}.disabledNote`),
      },
      {
        value: "skip",
        label: t(`${prefix}.skip`),
        note: t(`${prefix}.skipNote`),
      },
    ];
  });
  const formatFailureModePickerText = (label: string, note?: string) => {
    if (!note) return label;
    return locale.value.startsWith("zh")
      ? `${label}（${note}）`
      : `${label} (${note})`;
  };
  const subFailureModeValue = computed(() => {
    return form.ignoreFailedRemoteSub === false || form.ignoreFailedRemoteSub == null
      ? "disabled"
      : "skip";
  });
  const subFailureModeColumns = computed(() => {
    return subFailureModeOptions.value.map((option) => ({
      text: formatFailureModePickerText(option.label, option.note),
      value: option.value,
    }));
  });
  const subFailureModeLabel = computed(() => {
    return subFailureModeOptions.value.find(
      (option) => option.value === subFailureModeValue.value
    )?.label || "";
  });
  const showSubFailureModePicker = ref(false);
  const selectedSubFailureMode = ref<string[]>([]);
  const openSubFailureModePicker = () => {
    selectedSubFailureMode.value = [subFailureModeValue.value];
    showSubFailureModePicker.value = true;
  };
  const handleSubFailureModeConfirm = ({ selectedValue }) => {
    const nextValue =
      selectedValue[0] ?? subFailureModeColumns.value[0]?.value ?? "disabled";
    selectedSubFailureMode.value = [nextValue];
    form.ignoreFailedRemoteSub = nextValue;
    showSubFailureModePicker.value = false;
  };
  const compareTableIsVisible = ref(false);
  usePopupRoute(compareTableIsVisible);
  const compareData = ref();
  const templateOptions = ref<any[]>([]);
  const showTemplatePicker = ref(false);
  const selectedTemplateValue = ref<string[]>([]);
  const selectedTemplate = computed(() => {
    return templateOptions.value.find((template) => template.name === form.templateId);
  });
  const selectedTemplateLabel = computed(() => {
    const template = selectedTemplate.value;
    if (!template) return form.templateId || "ACL4SSR Mihomo";
    return template.displayName || template.name;
  });
  const templateColumns = computed(() => {
    return templateOptions.value.map((template) => {
      const label = template.displayName || template.name;
      const type = template.readonly
        ? t("editorPage.subConfig.basic.template.builtIn")
        : t("editorPage.subConfig.basic.template.custom");
      return {
        text: `${label}（${type} · ${template.target || "mihomo"}）`,
        value: template.name,
      };
    });
  });
  const openTemplatePicker = () => {
    selectedTemplateValue.value = [form.templateId || templateColumns.value[0]?.value || "acl4ssr-mihomo"];
    showTemplatePicker.value = true;
  };
  const handleTemplateConfirm = ({ selectedValue }) => {
    const nextValue = selectedValue[0] ?? templateColumns.value[0]?.value ?? "acl4ssr-mihomo";
    selectedTemplateValue.value = [nextValue];
    form.templateId = nextValue;
    showTemplatePicker.value = false;
  };

let scrollTop = 0;
const isInit = ref(false);
const ruleForm = ref<any>(null);
const actionsChecked = reactive([]);
const actionsList = reactive([]);
const isget = ref(false);
const fileInput = ref(null);
const localPreviewLoading = ref(false);
const localPreviewSummary = ref<{
  status: "success" | "danger";
  title: string;
  detail?: string;
  types?: Record<string, number>;
} | null>(null);
const UPDATE_MODE_OPTIONS = ["client", "scheduled", "manual"] as const;
const UPDATE_INTERVAL_OPTIONS = [1, 3, 6, 12, 24] as const;
const syncingSnapshot = ref(false);

const form = reactive<any>({
  name: "",
  displayName: "",
  form: "",
  remark: "",
  ignoreFailedRemoteSub: false,
  passThroughUA: false,
  icon: "",
  isIconColor: true,
  updateMode: "client",
  updateIntervalHours: 6,
  lastSyncedAt: 0,
  lastSyncNodeCount: 0,
  process: [],
});
provide("form", form);

const updateModeHint = computed(() => {
  if (form.updateMode === "scheduled") return t("editorPage.subConfig.basic.updateMode.hintScheduled");
  if (form.updateMode === "manual") return t("editorPage.subConfig.basic.updateMode.hintManual");
  return t("editorPage.subConfig.basic.updateMode.hintClient");
});

const lastSyncedLabel = computed(() => {
  const ts = Number(form.lastSyncedAt) || 0;
  if (!ts) return t("editorPage.subConfig.basic.updateMode.neverSynced");
  const timeText = new Date(ts).toLocaleString();
  return t("editorPage.subConfig.basic.updateMode.lastSynced", { time: timeText });
});

const syncSnapshotNow = async () => {
  if (!form.name || syncingSnapshot.value) return;
  syncingSnapshot.value = true;
  try {
    const res = await cloudflareApi.syncSource(form.name);
    const payload = res?.data as any;
    const data = payload?.data;
    if (payload?.status === "success" && data) {
      form.lastSyncedAt = data.lastSyncedAt || Date.now();
      form.lastSyncNodeCount = data.nodes || 0;
      if (typeof data.source?.content === "string") {
        form.content = data.source.content;
      }
      await subsStore.fetchSubsData();
      showNotify({
        type: "success",
        title: t("editorPage.subConfig.basic.updateMode.syncSuccess", { count: data.nodes ?? 0 }),
      });
    } else {
      throw new Error("sync failed");
    }
  } catch (e: any) {
    showNotify({
      type: "danger",
      title: t("editorPage.subConfig.basic.updateMode.syncFailed", { e: e?.message ?? e }),
    });
  } finally {
    syncingSnapshot.value = false;
  }
};

const ignoreList: string[] = ["Quick Setting Operator"];
const localContentText = computed(() => String(cmStore.EditCode['SubEditer'] || form.content || ""));
const localPreviewTypeBadges = computed(() => {
  const types = localPreviewSummary.value?.types || {};
  return Object.entries(types)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([type, count]) => `${type} × ${count}`);
});
watch(
  () => cmStore.EditCode['SubEditer'],
  (newCode) => {
    form.content = newCode;
    localPreviewSummary.value = null;
  }
);

watchEffect(() => {
  if (isInit.value) return;
  if (configName === "UNTITLED") {
    // 新建时，初始化表单
    switch (editType) {
      case "collections":
        form.subscriptions = [];
        form.templateId = "acl4ssr-mihomo";
        break;
      case "subs":
        form.source = "remote";
        form.url = "";
        form.content = "";
        form.ua = "";
        form.updateMode = "client";
        form.updateIntervalHours = 6;
        form.lastSyncedAt = 0;
        form.lastSyncNodeCount = 0;
        cmStore.setEditCode('SubEditer', "");
        break;
    }
    // 标记 加载完成
    isInit.value = true;
    return;
  }

  const sourceData: any = toRaw(sub.value) || toRaw(collection.value);
  if (!sourceData) {
    return;
  }
  if (!Array.isArray(sourceData.process)) {
    sourceData.process = [];
  }
  const newProcess = JSON.parse(JSON.stringify(sourceData.process));
  let ignoreFailedRemoteSub = sourceData.ignoreFailedRemoteSub;
  if (ignoreFailedRemoteSub === true || ignoreFailedRemoteSub === 'quiet' || ignoreFailedRemoteSub === 'enabled') {
    ignoreFailedRemoteSub = 'skip';
  } else if (ignoreFailedRemoteSub === false || ignoreFailedRemoteSub == null) {
    ignoreFailedRemoteSub = 'disabled';
  }
  form.ignoreFailedRemoteSub = ignoreFailedRemoteSub;
  form.passThroughUA = sourceData.passThroughUA;
  form.name = sourceData.name;
  form.displayName = sourceData.displayName || sourceData["display-name"];
  form.remark = sourceData.remark;
  form.icon = sourceData.icon;
  form.isIconColor = sourceData.isIconColor !== false;
  form.process = newProcess;
  form.subUserinfo = sourceData.subUserinfo;
  form.tag = Array.isArray(sourceData.tag)
    ? sourceData.tag.join(", ")
    : sourceData.tag;
  switch (editType) {
    case "collections":
      form.subscriptions = Array.isArray(sourceData.subscriptions)
        ? [...sourceData.subscriptions]
        : [];
      form.templateId = sourceData.templateId || "acl4ssr-mihomo";
      break;
    case "subs":
      form.source = sourceData.source;
      form.url = sourceData.url;
      form.content = sourceData.content;
      form.updateMode = sourceData.updateMode || "client";
      form.updateIntervalHours = Number(sourceData.updateIntervalHours) || 6;
      form.lastSyncedAt = Number(sourceData.lastSyncedAt) || 0;
      form.lastSyncNodeCount = Number(sourceData.lastSyncNodeCount) || 0;
      cmStore.setEditCode('SubEditer', sourceData.content);
      form.ua = sourceData.ua;
      form._savedUA = sourceData._savedUA;
      if(form.passThroughUA && form.ua){
        showNotify({
          type: "warning",
          title: t(`editorPage.subConfig.basic.passThroughUA.warning`),
          duration: 65535,
        });
      }
      break;
  }

  if (sourceData.process.length > 0) {
    form.process.forEach((item) => {
      const { type, id, customName, disabled } = item;

      if (!ignoreList.includes(type)) {
        actionsChecked.push([id, true]);
        const action = {
          type,
          id,
          customName,
          tipsDes: t(`editorPage.subConfig.nodeActions['${type}'].tipsDes`),
          component: null,
          enabled: !disabled,
        };
          switch (type) {
          case "Flag Operator":
          case "Resolve Domain Operator":
            action.component = shallowRef(ActionRadio);
            break;
          case "Sort Operator":
            action.component = shallowRef(Sort);
            break;
          case "Region Filter":
          case "Type Filter":
            action.component = shallowRef(FilterSelect);
            break;
          case "Regex Filter":
          case "Regex Sort Operator":
          case "Regex Delete Operator":
          case "Regex Rename Operator":
            action.component = shallowRef(Regex);
            break;
          case "Handle Duplicate Operator":
            action.component = shallowRef(HandleDuplicate);
            break;
          case "Script Filter":
          case "Script Operator":
            action.component = shallowRef(ScriptAction);
            break;
          default:
            break;
        }
        actionsList.push(action);
      }
    });
  }
  // 标记 加载完成
  isInit.value = true;
  return;
});

watchEffect(async () => {
  if (editType !== "collections" || templateOptions.value.length > 0) return;
  const res = await cloudflareApi.getTemplates();
  if (res?.data?.status === "success" && Array.isArray(res.data.data)) {
    templateOptions.value = res.data.data;
  }
});

const addAction = (val) => {
  addItem(form, actionsList, actionsChecked, val, t);
};

const deleteAction = (id) => {
  deleteItem(form, actionsList, actionsChecked, id);
};

const toggleAction = (id) => {
  toggleItem(actionsList, id);
};

const closeCompare = () => {
  document.querySelector("html").style["overflow-y"] = "";
  document.querySelector("html").style.height = "";
  document.body.style.height = "";
  document.body.style["overflow-y"] = "";
  (document.querySelector("#app") as HTMLElement).style["overflow-y"] = "";
  (document.querySelector("#app") as HTMLElement).style.height = "";

  compareTableIsVisible.value = false;

  window.scrollTo({
    top: scrollTop,
    behavior: "instant" as any,
  });

  router.back();
};
const upload = async() => {
  try {
    fileInput.value.click()
  } catch (e) {
    console.error(e);
  }
}

const readTextFile = (file: File) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result || ""));
  reader.onerror = () => reject(reader.error || new Error("Failed to read file"));
  reader.readAsText(file);
});

const summarizePreviewNodes = (nodes: any[]) => {
  return nodes.reduce<Record<string, number>>((result, node) => {
    const type = String(node?.type || t("specificWord.unknownType"));
    result[type] = (result[type] || 0) + 1;
    return result;
  }, {});
};

const formatPreviewSummary = (nodes: any[]) => {
  const types = summarizePreviewNodes(nodes);
  const typeText = Object.entries(types)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([type, count]) => `${type} × ${count}`)
    .join(", ");
  return {
    title: t("editorPage.subConfig.basic.content.validation.success", { count: nodes.length }),
    detail: typeText ? t("editorPage.subConfig.basic.content.validation.detail", { types: typeText }) : "",
    types,
  };
};

const validateLocalContent = async (content = localContentText.value, options?: { notify?: boolean }) => {
  if (form.source !== "local") return false;
  const raw = String(content || "");
  if (!raw.trim()) {
    localPreviewSummary.value = {
      status: "danger",
      title: t("editorPage.subConfig.basic.content.validation.empty"),
    };
    return false;
  }

  localPreviewLoading.value = true;
  try {
    const res = await cloudflareApi.previewItem("sub", {
      ...toRaw(form),
      source: "local",
      content: raw,
      process: actionsToProcess(form.process, actionsList, ignoreList),
    });
    const responsePayload: any = res?.data;
    const nodes = Array.isArray(responsePayload?.data?.original) ? responsePayload.data.original : [];
    if (responsePayload?.status !== "success" || nodes.length === 0) {
      throw new Error(responsePayload?.error?.message || t("editorPage.subConfig.basic.content.validation.noNodes"));
    }
    const summary = formatPreviewSummary(nodes);
    localPreviewSummary.value = { status: "success", ...summary };
    if (options?.notify) {
      showNotify({
        type: "success",
        title: summary.title,
        content: summary.detail,
      });
    }
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    localPreviewSummary.value = {
      status: "danger",
      title: t("editorPage.subConfig.basic.content.validation.failed"),
      detail: message,
    };
    if (options?.notify) {
      showNotify({
        type: "danger",
        title: t("editorPage.subConfig.basic.content.validation.failed"),
        content: message,
      });
    }
    return false;
  } finally {
    localPreviewLoading.value = false;
  }
};

const fileChange = async (event) => {
  const file = event.target.files[0];
  if(!file) return
  try {
    const content = await readTextFile(file);
    cmStore.setEditCode("SubEditer", content);
    await validateLocalContent(content, { notify: true });
  } catch (e) {
    showNotify({
      type: "danger",
      title: t("editorPage.subConfig.basic.content.validation.importFailed"),
    });
    console.error(e);
  }
};
const fetchCompareData = async () => {
  Toast.loading(t("editorPage.subConfig.basic.content.validation.compareLoading"), {
    id: "compare",
    cover: true,
    duration: 1500,
  });
  try {
    const data: any = JSON.parse(JSON.stringify(toRaw(form)));
    data.process = actionsToProcess(data.process, actionsList, ignoreList);
    if (data.ignoreFailedRemoteSub === "disabled") {
      data.ignoreFailedRemoteSub = false;
    }
    delete data.firstSubFlow;
    delete data.proxy;
    delete data.mergeSources;
    data.tag = [
      ...new Set(
        (data.tag || "")
          .split(",")
          .map((item: string) => item.trim())
          .filter((item: string) => item.length)
      ),
    ];
    actionsChecked.forEach((item) => {
      if (!item[1]) {
        const index = data.process.findIndex((i) => i.id === item[0]);
        if (index > -1) {
          data.process.splice(index, 1);
        }
      }
    });
    // if (configName !== "UNTITLED") {
    //   await subsStore.fetchFlows(ref([data]).value);
    // }
    const type = editType === "collections" ? "collection" : "sub";
    const res = await cloudflareApi.previewItem(type, data);
    if (res?.data?.status === "success") {
      compareData.value = res.data.data;
    } else {
      compareData.value = null;
    }
  } catch (e) {
    console.error(e);
    compareData.value = null;
  }
  Toast.hide("compare");
};

const openComparePanel = () => {
  scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
  globalStore.setSavedPositions(route.path, { left: 0, top: scrollTop });

  document.querySelector("html").style["overflow-y"] = "hidden";
  document.querySelector("html").style.height = "100%";
  document.body.style.height = "100%";
  document.body.style["overflow-y"] = "hidden";
  (document.querySelector("#app") as HTMLElement).style["overflow-y"] = "hidden";
  (document.querySelector("#app") as HTMLElement).style.height = "100%";

  compareTableIsVisible.value = true;
};

const compare = () => {
  ruleForm.value.validate().then(async ({ valid, errors }: any) => {
    if (!valid) {
      focusValidationErrorTab(errors);
      Dialog({
        title: t(`editorPage.subConfig.pop.errorTitle`),
        content: errors[0].message,
        popClass: "auto-dialog",
        noCancelBtn: true,
        okText: t(`editorPage.subConfig.pop.errorBtn`),
        // @ts-ignore
        closeOnClickOverlay: true,
      });
      return;
    }
    await fetchCompareData();
    openComparePanel();
  });
};

const refreshCompare = async () => {
  await fetchCompareData();
};

const passThroughUAOn = computed(() => {
  return form.source === "remote" && form.passThroughUA;
});

const userAgentPlaceholder = computed(() => {
  return passThroughUAOn.value
    ? t(`editorPage.subConfig.basic.ua.placeholderDisabled`)
    : t(`editorPage.subConfig.basic.ua.placeholder`);
});

const handlePassThroughUAChange = (val) => {
  if (val) {
    form._savedUA = form.ua;
    form.ua = "";
  } else {
    if (form._savedUA !== undefined) {
      form.ua = form._savedUA;
      form._savedUA = undefined;
    }
  }
};

const submit = () => {
  if (isget.value) {
    showNotify({
      type: "success",
      title: t("editorPage.subConfig.basic.content.validation.submitBusy"),
    });
    return;
  }
  ruleForm.value.validate().then(async ({ valid, errors }: any) => {
    isget.value = true;
    // 如果验证失败
    if (!valid) {
      isget.value = false;
      focusValidationErrorTab(errors);
      Dialog({
        title: t(`editorPage.subConfig.pop.errorTitle`),
        content: errors[0].message,
        popClass: "auto-dialog",
        noCancelBtn: true,
        okText: t(`editorPage.subConfig.pop.errorBtn`),
        // @ts-ignore
        closeOnClickOverlay: true,
      });
      return;
    }
    Toast.loading(t("editorPage.subConfig.basic.content.validation.submitLoading"), {
      id: "submits",
      cover: true,
      duration: 1500,
    });
    // 如果验证成功，开始保存/修改
    const data: any = JSON.parse(JSON.stringify(toRaw(form)));
    if (editType === "subs" && data.source === "local") {
      const isValidLocalContent = await validateLocalContent(localContentText.value, { notify: true });
      if (!isValidLocalContent) {
        isget.value = false;
        Toast.hide("submits");
        focusValidationErrorTab([{ prop: "content" }]);
        return;
      }
      data.content = localContentText.value;
    }
    delete data.proxy;
    delete data.mergeSources;
    data.tag = [
      ...new Set(
        (data.tag || "")
          .split(",")
          .map((item: string) => item.trim())
          .filter((item: string) => item.length)
      ),
    ];
    data["display-name"] = data.displayName;
    data.process = actionsToProcess(data.process, actionsList, ignoreList);
    if (data.ignoreFailedRemoteSub === "disabled"){
      data.ignoreFailedRemoteSub = false;
    }
    delete data.firstSubFlow;

    let res = null;

    if (configName === "UNTITLED") {
      res = await cloudflareApi.createItem(editType, data);
      await subsStore.fetchSubsData();
      if (data.source === "remote") await initStores(false, true, { forceFlows: true });
    } else {
      let apiType = "";
      if (editType === "subs") {
        apiType = "sub";
      } else if (editType === "collections") {
        apiType = "collection";
      }
      res = await cloudflareApi.editItem(apiType, configName, data);

      if (configName === data.name) {
        // @ts-ignore
        await subsStore.updateOneData(editType, configName);
      } else {
        await subsStore.fetchSubsData();
      }
    }

    if (res?.data?.status === "success") {
      router.replace("/").then(() => {
        if (res)
          showNotify({
            type: "success",
            title: t(`editorPage.subConfig.pop.succeedMsg`),
          });
      });
    }
    isget.value = false;
    Toast.hide("submits");
  });
};

// 名称验证器
const nameValidator = (val: string): Promise<boolean> => {
  return new Promise((resolve) => {
    if (!/^[a-z0-9_-]{1,64}$/.test(val) || val === "UNTITLED") return resolve(false);
    const nameList = [
      ...subsStore.subs.map((item) => item.name),
      ...subsStore.collections.map((item) => item.name),
    ];
    return resolve(!(nameList.includes(val) && configName !== val));
  });
};

// url 格式验证器
const urlValidator = (val: string): Promise<boolean> => {
  return new Promise((resolve) => {
    if (/\n/.test(val)) {
      resolve(
        val
          .split(/[\r\n]+/)
          .map((i) => i.trim())
          .filter((i) => i.length)
          .every((i) => /^(http|https):\/\/\S+$/.test(i))
      );
    } else {
      resolve(/^(http|https):\/\/\S+$/.test(val));
    }
  });
};

  // 失去焦点触发验证
  const customerBlurValidate = (prop: string) => {
    ruleForm.value.validate(prop);
  };
  // 去除空格
  const strTrim = (prop: string) => {
    if (typeof form[prop] === "string") {
      // 去除首尾空格
      form[prop] = form[prop].trim();
    }
  }
  // 图标
  const subIcon = computed(() => {
    if (form.icon) {
      return form.icon
    } else {
      return appearanceSetting.value.isDefaultIcon ? logoIcon : logoRedIcon
    }
  })
  const uaTips = () => {
    Dialog({
        title: t("editorPage.subConfig.basic.ua.tips.title"),
        content: t("editorPage.subConfig.basic.ua.tips.content"),
        popClass: 'auto-dialog',
        okText: 'OK',
        noCancelBtn: true,
        closeOnPopstate: true,
        lockScroll: false,
      });
  };
  const subUserinfoTips = () => {
    Dialog({
        title: t("editorPage.subConfig.basic.subUserinfo.tips.title"),
        content: t("editorPage.subConfig.basic.subUserinfo.tips.content"),
        popClass: 'auto-dialog',
        okText: 'OK',
        noCancelBtn: true,
        closeOnPopstate: true,
        lockScroll: false,
      });
  };
  const templateTips = () => {
    const template = selectedTemplate.value;
    Dialog({
        title: selectedTemplateLabel.value,
        content: t("editorPage.subConfig.basic.template.tips", {
          type: template?.readonly
            ? t("editorPage.subConfig.basic.template.builtIn")
            : t("editorPage.subConfig.basic.template.custom"),
          target: template?.target || "mihomo",
        }),
        popClass: 'auto-dialog',
        textAlign: 'left',
        okText: 'OK',
        noCancelBtn: true,
        closeOnPopstate: true,
        lockScroll: false,
      });
  };
  const urlTips = () => {
    Dialog({
        title: t('editorPage.subConfig.basic.url.tips.title'),
        content: t('editorPage.subConfig.basic.url.tips.content'),
        popClass: 'auto-dialog',
        textAlign: 'left',
        okText: 'OK',
        noCancelBtn: true,
        closeOnPopstate: true,
        lockScroll: false,
      });
  };
  const contentTips = () => {
    Dialog({
        title: t('editorPage.subConfig.basic.content.tips.title'),
        content: t('editorPage.subConfig.basic.content.tips.content'),
        popClass: 'auto-dialog',
        textAlign: 'left',
        okText: 'OK',
        noCancelBtn: true,
        closeOnPopstate: true,
        lockScroll: false,
      });
  };
  const normalizeTagList = (value: any): string[] => {
    const source = Array.isArray(value) ? value : String(value || "").split(",");
    return source
      .map((item) => String(item).trim())
      .filter((item) => item.length);
  };
  const getMatchingCollectionGroup = () => {
    const collectionTags = normalizeTagList(form.tag);
    if (collectionTags.length === 0) return "";

    const subTagSet = new Set<string>();
    subsSelectList.value.forEach(([, , , subTags]) => {
      normalizeTagList(subTags).forEach((item) => subTagSet.add(item));
    });

    return collectionTags.find((item) => subTagSet.has(item)) || "";
  };
  const isManualSubscriptionsGroupAvailable = (group: string) => {
    if (group === "all") return true;
    if (!Array.isArray(tags.value) || tags.value.length === 0) return false;

    return tags.value.some((item) => item.value === group);
  };
  const applyInitialManualSubscriptionsGroup = () => {
    if (editType !== "collections") return;
    if (!isInit.value) return;
    if (manualSubscriptionsGroupInitialized.value || manualSubscriptionsGroupTouched.value) return;
    if (tag.value !== "all") return;

    const rememberedGroup = getEditorRouteValue(
      MANUAL_SUBSCRIPTIONS_GROUP_STORAGE_KEY,
      route.path,
    );
    if (rememberedGroup && isManualSubscriptionsGroupAvailable(rememberedGroup)) {
      tag.value = rememberedGroup;
      manualSubscriptionsGroupInitialized.value = true;
      return;
    }
    if (rememberedGroup && subsSelectList.value.length === 0) return;

    const matchedGroup = getMatchingCollectionGroup();
    if (!matchedGroup) return;

    tag.value = matchedGroup;
    manualSubscriptionsGroupInitialized.value = true;
  };
  const setTag = (current) => {
    manualSubscriptionsGroupTouched.value = true;
    tag.value = current;
    setEditorRouteValue(
      MANUAL_SUBSCRIPTIONS_GROUP_STORAGE_KEY,
      route.path,
      current,
    );
  };
  const shouldShowElement = (element) => {
    if(tag.value === 'all') return true
    if(tag.value === 'untagged') return !Array.isArray(element) || element.length === 0
    return element.includes(tag.value)
  };
  const ensureSubscriptions = (): string[] => {
    if (!Array.isArray(form.subscriptions)) {
      form.subscriptions = [];
    }
    return form.subscriptions;
  };
  const hasSameSubscriptions = (left: string[], right: string[]) => {
    return left.length === right.length && left.every((name, index) => name === right[index]);
  };
  const skipNextDisplayedListSync = ref(false);
  const replaceSubscriptions = (
    nextSubscriptions: string[],
    options?: { preserveDisplayedOrder?: boolean },
  ) => {
    const subscriptions = ensureSubscriptions();

    if (hasSameSubscriptions(subscriptions, nextSubscriptions)) {
      return;
    }

    if (options?.preserveDisplayedOrder) {
      skipNextDisplayedListSync.value = true;
    }

    subscriptions.splice(0, subscriptions.length, ...nextSubscriptions);
  };
  const syncSubscriptionsFromRows = (rows: SubSelectRow[]) => {
    const selectedSet = new Set(ensureSubscriptions());
    const nextSubscriptions = rows
      .filter(([name]) => selectedSet.has(name))
      .map(([name]) => name);

    replaceSubscriptions(nextSubscriptions, { preserveDisplayedOrder: true });
  };
  const selectedSubscriptions = computed(() => {
    return Array.isArray(form.subscriptions) ? form.subscriptions : [];
  });
  const isRowVisibleByName = (name: string) => {
    const row = subsSelectList.value.find((item) => item[0] === name);
    return row ? shouldShowElement(row[3]) : false;
  };
  const orderedSubsSelectList = computed<SubSelectRow[]>(() => {
    const selectedRows = selectedSubscriptions.value
      .map(name => subsSelectList.value.find(item => item[0] === name))
      .filter((item): item is SubSelectRow => Boolean(item));
    const selectedSet = new Set(selectedRows.map(([name]) => name));

    return [
      ...selectedRows,
      ...subsSelectList.value.filter(([name]) => !selectedSet.has(name)),
    ];
  });
  const getCurrentVisibleRows = () => {
    if (displayedSubsSelectList.value.length > 0) {
      return displayedSubsSelectList.value;
    }

    return orderedSubsSelectList.value.filter((item) => shouldShowElement(item[3]));
  };
  const visibleSelectedSubscriptions = computed<string[]>({
    get: () => {
      return selectedSubscriptions.value.filter((name) => isRowVisibleByName(name));
    },
    set: (visibleSelectedNames) => {
      const subscriptions = ensureSubscriptions();
      const visibleRowOrder = getCurrentVisibleRows().map(([name]) => name);
      const visibleSet = new Set(visibleRowOrder);
      const visibleSelectedSet = new Set(visibleSelectedNames);
      const visibleSelectedRowOrder = visibleRowOrder.filter((name) => visibleSelectedSet.has(name));
      const nextSubscriptions = subscriptions.filter((name) => {
        return !visibleSet.has(name) || visibleSelectedSet.has(name);
      });
      const findExistingIndex = (name: string) => nextSubscriptions.indexOf(name);

      visibleSelectedRowOrder.forEach((name, index) => {
        if (findExistingIndex(name) > -1) return;

        const nextVisibleAnchor = visibleSelectedRowOrder
          .slice(index + 1)
          .find((candidate) => findExistingIndex(candidate) > -1);

        if (nextVisibleAnchor) {
          nextSubscriptions.splice(findExistingIndex(nextVisibleAnchor), 0, name);
          return;
        }

        const previousVisibleAnchor = visibleSelectedRowOrder
          .slice(0, index)
          .reverse()
          .find((candidate) => findExistingIndex(candidate) > -1);

        if (previousVisibleAnchor) {
          nextSubscriptions.splice(findExistingIndex(previousVisibleAnchor) + 1, 0, name);
          return;
        }

        nextSubscriptions.push(name);
      });

      replaceSubscriptions(nextSubscriptions, { preserveDisplayedOrder: true });
    },
  });
  const mergeVisibleOrder = <T>(
    source: T[],
    reorderedVisibleItems: T[],
    shouldInclude: (item: T) => boolean,
  ) => {
    let visibleIndex = 0;

    return source.map((item) => {
      if (!shouldInclude(item)) {
        return item;
      }

      const reorderedItem = reorderedVisibleItems[visibleIndex];
      visibleIndex += 1;
      return reorderedItem ?? item;
    });
  };
  const subCheckboxIndeterminate = ref(true);
  const subCheckbox = ref(true);
  const subCheckboxClick = () => {
    const group = getCurrentVisibleRows().map(([name]) => name);
    if (subCheckboxIndeterminate.value) {
      visibleSelectedSubscriptions.value = group;
    } else if (!subCheckbox.value) {
      visibleSelectedSubscriptions.value = [];
      // subCheckbox.value = !subCheckbox.value
    } else {
      visibleSelectedSubscriptions.value = group;
      // subCheckbox.value = !subCheckbox.value
    }
    subCheckboxIndeterminate.value = false
  };
  const displayedSubsSelectList = ref<SubSelectRow[]>([]);
  const isDragging = ref(false);
  const syncDisplayedSubsSelectList = () => {
    displayedSubsSelectList.value = orderedSubsSelectList.value.filter((item) => shouldShowElement(item[3]));
  };

  const onStartDrag = () => {
    isDragging.value = true;
  };

  const onEndDrag = () => {
    const mergedRows = mergeVisibleOrder(
      orderedSubsSelectList.value,
      displayedSubsSelectList.value,
      (item) => shouldShowElement(item[3]),
    );
    isDragging.value = false;
    syncSubscriptionsFromRows(mergedRows);
    syncDisplayedSubsSelectList();
  };
  watch([() => form.tag, subsSelectList, tags, isInit], () => {
    applyInitialManualSubscriptionsGroup();
  }, { immediate: true, deep: true });
  watch([tag, subsSelectList], () => {
    if (isDragging.value) return;
    syncDisplayedSubsSelectList();
  }, { immediate: true });
  watch(selectedSubscriptions, () => {
    if (isDragging.value) return;
    if (skipNextDisplayedListSync.value) {
      skipNextDisplayedListSync.value = false;
      return;
    }
    syncDisplayedSubsSelectList();
  }, { deep: true });
  watch([tag, selectedSubscriptions, subsSelectList], () => {
    const selected = toRaw(selectedSubscriptions.value) || []
    const group = subsSelectList.value.filter(item => shouldShowElement(item[3])).map(item => item[0]) || []
    // 1. group 中不包含 selected 中的任何元素, subCheckbox 为 false, subCheckboxIndeterminate 为 false
    // 2. group 中包含 selected 中的任意元素, subCheckbox 为 true, subCheckboxIndeterminate 为 true
    // 3. group 中包含 selected 中的所有元素, subCheckbox 为 true, subCheckboxIndeterminate 为 false
    if (group.every(item => selected.includes(item))) {
      subCheckbox.value = true
      subCheckboxIndeterminate.value = false
    } else if (group.some(item => selected.includes(item))) {
      subCheckbox.value = true
      subCheckboxIndeterminate.value = true
    } else {
      subCheckbox.value = false
      subCheckboxIndeterminate.value = false
    }
  }, { immediate: true, deep: true });
  // const subCheckboxIndeterminate = computed(() => {
  //   const selected = toRaw(form.subscriptions)
  //   const currentGroup = subsSelectList.value.filter(item => shouldShowElement(item[3])).map(item => item[0])
  //   return true
  // });

const actionBlockRef = ref(null)
const customNameModeFlag = ref(false)
const updateCustomNameModeFlag = (flag) => customNameModeFlag.value = flag
const handleEditGlobalClick = () => {
  if (actionBlockRef.value) {
    if (customNameModeFlag.value) {
      // exit
      actionBlockRef.value.exitAllEditName();
    }
  }
}
</script>

<style lang="scss" scoped>
.page-wrapper {
  padding: 0 0 calc(v-bind("padding") + 80px) 0;

  :deep(.nut-cell-group__warp) {
    border-radius: 14px;
    background: transparent;
    box-shadow: none;
    margin: 0;
  }

  :deep(.nut-icon-tips:before),
  :deep(.nut-icon-shop:before) {
    cursor: pointer;
  }
}

.editor-workspace {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
  align-items: start;

  @media screen and (min-width: 1080px) {
    grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
    gap: 24px;
  }
}

.editor-main-column,
.editor-side-column {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.editor-form {
  display: flex;
  flex-direction: column;
  gap: 20px;

  :deep(.nut-cell-group__warp) {
    display: flex;
    flex-direction: column;
    gap: 20px;
    background: transparent;
  }
}

.editor-card {
  background: var(--card-color);
  border: 1px solid var(--divider-color);
  border-radius: 14px;
  overflow: hidden;
}

.editor-card-header {
  padding: 16px 20px;
  border-bottom: 1px solid var(--divider-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  h2 {
    margin: 0;
    font-size: 15px;
    font-weight: 700;
    color: var(--primary-text-color);
  }

  p {
    margin: 3px 0 0;
    font-size: 12px;
    color: var(--comment-text-color);
  }
}

.editor-card-title-group {
  display: flex;
  align-items: center;
  gap: 12px;
}

.editor-avatar-preview {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  border: 1px solid var(--divider-color);
  background: var(--background-color);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  overflow: hidden;

  .nut-image {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    overflow: hidden;
  }

  .sub-item-customer-icon {
    :deep(img) {
      opacity: 0.8;
      filter: brightness(var(--img-brightness));
    }
  }
}

.editor-card-body {
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.editor-fields-grid {
  padding: 18px 20px;
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px 16px;

  @media screen and (min-width: 640px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  &--sub {
    padding: 0;
  }
}

.editor-field {
  margin: 0 !important;
  padding: 0 !important;
  background: transparent !important;
  display: flex !important;
  flex-direction: column !important;
  align-items: stretch !important;
  gap: 6px;

  &::after {
    display: none !important;
  }

  &--full {
    grid-column: 1 / -1;
  }

  :deep(.nut-form-item__label) {
    width: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
    font-size: 13px;
    font-weight: 600;
    color: var(--second-text-color);
    text-align: left;
    line-height: 1.4;
  }

  :deep(.nut-form-item__body) {
    width: 100%;
  }

  :deep(.nut-form-item__body__tips) {
    text-align: left;
    margin-top: 4px;
    font-size: 12px;
  }
}

.custom-field-label,
.label-with-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--second-text-color);
  line-height: 1.4;
}

.tip-link-btn {
  border: 0;
  background: transparent;
  color: var(--primary-color);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  padding: 0 4px;

  &:hover {
    text-decoration: underline;
  }
}

.modern-input,
.modern-textarea {
  width: 100%;
  box-sizing: border-box;
  border: 1px solid var(--divider-color);
  border-radius: 9px;
  background: var(--background-color);
  color: var(--primary-text-color);
  font-size: 13px;
  outline: none;
  transition: border-color 0.16s ease, background-color 0.16s ease;

  &::placeholder {
    color: var(--comment-text-color);
  }

  &:focus {
    border-color: var(--primary-color);
    background: var(--card-color);
  }

  &:disabled,
  &[readonly] {
    opacity: 0.72;
    cursor: not-allowed;
  }
}

.modern-input {
  height: 38px;
  padding: 0 12px;
}

.modern-textarea {
  min-height: 92px;
  padding: 10px 12px;
  resize: vertical;
  line-height: 1.5;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

.input-with-action {
  display: flex;
  align-items: center;
  gap: 8px;

  .modern-input {
    flex: 1;
    min-width: 0;
  }
}

.inline-picker-btn {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  border-radius: 9px;
  border: 1px solid var(--divider-color);
  background: var(--background-color);
  color: var(--second-text-color);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;

  &:hover {
    border-color: var(--primary-color);
    color: var(--primary-color);
  }
}

.switch-row {
  height: 38px;
  display: flex;
  align-items: center;
}

.picker-select-btn {
  width: 100%;
  height: 38px;
  padding: 0 12px;
  border-radius: 9px;
  border: 1px solid var(--divider-color);
  background: var(--background-color);
  color: var(--primary-text-color);
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  cursor: pointer;
  text-align: left;

  svg {
    width: 11px;
    height: 11px;
    color: var(--comment-text-color);
    flex-shrink: 0;
  }

  &:hover {
    border-color: var(--primary-color);
  }
}

.collection-subs-box {
  border: 1px solid var(--divider-color);
  border-radius: 10px;
  background: var(--background-color);
  overflow: hidden;
}

.collection-subs-header {
  width: 100%;
  padding: 12px 14px;
  border: 0;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  cursor: pointer;

  .collection-subs-title {
    font-size: 13px;
    font-weight: 600;
    color: var(--primary-text-color);
  }

  .collection-subs-value {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
    color: var(--comment-text-color);

    svg {
      width: 11px;
      height: 11px;
      transition: transform 0.2s ease;

      &.is-folded {
        transform: rotate(-90deg);
      }
    }
  }
}

.local-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.cimg-button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 10px;
  border-radius: 8px;
  border: 1px solid var(--divider-color);
  background: var(--background-color);
  color: var(--second-text-color);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;

  &:hover:not(:disabled) {
    border-color: var(--primary-color);
    color: var(--primary-color);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.cm-editor-box {
  border: 1px solid var(--divider-color);
  border-radius: 10px;
  max-height: 50vh;
  overflow: auto;
}

.update-mode-box {
  padding: 14px 16px;
  border-radius: 10px;
  border: 1px solid var(--divider-color);
  background: var(--background-color);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.mode-segmented {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;

  @media screen and (max-width: 520px) {
    grid-template-columns: 1fr;
  }
}

.mode-option-btn {
  height: 36px;
  padding: 0 10px;
  border-radius: 8px;
  border: 1px solid var(--divider-color);
  background: var(--card-color);
  color: var(--second-text-color);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover:not(.active) {
    border-color: color-mix(in srgb, var(--primary-color) 40%, var(--divider-color));
    color: var(--primary-text-color);
  }

  &.active {
    border-color: var(--primary-color);
    background: color-mix(in srgb, var(--primary-color) 12%, var(--card-color));
    color: var(--primary-color);
    font-weight: 600;
  }
}

.interval-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.interval-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--second-text-color);
}

.interval-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.interval-chip {
  height: 28px;
  padding: 0 10px;
  border-radius: 999px;
  border: 1px solid var(--divider-color);
  background: var(--card-color);
  color: var(--second-text-color);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;

  &.active {
    border-color: var(--primary-color);
    background: var(--primary-color);
    color: #ffffff;
    font-weight: 600;
  }
}

.mode-hint {
  margin: 0;
  font-size: 12px;
  color: var(--comment-text-color);
  line-height: 1.5;
}

.snapshot-bar {
  padding-top: 8px;
  border-top: 1px solid var(--divider-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}

.snapshot-status {
  font-size: 12px;
  color: var(--second-text-color);
}

.sync-now-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 12px;
  border-radius: 7px;
  border: 1px solid color-mix(in srgb, var(--primary-color) 35%, transparent);
  background: color-mix(in srgb, var(--primary-color) 10%, var(--card-color));
  color: var(--primary-color);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;

  &:hover:not(:disabled) {
    background: var(--primary-color);
    color: #ffffff;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}

.tag-check {
  display: flex;
  justify-content: space-between;
  :deep(.nut-checkbox__label) {
    margin-left: 0;
    margin-right: 0;
  }
}

.radio-wrapper {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;

  &--left {
    justify-content: flex-start;
  }

  :deep(.nut-radio__button.false) {
    background: var(--background-color);
    border-color: var(--divider-color);
    color: var(--second-text-color);
  }

  :deep(.nut-radio__button) {
    padding: 6px 14px;
    border-radius: 8px;
  }
}

.form-block-wrapper {
  position: relative;

  .local-preview-summary {
    margin: 0 0 12px;
    padding: 10px 12px;
    border-radius: 10px;
    border: 1px solid var(--divider-color);
    background: var(--background-color);
    color: var(--second-text-color);
    font-size: 12px;

    &.is-success {
      border-color: color-mix(in srgb, var(--primary-color) 35%, var(--divider-color));

      .summary-title {
        color: var(--primary-color);
      }
    }

    &.is-danger {
      border-color: color-mix(in srgb, var(--danger-color, #fa2c19) 35%, var(--divider-color));

      .summary-title {
        color: var(--danger-color, #fa2c19);
      }
    }

    .summary-title {
      display: flex;
      align-items: center;
      gap: 6px;
      font-weight: 600;
    }

    .summary-detail {
      margin-top: 6px;
      overflow-wrap: anywhere;
    }

    .summary-types {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 8px;
    }
  }
}

.bottom-btn-wrapper {
  position: fixed;
  bottom: 0;
  z-index: 90;
  background: var(--nav-bar-color);
  backdrop-filter: blur(var(--nav-bar-blur));
  -webkit-backdrop-filter: blur(var(--nav-bar-blur));
  border-top: 1px solid var(--divider-color);
  @include centered-fixed-container;
}

.bottom-btn-inner {
  max-width: 1360px;
  margin: 0 auto;
  padding: 12px 14px calc(v-bind("padding") + 12px);
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  box-sizing: border-box;

  @media screen and (min-width: 768px) {
    padding: 12px 28px calc(v-bind("padding") + 12px);
  }

  @media screen and (min-width: 1200px) {
    padding: 12px 36px calc(v-bind("padding") + 12px);
  }
}

.editor-footer-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  height: 38px;
  min-width: 124px;
  padding: 0 18px;
  border-radius: 9px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid transparent;
  transition: all 0.16s ease;

  svg {
    width: 14px;
    height: 14px;
  }

  &--secondary {
    background: var(--card-color);
    border-color: var(--divider-color);
    color: var(--second-text-color);

    &:hover {
      border-color: var(--primary-color);
      color: var(--primary-color);
    }
  }

  &--primary {
    background: var(--primary-color);
    color: #ffffff;

    &:hover {
      background: var(--primary-color-end);
    }
  }

  @media screen and (max-width: 639px) {
    flex: 1;
    min-width: 0;
  }
}

.ignore-failed-wrapper {
  flex-direction: row;
  justify-content: space-between;
  :deep(.nut-form-item__label) {
    width: auto;
  }
  .switch-wrapper {
    display: flex;
    justify-content: flex-end
  }
}

.failure-mode-input {
  cursor: pointer;

  :deep(.nut-input),
  :deep(.nut-input-value),
  :deep(.nut-input-inner),
  :deep(.nut-input-box),
  :deep(.input-text),
  :deep(.nut-input__text--readonly),
  :deep(.nut-input-right-icon) {
    cursor: pointer;
  }
}

.failure-mode-trigger {
  :deep(.nut-form-item__body),
  :deep(.nut-cell__value) {
    cursor: pointer;
  }
}

.include-subs-trigger {
  cursor: pointer;

  :deep(.nut-form-item__label),
  :deep(.nut-form-item__body),
  :deep(.nut-cell__title),
  :deep(.nut-cell__value),
  :deep(.nut-input),
  :deep(.nut-input-value),
  :deep(.nut-input-inner),
  :deep(.nut-input-right-icon),
  :deep(input) {
    cursor: pointer;
  }

  :deep(.include-subs-trigger-input .nut-input-inner .nut-input-right-icon) {
    margin-left: 14px;
  }
}

.age-key-field {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 8px;
  align-items: center;
  width: 100%;
}

.include-subs-wrapper {
  display: flex;
  flex-direction: column;
  padding: 0 24px 12px;

  .tag-check {
    flex: 1;
    min-width: 0;
  }

  .radio-wrapper {
    display: flex;
    justify-content: flex-start;

    // :deep(.nut-radio__button.false) {
    //   background: var(--divider-color);
    //   border-color: transparent;
    //   color: var(--second-text-color);
    // }
    .tag {
      font-size: 12px;
      color: var(--second-text-color);
      margin: 0px 5px 0 0;
      padding: 7.5px 2.5px 4px;
      cursor: pointer;
      -webkit-user-select: none;
      user-select: none;
      border-bottom: 1px solid transparent;
    }
    .current {
      border-bottom: 1px solid var(--primary-color);
      color: var(--primary-color);
    }
  }

  :deep(.nut-form-item__label) {
    width: 100%;
    font-size: 12px;
    // margin-bottom: 12px;
  }

  .subs-checkbox-wrapper {
    flex-direction: row-reverse;

    &.is-dragging {
      .subs-checkbox,
      .sub-img-wrapper,
      .sub-img-wrapper * {
        -webkit-user-select: none;
        user-select: none;
      }
    }

    &.is-simple-mode {
      .subs-checkbox {
        padding: 10px 0 0 0;

        &:not(:last-child) {
          padding: 10px 0;
        }

        .sub-img-wrapper {
          font-size: 13px;

          .icon {
            margin-right: 6px;
          }

          .sub-item {
            margin: -3px 0 0 -3px;

            .name {
              margin: 3px 0 0 3px;
            }

            .tag {
              margin: 3px 0 0 3px;
            }
          }

          .sub-item-customer-icon {
            margin-right: 8px;
          }

          .drag-handle {
            font-size: 14px;
            padding: 6px;
          }
        }
      }
    }

    .subs-checkbox {
      justify-content: space-between;
      // margin-left: 16px;
      padding: 16px 0 0 0;

      &:not(:last-child) {
        padding: 16px 0 16px 0;
        border-bottom: 1px solid;
        border-color: var(--divider-color);
      }

      .sub-img-wrapper {
        max-width: 100%;
        display: flex;
        align-items: center;
        font-size: 14px;
        color: var(--second-text-color);
        position: relative;
        .icon {
          margin-right: 8px;
        }
        span {
          max-width: 56vw;
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 1;
          word-wrap: break-word;
          word-break: break-all;
          overflow: hidden;
        }

        .sub-item {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          margin: -4px 0 0 -4px;
          .name {
            margin: 4px 0 0 4px;
          }
          .tag {
            margin: 4px 0 0 4px;
            // white-space: nowrap;
          }
        }

        .sub-item-customer-icon {
          margin-right: 12px;

          :deep(img) {
            object-fit: contain;

            &:not(.nut-icon__img) {
              filter: brightness(var(--img-brightness));
            }
          }
        }
        .drag-handle {
          position: absolute;
          right: 0;
          top: 50%;
          transform: translateY(-50%);
          color: var(--second-text-color);
          font-size: 16px;
          padding: 10px;
        }
      }
    }
  }
}
</style>
