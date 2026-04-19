<template>
  <div class="mail-list">
    <div class="header">
      <h3>发件箱</h3>
      <el-button @click="refresh" :loading="loading" circle>
        <el-icon><Refresh /></el-icon>
      </el-button>
    </div>
    <el-table :data="mailStore.sent" v-loading="loading" @row-click="openMail" stripe>
      <el-table-column label="收件人" width="200">
        <template #default="{ row }">
          {{ row.receiver }}
        </template>
      </el-table-column>
      <el-table-column label="主题">
        <template #default="{ row }">
          <span>{{ row.subject }}</span>
          <el-tag v-if="row.status === 'recalled'" type="info" size="small" style="margin-left: 8px">
            已撤回
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="发送时间" width="180">
        <template #default="{ row }">
          {{ row.sent_at ? formatDate(row.sent_at) : '-' }}
        </template>
      </el-table-column>
      <el-table-column width="80" label="附件">
        <template #default="{ row }">
          <el-icon v-if="row.attachments?.length"><Paperclip /></el-icon>
        </template>
      </el-table-column>
    </el-table>
    <div class="pagination">
      <el-pagination
        v-model:current-page="page"
        :page-size="pageSize"
        :total="mailStore.sentTotal"
        layout="prev, pager, next"
        @current-change="fetchData"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Refresh, Paperclip } from '@element-plus/icons-vue'
import { useMailStore } from '@/stores/mail'

const router = useRouter()
const mailStore = useMailStore()
const loading = ref(false)
const page = ref(1)
const pageSize = 20

const fetchData = async () => {
  loading.value = true
  try {
    await mailStore.fetchSent(page.value, pageSize)
  } finally {
    loading.value = false
  }
}

const refresh = () => fetchData()

const openMail = (row: { id: number }) => {
  router.push(`/mail/${row.id}`)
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
