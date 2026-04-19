<template>
  <div class="mail-detail" v-loading="loading">
    <div class="header">
      <el-button text @click="router.back()">
        <el-icon><ArrowLeft /></el-icon>
        返回
      </el-button>
      <div class="actions">
        <el-button v-if="mail?.status === 'received'" @click="toggleStar">
          <el-icon><StarFilled v-if="mail?.is_starred" /><Star v-else /></el-icon>
          {{ mail?.is_starred ? '取消星标' : '加星标' }}
        </el-button>
        <el-button v-if="mail?.status === 'sent'" type="warning" @click="handleRecall">
          撤回
        </el-button>
        <el-button type="danger" @click="handleDelete">
          删除
        </el-button>
      </div>
    </div>
    <div class="mail-content" v-if="mail">
      <h2 class="subject">{{ mail.subject }}</h2>
      <div class="meta">
        <div class="sender">
          <span class="label">发件人:</span>
          <span>{{ mail.sender_name || mail.sender }}</span>
          <span class="email">&lt;{{ mail.sender }}&gt;</span>
        </div>
        <div class="receiver">
          <span class="label">收件人:</span>
          <span>{{ mail.receiver }}</span>
        </div>
        <div class="time">
          <span class="label">时间:</span>
          <span>{{ mail.sent_at ? formatDate(mail.sent_at) : formatDate(mail.created_at) }}</span>
        </div>
      </div>
      <el-divider />
      <div class="body" v-html="mail.content_type === 'text/html' ? mail.content : escapeHtml(mail.content)" />
      <div class="attachments" v-if="mail.attachments?.length">
        <h4>附件</h4>
        <div class="attachment-list">
          <div v-for="att in mail.attachments" :key="att.id" class="attachment-item">
            <el-icon v-if="att.is_image"><Picture /></el-icon>
            <el-icon v-else><Document /></el-icon>
            <span class="name">{{ att.file_name }}</span>
            <span class="size">{{ formatSize(att.file_size) }}</span>
            <el-button text type="primary" @click="downloadAttachment(att.id, att.file_name)">
              下载
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowLeft, StarFilled, Star, Picture, Document } from '@element-plus/icons-vue'
import { useMailStore } from '@/stores/mail'
import type { Mail } from '@/api/mail'

const route = useRoute()
const router = useRouter()
const mailStore = useMailStore()
const loading = ref(false)
const mail = ref<Mail | null>(null)

const mailId = Number(route.params.id)

onMounted(async () => {
  loading.value = true
  try {
    mail.value = await mailStore.fetchMail(mailId)
  } catch {
    ElMessage.error('邮件不存在')
    router.back()
  } finally {
    loading.value = false
  }
})

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

const escapeHtml = (text: string) => {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>')
}

const formatSize = (bytes: number) => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / 1024 / 1024).toFixed(1) + ' MB'
}

const toggleStar = async () => {
  if (!mail.value) return
  await mailStore.starMail(mail.value.id, !mail.value.is_starred)
  mail.value.is_starred = !mail.value.is_starred
}

const handleRecall = async () => {
  try {
    await ElMessageBox.confirm('确定要撤回这封邮件吗？仅限发送后5分钟内的本域邮件。', '确认撤回')
    await mailStore.recallMail(mailId)
    ElMessage.success('邮件已撤回')
    router.push('/sent')
  } catch {}
}

const handleDelete = async () => {
  try {
    await ElMessageBox.confirm('确定要删除这封邮件吗？', '确认删除')
    await mailStore.deleteMail(mailId)
    ElMessage.success('邮件已删除')
    router.back()
  } catch {}
}

const downloadAttachment = (id: number, filename: string) => {
  const token = localStorage.getItem('token')
  const url = `${window.location.origin}/api/mail/attachment/${id}?token=${token}`
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
}
</script>

<style scoped>
.mail-detail {
  background: #fff;
  padding: 20px;
  border-radius: 4px;
  height: 100%;
  overflow: auto;
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #eee;
}
.subject { margin: 0 0 16px; }
.meta {
  color: #666;
  font-size: 14px;
}
.meta > div { margin: 4px 0; }
.meta .label { color: #999; margin-right: 8px; }
.meta .email { color: #999; }
.body {
  padding: 16px 0;
  line-height: 1.6;
  min-height: 200px;
}
.attachments { margin-top: 24px; }
.attachments h4 { margin-bottom: 12px; }
.attachment-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.attachment-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: #f5f7fa;
  border-radius: 4px;
}
.attachment-item .name { flex: 1; }
.attachment-item .size { color: #999; font-size: 12px; }
</style>
