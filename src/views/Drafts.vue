<template>
  <div class="mail-list">
    <div class="header">
      <h3>草稿箱</h3>
      <el-button @click="refresh" :loading="loading" circle>
        <el-icon><Refresh /></el-icon>
      </el-button>
    </div>
    <el-table :data="mailStore.drafts" v-loading="loading" @row-click="openDraft" stripe>
      <el-table-column label="收件人" width="200">
        <template #default="{ row }">
          {{ row.receiver || '(未填写)' }}
        </template>
      </el-table-column>
      <el-table-column label="主题">
        <template #default="{ row }">
          {{ row.subject || '(无主题)' }}
        </template>
      </el-table-column>
      <el-table-column label="保存时间" width="180">
        <template #default="{ row }">
          {{ formatDate(row.updated_at || row.created_at) }}
        </template>
      </el-table-column>
    </el-table>
    <div class="pagination">
      <el-pagination
        v-model:current-page="page"
        :page-size="pageSize"
        :total="mailStore.draftsTotal"
        layout="prev, pager, next"
        @current-change="fetchData"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Refresh } from '@element-plus/icons-vue'
import { useMailStore } from '@/stores/mail'

const router = useRouter()
const mailStore = useMailStore()
const loading = ref(false)
const page = ref(1)
const pageSize = 20

const fetchData = async () => {
  loading.value = true
  try {
    await mailStore.fetchDrafts(page.value, pageSize)
  } finally {
    loading.value = false
  }
}

const refresh = () => fetchData()

const openDraft = (row: { id: number }) => {
  router.push({ path: '/compose', query: { draft: row.id } })
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
  })
}

onMounted(fetchData)
</script>

<style scoped>
.mail-list {
  height: 100%;
  display: flex;
  flex-direction: column;
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.header h3 { margin: 0; }
:deep(.el-table__row) { cursor: pointer; }
.pagination {
  margin-top: 16px;
  display: flex;
  justify-content: center;
}
</style>
