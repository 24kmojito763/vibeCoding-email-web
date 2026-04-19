<template>
  <el-container class="home-container">
    <el-aside width="220px">
      <div class="logo">
        <el-icon><Message /></el-icon>
        智能安全邮箱
      </div>
      <div class="user-info">
        <el-avatar :size="40">{{ userStore.user?.nickname?.charAt(0) || 'U' }}</el-avatar>
        <div class="user-detail">
          <div class="nickname">{{ userStore.user?.nickname }}</div>
          <div class="email">{{ userStore.userEmail }}</div>
        </div>
      </div>
      <el-button type="primary" class="compose-btn" @click="router.push('/compose')">
        <el-icon><EditPen /></el-icon>
        写邮件
      </el-button>
      <el-menu :default-active="route.path" router class="side-menu">
        <el-menu-item index="/inbox">
          <el-icon><Message /></el-icon>
          <span>收件箱</span>
          <el-badge v-if="mailStore.unreadCount > 0" :value="mailStore.unreadCount" class="badge" />
        </el-menu-item>
        <el-menu-item index="/sent">
          <el-icon><Promotion /></el-icon>
          <span>发件箱</span>
        </el-menu-item>
        <el-menu-item index="/drafts">
          <el-icon><Document /></el-icon>
          <span>草稿箱</span>
        </el-menu-item>
      </el-menu>
      <div class="sidebar-footer">
        <el-button text @click="handleLogout">
          <el-icon><SwitchButton /></el-icon>
          退出登录
        </el-button>
      </div>
    </el-aside>
    <el-main>
      <router-view />
    </el-main>
  </el-container>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Message, Promotion, Document, EditPen, SwitchButton } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import { useMailStore } from '@/stores/mail'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const mailStore = useMailStore()

onMounted(() => {
  mailStore.fetchUnreadCount()
})

const handleLogout = () => {
  userStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.home-container {
  height: 100vh;
}
.el-aside {
  background: #304156;
  color: #fff;
  display: flex;
  flex-direction: column;
}
.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 18px;
  font-weight: bold;
  border-bottom: 1px solid #3a4a5e;
}
.user-info {
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  border-bottom: 1px solid #3a4a5e;
}
.user-detail {
  flex: 1;
  overflow: hidden;
}
.nickname {
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.email {
  font-size: 12px;
  color: #a0aec0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.compose-btn {
  margin: 16px;
}
.side-menu {
  flex: 1;
  border-right: none;
  background: transparent;
}
:deep(.el-menu-item) {
  color: #bfcbd9;
  display: flex;
  align-items: center;
}
:deep(.el-menu-item.is-active) {
  background: #263445;
  color: #409eff;
}
:deep(.el-menu-item:hover) {
  background: #263445;
}
.badge {
  margin-left: auto;
}
.sidebar-footer {
  padding: 16px;
  border-top: 1px solid #3a4a5e;
}
.sidebar-footer .el-button {
  color: #a0aec0;
  width: 100%;
  justify-content: flex-start;
}
</style>
