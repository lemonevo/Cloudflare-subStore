<template>
  <div class="tools-page">
    <!-- 顶部通栏：一次性转换（桌面端左右分栏输入/输出） -->
    <section class="tool-card tool-card--converter">
      <header class="card-header">
        <div class="card-title-group">
          <div class="card-icon card-icon--blue">
            <font-awesome-icon icon="fa-solid fa-code" />
          </div>
          <div>
            <h2>{{ t('toolsPage.converter.title') }}</h2>
            <p class="card-subtitle">{{ t('toolsPage.converter.desc') }}</p>
          </div>
        </div>

        <div class="converter-controls">
          <div class="segmented-switch" role="tablist">
            <button
              type="button"
              class="seg-btn"
              :class="{ active: conversionKind === 'proxy' }"
              @click="conversionKind = 'proxy'"
            >
              {{ t('toolsPage.converter.proxy') }}
            </button>
            <button
              type="button"
              class="seg-btn"
              :class="{ active: conversionKind === 'rule' }"
              @click="conversionKind = 'rule'"
            >
              {{ t('toolsPage.converter.rule') }}
            </button>
          </div>

          <select v-model="conversionTarget" class="modern-select">
            <option v-for="target in conversionTargets" :key="target" :value="target">{{ target }}</option>
          </select>

          <button
            type="button"
            class="tool-btn tool-btn--primary"
            :disabled="converting || !conversionInput.trim()"
            @click="runConversion"
          >
            <font-awesome-icon icon="fa-solid fa-arrows-rotate" />
            <span>{{ t('toolsPage.converter.run') }}</span>
          </button>

          <button
            type="button"
            class="tool-btn tool-btn--secondary"
            :disabled="!conversionOutput"
            @click="copyText(conversionOutput)"
          >
            <font-awesome-icon icon="fa-solid fa-clone" />
            <span>{{ t('toolsPage.converter.copy') }}</span>
          </button>
        </div>
      </header>

      <div class="converter-panes">
        <div class="pane">
          <label class="pane-label">{{ t('toolsPage.converter.input') }}</label>
          <textarea
            v-model="conversionInput"
            class="modern-textarea"
            :placeholder="t('toolsPage.converter.input')"
            spellcheck="false"
          />
        </div>

        <div class="pane">
          <div class="pane-label-row">
            <label class="pane-label">{{ t('toolsPage.converter.output') }}</label>
            <span v-if="conversionStats" class="stats-pill">{{ conversionStats }}</span>
          </div>
          <textarea
            v-model="conversionOutput"
            class="modern-textarea modern-textarea--readonly"
            readonly
            :placeholder="t('toolsPage.converter.output')"
            spellcheck="false"
          />
        </div>
      </div>
    </section>

    <!-- 底部双栏：独立分享链接 + 回收站 -->
    <div class="tools-bottom-grid">
      <!-- 独立分享链接 -->
      <section class="tool-card">
        <header class="card-header">
          <div class="card-title-group">
            <div class="card-icon card-icon--amber">
              <font-awesome-icon icon="fa-solid fa-link" />
            </div>
            <div>
              <div class="title-with-count">
                <h2>{{ t('toolsPage.shares.title') }}</h2>
                <span class="count-pill">{{ shares.length }}</span>
              </div>
              <p class="card-subtitle">{{ t('toolsPage.shares.desc') }}</p>
            </div>
          </div>
        </header>

        <div class="card-body">
          <div class="share-form-grid">
            <div class="field-group">
              <label class="field-label">{{ t('toolsPage.shares.resourceType') }}</label>
              <select v-model="shareForm.resourceType" class="modern-select">
                <option value="source">source</option>
                <option value="collection">collection</option>
              </select>
            </div>

            <div class="field-group">
              <label class="field-label">{{ t('toolsPage.shares.resourceId') }}</label>
              <input
                v-model.trim="shareForm.resourceId"
                class="modern-input"
                :placeholder="t('toolsPage.shares.resourceId')"
              />
            </div>

            <div class="field-group">
              <label class="field-label">{{ t('toolsPage.shares.target') }}</label>
              <select v-model="shareForm.target" class="modern-select">
                <option value="">auto</option>
                <option v-for="target in proxyTargets" :key="target" :value="target">{{ target }}</option>
              </select>
            </div>

            <div class="field-group">
              <label class="field-label">{{ t('toolsPage.shares.expires') }}</label>
              <input
                v-model="shareForm.expiresHours"
                class="modern-input"
                type="number"
                min="0"
                max="8760"
                :placeholder="t('toolsPage.shares.expires')"
              />
            </div>
          </div>

          <div class="form-action-row">
            <button
              type="button"
              class="tool-btn tool-btn--primary"
              :disabled="shareCreating || !shareForm.resourceId"
              @click="createShare"
            >
              <font-awesome-icon icon="fa-solid fa-plus" />
              <span>{{ t('toolsPage.shares.create') }}</span>
            </button>
          </div>

          <div v-if="createdShareUrl" class="created-link-box" @click="copyText(createdShareUrl)">
            <span class="created-link-text">{{ createdShareUrl }}</span>
            <font-awesome-icon icon="fa-solid fa-clone" class="copy-icon" />
          </div>

          <div v-if="shares.length === 0" class="empty-box">
            {{ t('toolsPage.shares.empty') }}
          </div>

          <div v-else class="item-list">
            <div v-for="share in shares" :key="share.id" class="list-row">
              <div class="row-info">
                <div class="row-title">
                  <span class="status-dot" :class="share.enabled ? 'is-on' : 'is-off'" />
                  <strong>{{ share.resourceType }}/{{ share.resourceId }}</strong>
                  <span class="mini-badge">{{ share.target || 'auto' }}</span>
                </div>
                <small>{{ share.expiresAt ? new Date(share.expiresAt).toLocaleString() : 'never' }}</small>
              </div>
              <div class="row-actions">
                <button type="button" class="mini-btn" @click="toggleShare(share)">
                  {{ share.enabled ? t('toolsPage.shares.disable') : t('toolsPage.shares.enable') }}
                </button>
                <button type="button" class="mini-btn mini-btn--danger" @click="removeShare(share.id)">
                  {{ t('myPage.btn.delete') }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 回收站 -->
      <section class="tool-card">
        <header class="card-header">
          <div class="card-title-group">
            <div class="card-icon card-icon--rose">
              <font-awesome-icon icon="fa-solid fa-trash-can" />
            </div>
            <div>
              <div class="title-with-count">
                <h2>{{ t('toolsPage.recycle.title') }}</h2>
                <span class="count-pill">{{ recycleEntries.length }}</span>
              </div>
              <p class="card-subtitle">{{ t('toolsPage.recycle.desc') }}</p>
            </div>
          </div>
        </header>

        <div class="card-body">
          <div v-if="recycleEntries.length === 0" class="empty-box">
            {{ t('toolsPage.recycle.empty') }}
          </div>

          <div v-else class="item-list">
            <div v-for="entry in recycleEntries" :key="entry.id" class="list-row">
              <div class="row-info">
                <div class="row-title">
                  <span class="mini-badge">{{ entry.resourceType }}</span>
                  <strong>{{ entry.resourceId }}</strong>
                </div>
                <small>{{ new Date(entry.deletedAt).toLocaleString() }}</small>
              </div>
              <div class="row-actions">
                <button type="button" class="mini-btn mini-btn--primary" @click="restoreEntry(entry.id)">
                  {{ t('toolsPage.recycle.restore') }}
                </button>
                <button type="button" class="mini-btn mini-btn--danger" @click="purgeEntry(entry.id)">
                  {{ t('toolsPage.recycle.purge') }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useCloudflareApi } from '@/api/app';
import { useAppNotifyStore } from '@/store/appNotify';

const { t } = useI18n();
const api = useCloudflareApi();
const { showNotify } = useAppNotifyStore();
const proxyTargets = ['mihomo', 'stash', 'surge', 'surge-mac', 'surfboard', 'loon', 'egern', 'shadowrocket', 'qx', 'sing-box', 'v2ray', 'uri', 'json'];
const ruleTargets = ['mihomo', 'surge', 'loon', 'qx'];
const conversionKind = ref<'proxy' | 'rule'>('proxy');
const conversionTarget = ref('mihomo');
const conversionInput = ref('');
const conversionOutput = ref('');
const conversionStats = ref('');
const converting = ref(false);
const shares = ref<any[]>([]);
const recycleEntries = ref<any[]>([]);
const shareCreating = ref(false);
const createdShareUrl = ref('');
const shareForm = reactive({ resourceType: 'source', resourceId: '', target: '', expiresHours: '0' });
const conversionTargets = computed(() => conversionKind.value === 'proxy' ? proxyTargets : ruleTargets);

const runConversion = async () => {
  converting.value = true;
  try {
    if (!conversionTargets.value.includes(conversionTarget.value)) conversionTarget.value = conversionTargets.value[0];
    const response = conversionKind.value === 'proxy'
      ? await api.convertProxies({ content: conversionInput.value, target: conversionTarget.value })
      : await api.convertRules({ content: conversionInput.value, target: conversionTarget.value });
    const data = (response?.data as any)?.data;
    conversionOutput.value = String(data?.content || data?.par_res || '');
    conversionStats.value = `parsed ${data?.parsed || 0} · emitted ${data?.emitted || 0} · skipped ${data?.skipped || 0}`;
    showNotify({ type: 'success', title: t('toolsPage.notify.converted') });
  } catch (error) {
    notifyError(error);
  } finally {
    converting.value = false;
  }
};

const loadShares = async () => {
  const response = await api.getShares();
  const data = (response?.data as any)?.data;
  shares.value = Array.isArray(data) ? data : [];
};
const loadRecycle = async () => {
  const response = await api.getRecycleBin();
  const data = (response?.data as any)?.data;
  recycleEntries.value = Array.isArray(data) ? data : [];
};
const createShare = async () => {
  shareCreating.value = true;
  try {
    const response = await api.createShare({
      resourceType: shareForm.resourceType,
      resourceId: shareForm.resourceId,
      target: shareForm.target || undefined,
      expiresIn: Math.max(0, Number(shareForm.expiresHours) || 0) * 3600,
    });
    createdShareUrl.value = String((response?.data as any)?.data?.url || '');
    await loadShares();
    showNotify({ type: 'success', title: t('toolsPage.notify.shareCreated') });
  } catch (error) {
    notifyError(error);
  } finally {
    shareCreating.value = false;
  }
};
const toggleShare = async (share: any) => { await api.updateShare(share.id, { enabled: !share.enabled }); await loadShares(); };
const removeShare = async (id: string) => { await api.deleteShare(id); await Promise.all([loadShares(), loadRecycle()]); };
const restoreEntry = async (id: string) => { await api.restoreRecycleEntry(id); await loadRecycle(); };
const purgeEntry = async (id: string) => { await api.deleteRecycleEntry(id); await loadRecycle(); };
const copyText = async (value: string) => { await navigator.clipboard.writeText(value); showNotify({ type: 'success', title: t('toolsPage.notify.copied') }); };
const notifyError = (error: unknown) => showNotify({ type: 'danger', title: t('toolsPage.notify.failed', { e: error instanceof Error ? error.message : String(error) }) });

onMounted(() => Promise.all([loadShares(), loadRecycle()]));
</script>

<style lang="scss" scoped>
.tools-page {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.tools-bottom-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
  align-items: start;

  @media screen and (min-width: 1024px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.tool-card {
  border-radius: 14px;
  border: 1px solid var(--divider-color);
  background: var(--card-color);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  overflow: hidden;
}

.card-header {
  padding: 18px 20px;
  border-bottom: 1px solid var(--divider-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
}

.card-title-group {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  min-width: 0;
}

.card-icon {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  flex-shrink: 0;

  &--blue {
    background: color-mix(in srgb, var(--primary-color) 14%, transparent);
    color: var(--primary-color);
  }

  &--amber {
    background: color-mix(in srgb, var(--second-color) 14%, transparent);
    color: var(--second-color);
  }

  &--rose {
    background: color-mix(in srgb, var(--danger-color) 14%, transparent);
    color: var(--danger-color);
  }
}

.title-with-count {
  display: flex;
  align-items: center;
  gap: 8px;
}

h2 {
  margin: 0;
  color: var(--primary-text-color);
  font-size: 15px;
  font-weight: 700;
  line-height: 1.3;
}

.card-subtitle {
  margin: 4px 0 0;
  color: var(--comment-text-color);
  font-size: 12px;
  line-height: 1.5;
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

.converter-controls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.segmented-switch {
  display: inline-flex;
  padding: 3px;
  border-radius: 9px;
  border: 1px solid var(--divider-color);
  background: var(--background-color);
}

.seg-btn {
  height: 28px;
  padding: 0 12px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--second-text-color);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;

  &.active {
    background: var(--primary-color);
    color: #ffffff;
  }
}

.converter-panes {
  padding: 18px 20px 20px;
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;

  @media screen and (min-width: 900px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.pane {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.pane-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.pane-label,
.field-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--second-text-color);
}

.stats-pill {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--succeed-color) 14%, transparent);
  color: var(--succeed-color);
}

.card-body {
  padding: 18px 20px 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.share-form-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;

  @media screen and (min-width: 600px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.modern-select,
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
}

.modern-select,
.modern-input {
  height: 36px;
  padding: 0 11px;
}

.converter-controls .modern-select {
  width: auto;
  min-width: 112px;
}

.modern-textarea {
  min-height: 220px;
  padding: 12px;
  resize: vertical;
  line-height: 1.55;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;

  &--readonly {
    background: color-mix(in srgb, var(--background-color) 75%, var(--card-color));
  }
}

.form-action-row {
  display: flex;
  justify-content: flex-end;
}

.tool-btn {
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

  &:disabled {
    opacity: 0.45;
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
    background: var(--card-color);
    border-color: var(--divider-color);
    color: var(--second-text-color);

    &:hover:not(:disabled) {
      border-color: var(--primary-color);
      color: var(--primary-color);
    }
  }
}

.created-link-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 9px;
  border: 1px solid color-mix(in srgb, var(--primary-color) 35%, var(--divider-color));
  background: color-mix(in srgb, var(--primary-color) 8%, var(--background-color));
  cursor: copy;
  font-size: 12px;
  color: var(--primary-text-color);

  .created-link-text {
    overflow-wrap: anywhere;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  }

  .copy-icon {
    flex-shrink: 0;
    color: var(--primary-color);
  }
}

.empty-box {
  padding: 28px 16px;
  border-radius: 10px;
  border: 1px dashed var(--divider-color);
  background: color-mix(in srgb, var(--background-color) 50%, transparent);
  text-align: center;
  color: var(--comment-text-color);
  font-size: 13px;
}

.item-list {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--divider-color);
  border-radius: 10px;
  overflow: hidden;
}

.list-row {
  padding: 12px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: var(--background-color);

  & + .list-row {
    border-top: 1px solid var(--divider-color);
  }
}

.row-info {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;

  small {
    color: var(--comment-text-color);
    font-size: 12px;
  }
}

.row-title {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;

  strong {
    color: var(--primary-text-color);
    font-size: 13px;
    overflow-wrap: anywhere;
  }
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;

  &.is-on {
    background: var(--succeed-color);
  }

  &.is-off {
    background: var(--comment-text-color);
  }
}

.mini-badge {
  padding: 1px 7px;
  border-radius: 6px;
  border: 1px solid var(--divider-color);
  background: var(--card-color);
  color: var(--second-text-color);
  font-size: 11px;
  font-weight: 600;
}

.row-actions {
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
  background: var(--card-color);
  color: var(--second-text-color);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;

  &:hover {
    border-color: var(--primary-color);
    color: var(--primary-color);
  }

  &--primary {
    border-color: color-mix(in srgb, var(--primary-color) 35%, transparent);
    color: var(--primary-color);

    &:hover {
      background: var(--primary-color);
      color: #ffffff;
    }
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

@media screen and (max-width: 520px) {
  .list-row {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
