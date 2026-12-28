//前端接口列表
import service from '@/utils/request'

export const register = (data) => {
    return service.post('/user/add', data)
}
export const startSession = (data)=>{
    return service.post('/psychological-chat/session/start', data)
}
export const getSessionList = (params)=>{
    return service.get('/psychological-chat/sessions',{params})
}
export const deleteSession = (sessionId)=>{
    return service.delete(`/psychological-chat/sessions/${sessionId}`)
}
export const getSessionDetail = (sessionId)=>{
    return service.get(`/psychological-chat/sessions/${sessionId}/messages`)
}
export const getSessionEmotion = (sessionId)=>{
    return service.get(`/psychological-chat/session/${sessionId}/emotion`)
}
export const submitEmotion = (data) =>{
    return service.post('/emotion-diary',data)
}
export const getKnowledgeList = (params)=>{
    return service.get('/knowledge/article/page',{params})
}
export const getKnowledgeDetail = (articleId)=>{
    return service.get(`/knowledge/article/${articleId}`)
}
// 收藏文章
export const addFavorite = (articleId)=>{
    return service.post(`/knowledge/favorite/${articleId}`)
}
// 取消收藏
export const removeFavorite = (articleId)=>{
    return service.delete(`/knowledge/favorite/${articleId}`)
}
// 当前用户是否已收藏
export const getFavoriteStatus = (articleId)=>{
    return service.get(`/knowledge/favorite/status/${articleId}`)
}
// 我的收藏分页列表
export const getFavoriteList = (params)=>{
    return service.get('/knowledge/favorite/page',{params})
}
// 当前登录用户信息
export const getCurrentUser = ()=>{
    return service.get('/user/current')
}
// 修改个人信息（用户名不可修改）
export const updateProfile = (data)=>{
    return service.put('/user/profile',data)
}
// 修改密码（新密码输入两次）
export const updatePassword = (data)=>{
    return service.put('/user/password',data)
}
// 上传头像
export const uploadAvatar = (file, userId)=>{
    const formData = new FormData()
    formData.append('file',file)
    formData.append('businessType','AVATAR')
    formData.append('businessId',userId || '')
    formData.append('businessField','avatar')
    return service.post('/file/upload',formData,{
        headers:{
            'Content-Type':'multipart/form-data'
        }
    })
}