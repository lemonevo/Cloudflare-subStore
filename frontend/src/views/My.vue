<template>
  <div class="my-page-wrapper">
    <!-- 顶部应用概览与快捷操作横幅 -->
    <section class="profile-banner">
      <div class="profile-main">
        <div class="profile-avatar">
          <img :src="icon" alt="Sub-Store" />
        </div>
        <div class="profile-info">
          <div class="profile-title-row">
            <h2>{{ appName }}</h2>
            <span class="meta-pill meta-pill--primary">{{ env.runtime || env.backend || "Cloudflare" }}</span>
            <span class="meta-pill">{{ env.storage || "D1" }}</span>
            <span class="meta-pill">v{{ env.version || "-" }}</span>
          </div>
          <p class="profile-desc">{{ t("myPage.profile.desc") }}</p>
        </div>
      </div>

      <div class="profile-actions">
        <input ref="fileInput" type="file" accept="application/json,.json" style="display: none" @change="restoreFromFile" />
        <button
          type="button"
          class="set-btn set-btn--danger"
          @click="confirmLogout"
        >
          <font-awesome-icon icon="fa-solid fa-right-from-bracket" />
          <span>{{ t("myPage.session.logout") }}</span>
        </button>
      </div>
    </section>

    <!-- 主设置区：桌面端左右双栏 -->
    <div class="settings-grid">
      <!-- 左栏：规则模板 -->
      <section class="settings-card">
        <header class="card-header">
          <div class="card-title-group">
            <div class="card-icon card-icon--blue">
              <font-awesome-icon icon="fa-solid fa-file-code" />
            </div>
            <div>
              <div class="title-with-count">
                <h1>{{ t("myPage.templates.title") }}</h1>
                <span class="count-pill">{{ templates.length }}</span>
              </div>
            </div>
          </div>

          <div class="header-actions">
            <input ref="templateFileInput" type="file" accept="application/json,.json,.yaml,.yml,text/yaml" style="display: none" @change="importTemplateFromFile" />
            <button
              type="button"
              class="set-btn set-btn--secondary set-btn--sm"
              :disabled="templateImporting"
              @click="selectTemplateFile"
            >
              <font-awesome-icon icon="fa-solid fa-file-import" />
              <span>{{ t("myPage.templates.importFile") }}</span>
            </button>
            <button
              type="button"
              class="set-btn set-btn--primary set-btn--sm"
              :disabled="templateImporting"
              @click="openTemplateImport"
            >
              <font-awesome-icon icon="fa-solid fa-plus" />
              <span>{{ t("myPage.templates.create") }}</span>
            </button>
          </div>
        </header>

        <div class="template-list">
          <div v-for="template in templates" :key="template.name" class="template-item">
            <div class="template-text">
              <span class="template-title">{{ template.displayName || template.name }}</span>
              <div class="template-badges">
                <span class="mini-badge" :class="{ 'mini-badge--custom': !template.readonly }">
                  {{ template.readonly ? t("myPage.templates.builtIn") : t("myPage.templates.custom") }}
                </span>
                <span class="mini-badge">{{ getTargetLabel(template.target || "mihomo") }}</span>
              </div>
            </div>
            <div v-if="!template.readonly" class="template-actions">
              <button type="button" class="mini-btn" @click="openTemplateEdit(template)">
                {{ t("myPage.btn.edit") }}
              </button>
              <button type="button" class="mini-btn mini-btn--danger" @click="deleteCustomTemplate(template.name)">
                {{ t("myPage.btn.delete") }}
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- 右栏：管理员账号密码 + 请求设置 + 备份/会话说明 -->
      <div class="settings-side-stack">
        <section class="settings-card">
          <header class="card-header">
            <div class="card-title-group">
              <div class="card-icon card-icon--blue">
                <font-awesome-icon icon="fa-solid fa-right-from-bracket" />
              </div>
              <div>
                <div class="title-with-count">
                  <h1>{{ t('myPage.account.title') }}</h1>
                  <span class="mini-badge" :class="{ 'mini-badge--custom': authProfile.passwordConfigured }">
                    {{ authProfile.passwordConfigured ? t('myPage.account.configured') : t('myPage.account.notConfigured') }}
                  </span>
                </div>
                <p class="card-subtitle">{{ t('myPage.account.currentUser', { username: authProfile.username || 'admin' }) }}</p>
              </div>
            </div>

            <div class="header-actions">
              <template v-if="accountEditing">
                <button
                  type="button"
                  class="set-btn set-btn--secondary set-btn--sm"
                  :disabled="accountSaving"
                  @click="cancelAccountEdit"
                >
                  <font-awesome-icon icon="fa-solid fa-ban" />
                  <span>{{ t('myPage.btn.cancel') }}</span>
                </button>
                <button
                  type="button"
                  class="set-btn set-btn--primary set-btn--sm"
                  :disabled="accountSaving"
                  @click="saveAccountCredentials"
                >
                  <font-awesome-icon icon="fa-solid fa-floppy-disk" />
                  <span>{{ t('myPage.btn.save') }}</span>
                </button>
              </template>
              <button
                v-else
                type="button"
                class="set-btn set-btn--secondary set-btn--sm"
                @click="startAccountEdit"
              >
                <font-awesome-icon icon="fa-solid fa-pen-to-square" />
                <span>{{ t('myPage.btn.edit') }}</span>
              </button>
            </div>
          </header>

          <form v-if="accountEditing" class="request-form-grid" @submit.prevent="saveAccountCredentials">
            <div v-if="authProfile.passwordConfigured" class="field-group field-group--full">
              <label class="field-label">{{ t('myPage.account.currentPassword') }}</label>
              <input
                v-model="accountForm.currentPassword"
                class="modern-input"
                type="password"
                autocomplete="current-password"
                :placeholder="t('myPage.account.currentPasswordPlaceholder')"
              />
            </div>

            <div class="field-group field-group--full">
              <label class="field-label">{{ t('myPage.account.newUsername') }}</label>
              <input
                v-model.trim="accountForm.newUsername"
                class="modern-input"
                type="text"
                autocomplete="username"
                :placeholder="t('myPage.account.newUsernamePlaceholder')"
              />
            </div>

            <div class="field-group">
              <label class="field-label">{{ t('myPage.account.newPassword') }}</label>
              <input
                v-model="accountForm.newPassword"
                class="modern-input"
                type="password"
                autocomplete="new-password"
                :placeholder="t('myPage.account.newPasswordPlaceholder')"
              />
            </div>

            <div class="field-group">
              <label class="field-label">{{ t('myPage.account.confirmPassword') }}</label>
              <input
                v-model="accountForm.confirmPassword"
                class="modern-input"
                type="password"
                autocomplete="new-password"
                :placeholder="t('myPage.account.confirmPasswordPlaceholder')"
              />
            </div>
          </form>

          <p v-else class="account-desc-box">{{ t('myPage.account.desc') }}</p>
        </section>

        <section class="settings-card">
          <header class="card-header">
            <div class="card-title-group">
              <div class="card-icon card-icon--amber">
                <font-awesome-icon icon="fa-solid fa-gear" />
              </div>
              <div>
                <h1>{{ t("myPage.request.title") }}</h1>
                <p class="card-subtitle">{{ requestSummary }}</p>
              </div>
            </div>

            <div class="header-actions">
              <template v-if="requestEditing">
                <button
                  type="button"
                  class="set-btn set-btn--secondary set-btn--sm"
                  :disabled="requestSaving"
                  @click="cancelRequestEdit"
                >
                  <font-awesome-icon icon="fa-solid fa-ban" />
                  <span>{{ t("myPage.btn.cancel") }}</span>
                </button>
                <button
                  type="button"
                  class="set-btn set-btn--primary set-btn--sm"
                  :disabled="requestSaving"
                  @click="saveRequestSettings"
                >
                  <font-awesome-icon icon="fa-solid fa-floppy-disk" />
                  <span>{{ t("myPage.btn.save") }}</span>
                </button>
              </template>
              <button
                v-else
                type="button"
                class="set-btn set-btn--secondary set-btn--sm"
                @click="startRequestEdit"
              >
                <font-awesome-icon icon="fa-solid fa-pen-to-square" />
                <span>{{ t("myPage.btn.edit") }}</span>
              </button>
            </div>
          </header>

          <div v-if="requestEditing" class="request-form-grid">
            <div class="field-group field-group--full">
              <label class="field-label">{{ t('myPage.request.defaultUserAgent') }}</label>
              <input v-model="requestForm.defaultUserAgent" class="modern-input" type="text" />
            </div>

            <div class="field-group field-group--full">
              <label class="field-label">{{ t('myPage.request.defaultFlowUserAgent') }}</label>
              <input v-model="requestForm.defaultFlowUserAgent" class="modern-input" type="text" />
            </div>

            <div class="field-group">
              <label class="field-label">{{ t('myPage.request.defaultTimeout') }}</label>
              <input v-model="requestForm.defaultTimeout" class="modern-input" type="number" />
            </div>

            <div class="field-group">
              <label class="field-label">{{ t('myPage.request.backendRequestConcurrency') }}</label>
              <input v-model="requestForm.backendRequestConcurrency" class="modern-input" type="number" />
            </div>

            <div class="field-group">
              <label class="field-label">{{ t('myPage.request.backendRequestConcurrencyWaitTime') }}</label>
              <input v-model="requestForm.backendRequestConcurrencyWaitTime" class="modern-input" type="number" />
            </div>

            <div class="field-group">
              <label class="field-label">{{ t('myPage.request.remoteCacheTtl') }}</label>
              <input v-model="requestForm.remoteCacheTtl" class="modern-input" type="number" />
            </div>

            <div class="field-group field-group--full">
              <label class="field-label">{{ t('myPage.request.nodeInfoApiUrl') }}</label>
              <input v-model="requestForm.nodeInfoApiUrl" class="modern-input" type="text" />
            </div>

            <label class="boolean-setting field-group--full">
              <input v-model="requestForm.remoteCacheStaleOnError" type="checkbox" />
              <span>{{ t('myPage.request.remoteCacheStaleOnError') }}</span>
            </label>
          </div>

          <div v-else class="request-summary-grid">
            <div class="kv-item">
              <span class="kv-label">{{ t('myPage.request.defaultUserAgent') }}</span>
              <span class="kv-value">{{ settingsStore.defaultUserAgent || '-' }}</span>
            </div>
            <div class="kv-item">
              <span class="kv-label">{{ t('myPage.request.remoteCacheTtl') }}</span>
              <span class="kv-value">{{ settingsStore.remoteCacheTtl || '300' }}s</span>
            </div>
            <div class="kv-item">
              <span class="kv-label">{{ t('myPage.request.defaultTimeout') }}</span>
              <span class="kv-value">{{ settingsStore.defaultTimeout || '30000' }}ms</span>
            </div>
            <div class="kv-item">
              <span class="kv-label">{{ t('myPage.request.backendRequestConcurrency') }}</span>
              <span class="kv-value">{{ settingsStore.backendRequestConcurrency || '3' }}</span>
            </div>
          </div>
        </section>

        <section class="settings-card">
          <header class="card-header">
            <div class="card-title-group">
              <div class="card-icon card-icon--blue">
                <font-awesome-icon icon="fa-solid fa-cloud-arrow-down" />
              </div>
              <div>
                <h1>{{ t("myPage.backup.title") }}</h1>
                <p class="card-subtitle">{{ t("myPage.backup.desc") }}</p>
              </div>
            </div>

            <div class="header-actions">
              <button
                type="button"
                class="set-btn set-btn--secondary set-btn--sm"
                :disabled="restoreIsLoading"
                @click="selectBackupFile"
              >
                <font-awesome-icon icon="fa-solid fa-cloud-arrow-up" />
                <span>{{ t("myPage.backup.restore") }}</span>
              </button>
              <button
                type="button"
                class="set-btn set-btn--primary set-btn--sm"
                :disabled="exportIsLoading"
                @click="exportBackup"
              >
                <font-awesome-icon icon="fa-solid fa-cloud-arrow-down" />
                <span>{{ t("myPage.backup.export") }}</span>
              </button>
            </div>
          </header>
        </section>
      </div>
    </div>

    <!-- 规则模板居中弹窗 -->
    <nut-popup
      v-model:visible="templateImportVisible"
      position="center"
      round
      closeable
      :style="{
        width: 'min(92vw, 760px)',
        height: 'min(86vh, 680px)',
        borderRadius: '16px',
      }"
    >
      <div class="template-import-panel">
        <h2>{{ templateEditingId ? t("myPage.templates.editTitle") : t("myPage.templates.importTitle") }}</h2>

        <div class="template-modal-fields">
          <div class="field-group">
            <label class="field-label">ID</label>
            <input
              v-model.trim="templateForm.id"
              class="modern-input"
              :placeholder="t('myPage.templates.idPlaceholder')"
              :disabled="Boolean(templateEditingId)"
            />
          </div>

          <div class="field-group">
            <label class="field-label">{{ t("editorPage.subConfig.basic.displayName.label") }}</label>
            <input
              v-model.trim="templateForm.name"
              class="modern-input"
              :placeholder="t('myPage.templates.namePlaceholder')"
            />
          </div>

          <div class="field-group">
            <label class="field-label">{{ t("myPage.templates.target") }}</label>
            <button type="button" class="picker-select-btn" @click="openTemplateTargetPicker">
              <span>{{ templateTargetLabel }}</span>
              <font-awesome-icon icon="fa-solid fa-chevron-down" />
            </button>
          </div>
        </div>

        <div class="template-content-editor">
          <CmView v-if="templateImportVisible" :is-read-only="false" id="TemplateEditor" />
        </div>

        <div class="template-modal-footer">
          <button
            type="button"
            class="set-btn set-btn--primary"
            :disabled="templateImporting"
            @click="saveTemplate"
          >
            <font-awesome-icon icon="fa-solid fa-floppy-disk" />
            <span>{{ t("myPage.templates.save") }}</span>
          </button>
        </div>
      </div>
    </nut-popup>

    <DesktopPicker
      v-model="selectedTemplateTargetValue"
      v-model:visible="templateTargetPickerVisible"
      :columns="templateTargetColumns"
      :title="t('myPage.templates.targetPickerTitle')"
      :cancel-text="t('myPage.btn.cancel')"
      :ok-text="t('specificWord.confirm')"
      @confirm="handleTemplateTargetConfirm"
    />
  </div>
</template>

<script lang="ts" setup>
import { computed, defineAsyncComponent, onMounted, reactive, ref } from "vue";
import { Dialog } from "@nutui/nutui";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";

import { useCloudflareApi } from "@/api/app";
import DesktopPicker from "@/components/DesktopPicker.vue";
import { useSettingsApi } from "@/api/settings";
import { useBackend } from "@/hooks/useBackend";
import { useAppNotifyStore } from "@/store/appNotify";
import { useCodeStore } from "@/store/codeStore";
import { useSettingsStore } from "@/store/settings";
import { useSubsStore } from "@/store/subs";
import { setStoredAdminToken } from "@/utils/adminToken";
import { resetToTokenEntry } from "@/utils/session";
import { TEMPLATE_TARGET_OPTIONS, getTargetLabel } from "@/constants/subscriptionTargets";

const CmView = defineAsyncComponent(() => import("@/views/editCode/cmView.vue"));

const settingsStore = useSettingsStore();
const subsStore = useSubsStore();
const settingsApi = useSettingsApi();
const cloudflareApi = useCloudflareApi();
const cmStore = useCodeStore();
const { showNotify } = useAppNotifyStore();
const { t } = useI18n();
const router = useRouter();
const { icon, env } = useBackend();
const TEMPLATE_EDITOR_ID = "TemplateEditor";

const fileInput = ref<HTMLInputElement | null>(null);
const templateFileInput = ref<HTMLInputElement | null>(null);
const restoreIsLoading = ref(false);
const exportIsLoading = ref(false);
const requestEditing = ref(false);
const requestSaving = ref(false);
const accountEditing = ref(false);
const accountSaving = ref(false);
const authProfile = reactive({
  username: "admin",
  passwordConfigured: false,
  source: "none",
});
const accountForm = reactive({
  currentPassword: "",
  newUsername: "admin",
  newPassword: "",
  confirmPassword: "",
});
const templateImporting = ref(false);
const templateImportVisible = ref(false);
const templateEditingId = ref("");
const templateTargetPickerVisible = ref(false);
const templates = ref<any[]>([]);

const requestForm = reactive({
  defaultUserAgent: "",
  defaultFlowUserAgent: "",
  defaultTimeout: "",
  backendRequestConcurrency: "",
  backendRequestConcurrencyWaitTime: "",
  remoteCacheTtl: "",
  remoteCacheStaleOnError: true,
  nodeInfoApiUrl: "",
});
const templateForm = reactive({
  id: "",
  name: "",
  target: "mihomo",
});
const selectedTemplateTargetValue = ref<string[]>([]);
const templateTargetColumns = computed(() => {
  return TEMPLATE_TARGET_OPTIONS.map((option) => ({
    text: option.label,
    value: option.value,
  }));
});
const templateTargetLabel = computed(() => {
  return getTargetLabel(templateForm.target);
});
const appName = computed(() => {
  return env.value?.app
    || env.value?.meta?.cloudflare?.env?.SUB_STORE_BACKEND_CUSTOM_NAME
    || "Sub-Store Cloudflare";
});
const requestSummary = computed(() => {
  return t("myPage.request.summary", {
    concurrency: settingsStore.backendRequestConcurrency || "3",
    timeout: settingsStore.defaultTimeout || "30000",
  });
});

const syncRequestForm = () => {
  requestForm.defaultUserAgent = settingsStore.defaultUserAgent || "";
  requestForm.defaultFlowUserAgent = settingsStore.defaultFlowUserAgent || "";
  requestForm.defaultTimeout = settingsStore.defaultTimeout || "";
  requestForm.backendRequestConcurrency = settingsStore.backendRequestConcurrency || "";
  requestForm.backendRequestConcurrencyWaitTime = settingsStore.backendRequestConcurrencyWaitTime || "";
  requestForm.remoteCacheTtl = settingsStore.remoteCacheTtl || "300";
  requestForm.remoteCacheStaleOnError = settingsStore.remoteCacheStaleOnError !== false;
  requestForm.nodeInfoApiUrl = settingsStore.nodeInfoApiUrl || "https://ipwho.is/{ip}";
};

const startRequestEdit = () => {
  syncRequestForm();
  requestEditing.value = true;
};

const cancelRequestEdit = () => {
  syncRequestForm();
  requestEditing.value = false;
};

const saveRequestSettings = async () => {
  requestSaving.value = true;
  try {
    const saved = await settingsStore.changeSettings({ ...requestForm });
    requestEditing.value = !saved;
  } finally {
    requestSaving.value = false;
  }
};

const confirmLogout = () => {
  Dialog({
    title: t("myPage.session.confirmTitle"),
    content: t("myPage.session.confirmContent"),
    popClass: "auto-dialog",
    okText: t("myPage.session.logout"),
    cancelText: t("myPage.btn.cancel"),
    closeOnClickOverlay: true,
    onOk: async () => {
      await resetToTokenEntry(router);
    },
  });
};

const selectBackupFile = () => {
  fileInput.value?.click();
};

const exportBackup = async () => {
  exportIsLoading.value = true;
  try {
    const response = await settingsApi.downloadBackup();
    const blob = response.data instanceof Blob
      ? response.data
      : new Blob([JSON.stringify(response.data, null, 2)], { type: "application/json" });
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = `sub-store-cloudflare-backup-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  } catch (error) {
    showNotify({ type: "danger", title: t("myPage.notify.backup.failedWithError", { e: errorMessage(error) }) });
  } finally {
    exportIsLoading.value = false;
  }
};

const fetchTemplates = async () => {
  const res = await cloudflareApi.getTemplates();
  if (res?.data?.status === "success" && Array.isArray(res.data.data)) {
    templates.value = res.data.data;
  }
};

const selectTemplateFile = () => {
  templateFileInput.value?.click();
};

const openTemplateImport = () => {
  templateEditingId.value = "";
  templateForm.id = "";
  templateForm.name = "";
  templateForm.target = "mihomo";
  cmStore.setEditCode(TEMPLATE_EDITOR_ID, "");
  templateImportVisible.value = true;
};

const openTemplateEdit = (template: any) => {
  templateEditingId.value = template.name;
  templateForm.id = template.name;
  templateForm.name = template.displayName || template.name;
  templateForm.target = template.target || "mihomo";
  cmStore.setEditCode(TEMPLATE_EDITOR_ID, JSON.stringify(template.config || {}, null, 2));
  templateImportVisible.value = true;
};

const importTemplateFromFile = async (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  target.value = "";
  if (!file) return;

  templateEditingId.value = "";
  templateForm.id = file.name.replace(/\.(json|ya?ml)$/i, "").toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "");
  templateForm.name = file.name.replace(/\.(json|ya?ml)$/i, "");
  templateForm.target = "mihomo";
  cmStore.setEditCode(TEMPLATE_EDITOR_ID, await file.text());
  templateImportVisible.value = true;
};

const openTemplateTargetPicker = () => {
  selectedTemplateTargetValue.value = [templateForm.target || "mihomo"];
  templateTargetPickerVisible.value = true;
};

const handleTemplateTargetConfirm = ({ selectedValue }) => {
  templateForm.target = selectedValue?.[0] || "mihomo";
  selectedTemplateTargetValue.value = [templateForm.target];
  templateTargetPickerVisible.value = false;
};

const saveTemplate = async () => {
  const content = String(cmStore.EditCode[TEMPLATE_EDITOR_ID] || "");
  if (!templateForm.id || !content.trim()) {
    showNotify({ type: "danger", title: t("myPage.templates.validationRequired") });
    return;
  }

  templateImporting.value = true;
  try {
    const payload = {
      id: templateForm.id,
      name: templateForm.name || templateForm.id,
      target: templateForm.target,
      content,
    };
    const res = templateEditingId.value
      ? await cloudflareApi.updateTemplate(templateEditingId.value, payload)
      : await cloudflareApi.createTemplate(payload);
    if (res?.data?.status !== "success") throw new Error("import failed");
    await fetchTemplates();
    templateImportVisible.value = false;
    templateEditingId.value = "";
    showNotify({ type: "success", title: t("myPage.templates.saveSucceed") });
  } catch (error) {
    showNotify({ type: "danger", title: t("myPage.templates.saveFailed", { e: errorMessage(error) }) });
  } finally {
    templateImporting.value = false;
  }
};

const deleteCustomTemplate = (name: string) => {
  Dialog({
    title: t("myPage.templates.deleteTitle"),
    content: t("myPage.templates.deleteContent", { name }),
    popClass: "auto-dialog",
    okText: t("myPage.btn.delete"),
    cancelText: t("myPage.btn.cancel"),
    closeOnClickOverlay: true,
    onOk: async () => {
      const res = await cloudflareApi.deleteTemplate(name);
      if (res?.data?.status === "success") {
        await fetchTemplates();
        showNotify({ type: "success", title: t("myPage.templates.deleteSucceed") });
      }
    },
  });
};

const restoreFromFile = async (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  target.value = "";
  if (!file) return;

  Dialog({
    title: t("myPage.backup.restoreTitle"),
    content: t("myPage.backup.restoreContent"),
    popClass: "auto-dialog",
    okText: t("myPage.backup.restore"),
    cancelText: t("myPage.btn.cancel"),
    closeOnClickOverlay: true,
    onOk: async () => {
      restoreIsLoading.value = true;
      try {
        const content = await file.text();
        const res = await settingsApi.restoreSettings({ content });
        if (res?.data?.status !== "success") throw new Error("restore failed");
        await Promise.all([
          settingsStore.fetchSettings(),
          subsStore.fetchSubsData(),
          fetchTemplates(),
        ]);
        showNotify({ type: "success", title: t("myPage.notify.restore.succeed") });
      } catch (error) {
        showNotify({ type: "danger", title: t("myPage.notify.restore.failedWithError", { e: errorMessage(error) }) });
      } finally {
        restoreIsLoading.value = false;
      }
    },
  });
};

const fetchAuthProfile = async () => {
  try {
    const res = await cloudflareApi.getAuthProfile();
    const data = (res?.data as any)?.data;
    if (res?.data?.status === "success" && data) {
      authProfile.username = data.username || "admin";
      authProfile.passwordConfigured = Boolean(data.passwordConfigured);
      authProfile.source = data.source || "none";
      accountForm.newUsername = authProfile.username;
    }
  } catch {}
};

const startAccountEdit = () => {
  accountForm.currentPassword = "";
  accountForm.newUsername = authProfile.username || "admin";
  accountForm.newPassword = "";
  accountForm.confirmPassword = "";
  accountEditing.value = true;
};

const cancelAccountEdit = () => {
  accountEditing.value = false;
  accountForm.currentPassword = "";
  accountForm.newPassword = "";
  accountForm.confirmPassword = "";
};

const saveAccountCredentials = async () => {
  if (!accountForm.newUsername.trim()) {
    showNotify({ type: "danger", title: t("myPage.account.usernameRequired") });
    return;
  }
  if (authProfile.passwordConfigured && !accountForm.currentPassword) {
    showNotify({ type: "danger", title: t("myPage.account.currentRequired") });
    return;
  }
  if (!accountForm.newPassword) {
    showNotify({ type: "danger", title: t("myPage.account.tooShort") });
    return;
  }
  if (accountForm.newPassword !== accountForm.confirmPassword) {
    showNotify({ type: "danger", title: t("myPage.account.mismatch") });
    return;
  }

  accountSaving.value = true;
  try {
    const res = await cloudflareApi.updateAdminCredentials({
      currentPassword: accountForm.currentPassword || undefined,
      newUsername: accountForm.newUsername.trim(),
      newPassword: accountForm.newPassword,
    });
    const payload = res?.data as any;
    if (payload?.status === "success" && payload?.data?.token) {
      setStoredAdminToken(payload.data.token);
      authProfile.username = payload.data.username || accountForm.newUsername.trim();
      authProfile.passwordConfigured = true;
      authProfile.source = "database";
      cancelAccountEdit();
      showNotify({ type: "success", title: t("myPage.account.saveSucceed") });
    } else {
      throw new Error(payload?.error?.message || "update failed");
    }
  } catch (error: any) {
    const msg = error?.response?.data?.error?.message || errorMessage(error);
    showNotify({ type: "danger", title: t("myPage.account.saveFailed", { e: msg }) });
  } finally {
    accountSaving.value = false;
  }
};

const errorMessage = (error: unknown) => error instanceof Error ? error.message : String(error);

onMounted(() => {
  fetchTemplates();
  fetchAuthProfile();
});
</script>

<style lang="scss" scoped>
.my-page-wrapper {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.profile-banner {
  padding: 20px 22px;
  border-radius: 14px;
  border: 1px solid var(--divider-color);
  background: var(--card-color);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
}

.profile-main {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.profile-avatar {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  border: 1px solid var(--divider-color);
  background: var(--background-color);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  img {
    width: 34px;
    height: 34px;
    object-fit: contain;
  }
}

.profile-info {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.profile-title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;

  h2 {
    margin: 0;
    font-size: 17px;
    font-weight: 700;
    color: var(--primary-text-color);
  }
}

.meta-pill {
  padding: 2px 8px;
  border-radius: 999px;
  border: 1px solid var(--divider-color);
  background: var(--background-color);
  color: var(--second-text-color);
  font-size: 11px;
  font-weight: 600;

  &--primary {
    border-color: color-mix(in srgb, var(--primary-color) 30%, transparent);
    background: color-mix(in srgb, var(--primary-color) 12%, transparent);
    color: var(--primary-color);
  }
}

.profile-desc {
  margin: 0;
  font-size: 13px;
  color: var(--comment-text-color);
}

.profile-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.settings-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
  align-items: start;

  @media screen and (min-width: 1024px) {
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
  }
}

.settings-side-stack {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

.settings-card {
  border-radius: 14px;
  border: 1px solid var(--divider-color);
  background: var(--card-color);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  overflow: hidden;
}

.card-header {
  padding: 16px 20px;
  border-bottom: 1px solid var(--divider-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;

  &:last-child {
    border-bottom: 0;
  }
}

.card-title-group {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;

  h1 {
    margin: 0;
    font-size: 15px;
    font-weight: 700;
    color: var(--primary-text-color);
  }
}

.card-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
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

.title-with-count {
  display: flex;
  align-items: center;
  gap: 8px;
}

.count-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 19px;
  padding: 0 6px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
  color: var(--second-text-color);
  font-size: 11px;
  font-weight: 600;
}

.card-subtitle {
  margin: 3px 0 0;
  font-size: 12px;
  color: var(--comment-text-color);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.set-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 36px;
  padding: 0 14px;
  border-radius: 9px;
  border: 1px solid transparent;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.15s ease;

  svg {
    width: 12px;
    height: 12px;
  }

  &--sm {
    height: 32px;
    padding: 0 12px;
    font-size: 12px;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  &--primary {
    background: linear-gradient(135deg, var(--primary-color), var(--primary-color-end));
    color: #ffffff;

    &:hover:not(:disabled) {
      filter: brightness(1.08);
    }
  }

  &--secondary {
    background: var(--background-color);
    border-color: var(--divider-color);
    color: var(--second-text-color);

    &:hover:not(:disabled) {
      border-color: var(--primary-color);
      color: var(--primary-color);
    }
  }

  &--danger {
    background: color-mix(in srgb, var(--danger-color) 10%, transparent);
    border-color: color-mix(in srgb, var(--danger-color) 32%, transparent);
    color: var(--danger-color);

    &:hover:not(:disabled) {
      background: var(--danger-color);
      color: #ffffff;
    }
  }
}

.template-list {
  display: flex;
  flex-direction: column;
}

.template-item {
  padding: 13px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border-bottom: 1px solid var(--divider-color);

  &:last-child {
    border-bottom: 0;
  }
}

.template-text {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.template-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--primary-text-color);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.template-badges {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.mini-badge {
  padding: 1px 7px;
  border-radius: 6px;
  border: 1px solid var(--divider-color);
  background: var(--background-color);
  color: var(--comment-text-color);
  font-size: 11px;
  font-weight: 600;

  &--custom {
    border-color: color-mix(in srgb, var(--primary-color) 30%, transparent);
    background: color-mix(in srgb, var(--primary-color) 10%, transparent);
    color: var(--primary-color);
  }
}

.template-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.mini-btn {
  height: 28px;
  padding: 0 10px;
  border-radius: 7px;
  border: 1px solid var(--divider-color);
  background: var(--background-color);
  color: var(--second-text-color);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;

  &:hover {
    border-color: var(--primary-color);
    color: var(--primary-color);
  }

  &--danger {
    border-color: color-mix(in srgb, var(--danger-color) 35%, transparent);
    color: var(--danger-color);

    &:hover {
      background: var(--danger-color);
      color: #ffffff;
    }
  }
}

.request-summary-grid {
  padding: 16px 20px 18px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;

  @media screen and (max-width: 520px) {
    grid-template-columns: 1fr;
  }
}

.kv-item {
  padding: 11px 13px;
  border-radius: 10px;
  border: 1px solid var(--divider-color);
  background: var(--background-color);
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.kv-label {
  font-size: 11px;
  color: var(--comment-text-color);
}

.kv-value {
  font-size: 13px;
  font-weight: 600;
  color: var(--primary-text-color);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.request-form-grid {
  padding: 18px 20px 20px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;

  @media screen and (max-width: 560px) {
    grid-template-columns: 1fr;
  }
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;

  &--full {
    grid-column: 1 / -1;
  }
}

.field-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--second-text-color);
}

.modern-input {
  width: 100%;
  height: 36px;
  padding: 0 11px;
  box-sizing: border-box;
  border: 1px solid var(--divider-color);
  border-radius: 9px;
  background: var(--background-color);
  color: var(--primary-text-color);
  font-size: 13px;
  outline: none;

  &:focus {
    border-color: var(--primary-color);
    background: var(--card-color);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}

.boolean-setting {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--second-text-color);
  font-size: 13px;
  cursor: pointer;
}

.account-desc-box {
  margin: 0;
  padding: 14px 20px 18px;
  font-size: 12px;
  color: var(--comment-text-color);
  line-height: 1.6;
}

.info-note-card {
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.info-note-item {
  h3 {
    margin: 0 0 4px;
    font-size: 13px;
    font-weight: 700;
    color: var(--primary-text-color);
  }

  p {
    margin: 0;
    font-size: 12px;
    color: var(--comment-text-color);
    line-height: 1.6;
  }
}

.info-note-divider {
  height: 1px;
  background: var(--divider-color);
}

/* 模板编辑居中弹窗 */
.template-import-panel {
  height: 100%;
  padding: 20px 22px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 14px;
  background: var(--popup-color);
  color: var(--second-text-color);

  h2 {
    margin: 0;
    font-size: 17px;
    font-weight: 700;
    color: var(--primary-text-color);
  }
}

.template-modal-fields {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;

  @media screen and (max-width: 640px) {
    grid-template-columns: 1fr;
  }
}

.picker-select-btn {
  width: 100%;
  height: 36px;
  padding: 0 11px;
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

  svg {
    width: 11px;
    height: 11px;
    color: var(--comment-text-color);
  }

  &:hover {
    border-color: var(--primary-color);
  }
}

.template-content-editor {
  flex: 1;
  min-height: 240px;
  border: 1px solid var(--divider-color);
  border-radius: 10px;
  background: var(--background-color);
  overflow: auto;

  :deep(.cmviewRef),
  :deep(.cm-editor) {
    min-height: 240px;
  }
}

.template-modal-footer {
  display: flex;
  justify-content: flex-end;
}
</style>
