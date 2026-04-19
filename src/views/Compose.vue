<template>
  <div class="compose-page">
    <div class="header">
      <h3>{{ isEdit ? '编辑邮件' : '写邮件' }}</h3>
      <div>
        <el-button @click="saveDraft" :loading="saving">保存草稿</el-button>
        <el-button type="primary" @click="sendMail" :loading="sending">发送</el-button>
      </div>
    </div>
    <el-form :model="form" label-width="80px" class="compose-form">
      <el-form-item label="收件人" required>
        <el-input v-model="form.receiver" placeholder="收件人邮箱，多个用逗号分隔" />
      </el-form-item>
      <el-form-item label="抄送">
        <el-input v-model="form.cc" placeholder="抄送人邮箱" />
      </el-form-item>
      <el-form-item label="主题" required>
        <el-input v-model="form.subject" placeholder="邮件主题" />
      </el-form-item>
      <el-form-item label="正文">
        <el-input
          v-model="form.content"
          type="textarea"
          :rows="12"
          placeholder="邮件正文"
        />
      </el-form-item>
      <el-form-item label="附件">
        <el-upload
          :file-list="fileList"
          :auto-upload="false"
          :on-change="handleFileChange"
          :on-remove="handleFileRemove"
          multiple
        >
          <el-button type="primary" plain>选择文件</el-button>
          <template #tip>
            <div class="el-upload__tip">支持常见文档和图片格式，单个文件不超过20MB</div>
          </template>
        </el-upload>
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useMailStore } from '@/stores/mail'
import { mailApi } from '@/api/mail'

const route = useRoute()
const router = useRouter()
const mailStore = useMailStore()

const form = reactive({
  receiver: '',
  cc: '',
  subject: '',
  content: '',
})

const fileList = ref<any[]>([])
const attachments = ref<number[]>([])
const sending = ref(false)
const saving = ref(false)

const draftId = computed(() => route.query.draft ? Number(route.query.draft) : null)
const isEdit = computed(() => !!draftId.value)

onMounted(async () => {
  if (draftId.value) {
    const mail = await mailStore.fetchMail(draftId.value)
    if (mail) {
      form.receiver = mail.receiver
      form.cc = mail.cc || ''
      form.subject = mail.subject
      form.content = mail.content
    }
  }
})

const handleFileChange = (_file: any, list: any[]) => {
  fileList.value = list
}

const handleFileRemove = (file: any, list: any[]) => {
  fileList.value = list
  const idx = attachments.value.indexOf(file.response?.id)
  if (idx > -1) attachments.value.splice(idx, 1)
}

const uploadFiles = async () => {
  for (const file of fileList.value) {
    if (!file.response) {
      const res = await mailApi.uploadAttachment(file.raw)
      if (res.attachment) {
        attachments.value.push(res.attachment.id)
      }
    }
  }
}

const sendMail = async () => {
  if (!form.receiver || !form.subject) {
    ElMessage.warning('请填写收件人和主题')
    return
  }

  sending.value = true
  try {
    await uploadFiles()
    await mailStore.sendMail({
      receiver: form.receiver,
      cc: form.cc,
      subject: form.subject,
      content: form.content,
      draft_id: draftId.value || undefined,
    })
    ElMessage.success('发送成功')
    router.push('/sent')
  } catch (err: any) {
    ElMessage.error(err.response?.data?.error || '发送失败')
  } finally {
    sending.value = false
  }
}

const saveDraft = async () => {
  saving.value = true
  try {
    await mailStore.saveDraft({
      receiver: form.receiver,
      cc: form.cc,
      subject: form.subject,
      content: form.content,
    })
    ElMessage.success('草稿已保存')
    router.push('/drafts')
  } catch {
    ElMessage.error('保存失败')
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.compose-page {
  background: #fff;
  padding: 20px;
  border-radius: 4px;
  height: 100%;
  display: flex;
  flex-direction: column;
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid #eee;
}
.header h3 { margin: 0; }
.compose-form { flex: 1; }
</style>
