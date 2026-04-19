import request from '@/utils/request'

export interface Mail {
  id: number
  message_id: string
  sender: string
  sender_name: string
  receiver: string
  receiver_name: string
  cc?: string
  bcc?: string
  subject: string
  content: string
  content_type: string
  status: 'draft' | 'sent' | 'received' | 'recalled'
  is_read: boolean
  is_starred: boolean
  spam_score: number
  sent_at: string | null
  created_at: string
  attachments: Attachment[]
}

export interface Attachment {
  id: number
  file_name: string
  file_size: number
  mime_type: string
  is_image: boolean
}

export interface MailListResult {
  mails: Mail[]
  total: number
  page: number
  page_size: number
}

export interface SendMailParams {
  receiver: string
  cc?: string
  bcc?: string
  subject: string
  content: string
  is_html?: boolean
  draft_id?: number
}

export const mailApi = {
  // 收件箱
  getInbox: (page = 1, pageSize = 20) =>
    request.get<MailListResult>('/mail/inbox', { params: { page, page_size: pageSize } }),

  // 发件箱
  getSent: (page = 1, pageSize = 20) =>
    request.get<MailListResult>('/mail/sent', { params: { page, page_size: pageSize } }),

  // 草稿箱
  getDrafts: (page = 1, pageSize = 20) =>
    request.get<MailListResult>('/mail/drafts', { params: { page, page_size: pageSize } }),

  // 未读数量
  getUnreadCount: () => request.get<{ unread_count: number }>('/mail/unread'),

  // 邮件详情
  getMail: (id: number) => request.get<{ mail: Mail }>(`/mail/${id}`),

  // 发送邮件
  sendMail: (data: SendMailParams) => request.post('/mail/send', data),

  // 保存草稿
  saveDraft: (data: SendMailParams) => request.post('/mail/draft', data),

  // 删除邮件
  deleteMail: (id: number) => request.delete(`/mail/${id}`),

  // 撤回邮件
  recallMail: (id: number) => request.post(`/mail/${id}/recall`),

  // 标星
  starMail: (id: number, star: boolean) =>
    request.post(`/mail/${id}/star?star=${star}`),

  // 上传附件
  uploadAttachment: (file: File, mailId?: number) => {
    const formData = new FormData()
    formData.append('file', file)
    if (mailId) formData.append('mail_id', String(mailId))
    return request.post('/mail/attachment', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },

  // 下载附件
  getAttachmentUrl: (id: number) => `/api/mail/attachment/${id}`,

  // 删除附件
  deleteAttachment: (id: number) => request.delete(`/mail/attachment/${id}`),
}
