import { defineStore } from 'pinia'
import { ref } from 'vue'
import { mailApi, type Mail } from '@/api/mail'

export const useMailStore = defineStore('mail', () => {
  const inbox = ref<Mail[]>([])
  const sent = ref<Mail[]>([])
  const drafts = ref<Mail[]>([])
  const unreadCount = ref(0)
  const currentMail = ref<Mail | null>(null)

  const inboxTotal = ref(0)
  const sentTotal = ref(0)
  const draftsTotal = ref(0)

  async function fetchInbox(page = 1, pageSize = 20) {
    const res = await mailApi.getInbox(page, pageSize)
    inbox.value = res.mails
    inboxTotal.value = res.total
    return res
  }

  async function fetchSent(page = 1, pageSize = 20) {
    const res = await mailApi.getSent(page, pageSize)
    sent.value = res.mails
    sentTotal.value = res.total
    return res
  }

  async function fetchDrafts(page = 1, pageSize = 20) {
    const res = await mailApi.getDrafts(page, pageSize)
    drafts.value = res.mails
    draftsTotal.value = res.total
    return res
  }

  async function fetchUnreadCount() {
    const res = await mailApi.getUnreadCount()
    unreadCount.value = res.unread_count
    return res.unread_count
  }

  async function fetchMail(id: number) {
    const res = await mailApi.getMail(id)
    currentMail.value = res.mail
    return res.mail
  }

  async function sendMail(data: Parameters<typeof mailApi.sendMail>[0]) {
    const res = await mailApi.sendMail(data)
    await fetchUnreadCount()
    return res
  }

  async function saveDraft(data: Parameters<typeof mailApi.saveDraft>[0]) {
    const res = await mailApi.saveDraft(data)
    await fetchDrafts()
    return res
  }

  async function deleteMail(id: number) {
    await mailApi.deleteMail(id)
    inbox.value = inbox.value.filter((m) => m.id !== id)
    sent.value = sent.value.filter((m) => m.id !== id)
    drafts.value = drafts.value.filter((m) => m.id !== id)
  }

  async function recallMail(id: number) {
    await mailApi.recallMail(id)
    const mail = sent.value.find((m) => m.id === id)
    if (mail) mail.status = 'recalled'
  }

  async function starMail(id: number, star: boolean) {
    await mailApi.starMail(id, star)
    const mail = inbox.value.find((m) => m.id === id)
    if (mail) mail.is_starred = star
  }

  function clearCurrentMail() {
    currentMail.value = null
  }

  return {
    inbox,
    sent,
    drafts,
    unreadCount,
    currentMail,
    inboxTotal,
    sentTotal,
    draftsTotal,
    fetchInbox,
    fetchSent,
    fetchDrafts,
    fetchUnreadCount,
    fetchMail,
    sendMail,
    saveDraft,
    deleteMail,
    recallMail,
    starMail,
    clearCurrentMail,
  }
})
