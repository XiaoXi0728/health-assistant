// 生成第 4 章：核心类图 + 四张时序图
const fs = require('fs')
const path = require('path')

const OUT = path.join(__dirname, 'assets')
const FONT = "'Microsoft YaHei','SimHei',sans-serif"
const INK = '#1e293b'
const PRIMARY = '#4f46e5'
const LIGHT = '#eef2ff'
const BORDER = '#94a3b8'
const SUB = '#475569'

const head = (w, h) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs>
  <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
    <path d="M 0 0 L 10 5 L 0 10 z" fill="${PRIMARY}"/>
  </marker>
  <marker id="arrow-gray" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
    <path d="M 0 0 L 10 5 L 0 10 z" fill="${SUB}"/>
  </marker>
</defs>
<rect width="100%" height="100%" fill="#ffffff"/>`

const text = (x, y, s, size = 13, fill = INK, anchor = 'middle', weight = 'normal') =>
    `<text x="${x}" y="${y}" font-family="${FONT}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" dominant-baseline="middle" font-weight="${weight}">${s}</text>`

// ==================== 图 4.4 核心类图 ====================
const CLASS_W = 240
const CLASS_H = 190

function classBox(x, y, name, attrs, methods) {
    const parts = []
    parts.push(`<rect x="${x}" y="${y}" width="${CLASS_W}" height="${CLASS_H}" rx="4" fill="#ffffff" stroke="${PRIMARY}" stroke-width="1.5"/>`)
    parts.push(`<rect x="${x}" y="${y}" width="${CLASS_W}" height="30" rx="4" fill="${LIGHT}" stroke="${PRIMARY}" stroke-width="1.5"/>`)
    parts.push(`<rect x="${x}" y="${y + 20}" width="${CLASS_W}" height="10" fill="${LIGHT}"/>`)
    parts.push(text(x + CLASS_W / 2, y + 16, name, 12, PRIMARY, 'middle', 'bold'))
    attrs.forEach((a, i) => {
        parts.push(text(x + 10, y + 46 + i * 18, a, 10.5, '#334155', 'start'))
    })
    const sepY = y + 40 + attrs.length * 18
    parts.push(`<line x1="${x}" y1="${sepY}" x2="${x + CLASS_W}" y2="${sepY}" stroke="${PRIMARY}" stroke-width="1"/>`)
    methods.forEach((m, i) => {
        parts.push(text(x + 10, sepY + 18 + i * 18, m, 10.5, SUB, 'start'))
    })
    return parts.join('\n')
}

function classDiagram() {
    const W = 1040, H = 880
    const L = [head(W, H)]
    L.push(text(W / 2, 26, '系统核心域模型类图', 17, INK, 'middle', 'bold'))

    const c1 = 40, c2 = 400, c3 = 760
    const r1 = 44, r2 = 320, r3 = 600

    L.push(classBox(c1, r1, 'User 用户', ['- id : Long', '- username : String', '- password : String', '- nickname : String', '- userType : Integer'], ['+ login() : String', '+ updateProfile() : void']))
    L.push(classBox(c2, r1, 'ConsultationSession 会话', ['- id : Long', '- userId : Long', '- sessionTitle : String', '- startedAt : LocalDateTime'], ['+ createSession() : Long', '+ listByUser() : List']))
    L.push(classBox(c3, r1, 'ConsultationMessage 消息', ['- id : Long', '- sessionId : Long', '- senderType : Integer', '- content : Text'], ['+ saveUserMessage()', '+ saveAiMessage()']))

    L.push(classBox(c2, r2, 'EmotionDiary 情绪日记', ['- id : Long', '- userId : Long', '- diaryDate : LocalDate', '- moodScore : Integer'], ['+ saveDiary() : EmotionDiary', '+ pageByUser() : Page']))
    L.push(classBox(c3, r2, 'AiAnalysisTask 分析任务', ['- id : Long', '- diaryId : Long', '- status : Integer', '- retryCount : Integer'], ['+ submit() : void', '+ retry() : void']))
    L.push(classBox(c1, r2, 'SysFileInfo 文件', ['- id : Long', '- originalName : String', '- filePath : String', '- businessType : String'], ['+ upload() : String', '+ getUrl() : String']))

    L.push(classBox(c1, r3, 'KnowledgeCategory 分类', ['- id : Long', '- parentId : Long', '- categoryName : String', '- sortOrder : Integer'], ['+ listTree() : List']))
    L.push(classBox(c2, r3, 'KnowledgeArticle 文章', ['- id : String', '- categoryId : Long', '- authorId : Long', '- title : String', '- readCount : Integer'], ['+ pageArticles() : Page', '+ increaseReadCount()']))
    L.push(classBox(c3, r3, 'UserFavorite 收藏', ['- id : Long', '- userId : Long', '- articleId : String', '- createdAt : LocalDateTime'], ['+ addFavorite() : boolean', '+ removeFavorite() : boolean']))

    const assoc = (d, from, to, lx1, ly1, lx2, ly2) => {
        L.push(`<path d="${d}" fill="none" stroke="${SUB}" stroke-width="1.4"/>`)
        L.push(text(lx1, ly1, from, 10.5, SUB))
        L.push(text(lx2, ly2, to, 10.5, SUB))
    }

    // User 1 — N Session
    assoc('M 280 120 H 400', '1', 'N', 300, 108, 384, 108)
    // Session 1 — N Message
    assoc('M 640 120 H 760', '1', 'N', 660, 108, 744, 108)
    // User 1 — N Diary（右侧空隙折线）
    assoc('M 280 180 H 350 V 400 H 400', '1', 'N', 292, 168, 386, 388)
    // Diary 1 — N Task
    assoc('M 640 400 H 760', '1', 'N', 660, 388, 744, 388)
    // Category 1 — N Article
    assoc('M 280 680 H 400', '1', 'N', 300, 668, 384, 668)
    // Article 1 — N Favorite
    assoc('M 640 680 H 760', '1', 'N', 660, 668, 744, 668)
    // User 1 — N Favorite（底部绕行）
    assoc('M 40 180 H 20 V 830 H 880 V 790', '1', 'N', 30, 168, 866, 802)
    // Article — File 弱关联
    assoc('M 500 600 V 552 H 160 V 500', '', '弱关联', 300, 540, 300, 540)

    L.push(text(W / 2, 866, '说明：实线为业务关联，标注“弱关联”的连线通过 business_type 与 business_id 组合定位文件归属', 10.5, '#64748b'))
    L.push('</svg>')
    return L.join('\n')
}

// ==================== 时序图通用 ====================
function sequence({ title, actors, messages, width = 1040 }) {
    const boxW = 140
    const margin = 40
    const gap = actors.length > 1 ? (width - margin * 2 - boxW * actors.length) / (actors.length - 1) : 0
    const xs = actors.map((_, i) => margin + boxW / 2 + i * (boxW + gap))

    const top = 62
    const lifelineTop = top + 46
    const rowH = 40
    const firstY = lifelineTop + 34
    const H = firstY + messages.length * rowH + 16

    const L = [head(width, H)]
    L.push(text(width / 2, 26, title, 16.5, INK, 'middle', 'bold'))

    actors.forEach((name, i) => {
        L.push(`<rect x="${xs[i] - boxW / 2}" y="${top}" width="${boxW}" height="40" rx="5" fill="${LIGHT}" stroke="${PRIMARY}" stroke-width="1.5"/>`)
        L.push(text(xs[i], top + 20, name, 12, INK, 'middle', 'bold'))
        L.push(`<line x1="${xs[i]}" y1="${top + 40}" x2="${xs[i]}" y2="${H - 10}" stroke="${BORDER}" stroke-width="1.2" stroke-dasharray="5 5"/>`)
    })

    messages.forEach((m, i) => {
        const y = firstY + i * rowH
        const num = (i + 1) + '. '
        if (m.self) {
            const x = xs[m.f]
            L.push(`<path d="M ${x} ${y - 8} H ${x + 32} V ${y + 8} H ${x}" fill="none" stroke="${PRIMARY}" stroke-width="1.3" marker-end="url(#arrow)"/>`)
            L.push(text(x + 40, y, num + m.text, 10.5, SUB, 'start'))
            return
        }
        const x1 = xs[m.f], x2 = xs[m.t]
        const dir = x2 > x1 ? 1 : -1
        L.push(`<line x1="${x1 + dir * 2}" y1="${y}" x2="${x2 - dir * 6}" y2="${y}" stroke="${m.dashed ? SUB : PRIMARY}" stroke-width="1.4" marker-end="url(#${m.dashed ? 'arrow-gray' : 'arrow'})" ${m.dashed ? 'stroke-dasharray="5 4"' : ''}/>`)
        const cx = (x1 + x2) / 2
        L.push(text(cx, y - 9, num + m.text, 10.5, SUB))
    })

    L.push('</svg>')
    return L.join('\n')
}

// 图 4.5 AI 心理对话时序图
const seqChat = {
    title: 'AI 心理对话时序图',
    actors: ['用户', '对话页面', '对话控制器', '对话服务', '会话与消息表', '大模型服务'],
    messages: [
        { f: 0, t: 1, text: '输入消息并点击发送' },
        { f: 1, t: 2, text: 'POST /chat/stream（携带 JWT）' },
        { f: 2, t: 2, text: '校验令牌并解析 userId', self: true },
        { f: 2, t: 3, text: 'streamPsychologicalChat(会话, 消息)' },
        { f: 3, t: 4, text: '查询消息条数，判断是否首条' },
        { f: 3, t: 4, text: '保存用户消息' },
        { f: 3, t: 3, text: '异步提交情绪分析任务', self: true },
        { f: 3, t: 5, text: '携带系统提示词与记忆请求回复' },
        { f: 5, t: 3, text: '逐段返回文本片段', dashed: true },
        { f: 3, t: 2, text: '回调推送片段', dashed: true },
        { f: 2, t: 1, text: 'SSE message 事件', dashed: true },
        { f: 1, t: 0, text: '逐字渲染回复', dashed: true },
        { f: 5, t: 3, text: '输出结束', dashed: true },
        { f: 3, t: 4, text: '保存完整 AI 回复' },
        { f: 3, t: 3, text: '等待情绪分析（最多 8 秒）', self: true },
        { f: 2, t: 1, text: 'SSE done 事件', dashed: true },
        { f: 1, t: 2, text: '请求最新情绪结果' },
        { f: 2, t: 1, text: '返回情绪评分与风险等级', dashed: true }
    ]
}

// 图 4.6 情绪分析时序图
const seqEmotion = {
    title: '情绪分析时序图',
    actors: ['对话页面', '对话控制器', '情绪分析服务', '大模型服务', '会话表'],
    messages: [
        { f: 0, t: 1, text: 'GET /emotion/{sessionId}' },
        { f: 1, t: 4, text: '查询 last_emotion_analysis 字段' },
        { f: 4, t: 1, text: '返回 JSON 或空值', dashed: true },
        { f: 1, t: 0, text: '返回情绪对象（空时用默认值）', dashed: true },
        { f: 2, t: 2, text: '独立线程异步执行分析', self: true },
        { f: 2, t: 3, text: '提交情绪分析提示词（temperature=0.2）' },
        { f: 3, t: 2, text: '返回分析文本', dashed: true },
        { f: 2, t: 2, text: '截取 JSON、归一化、范围裁剪', self: true },
        { f: 2, t: 4, text: '更新会话情绪分析字段' },
        { f: 2, t: 1, text: '分析完成信号（失败保留原值）', dashed: true }
    ]
}

// 图 4.7 情绪日记提交时序图
const seqDiary = {
    title: '情绪日记提交时序图',
    actors: ['用户', '日记页面', '日记控制器', '日记服务', '情绪日记表'],
    messages: [
        { f: 0, t: 1, text: '选择情绪、评分并提交' },
        { f: 1, t: 1, text: '必填校验与取值范围校验', self: true },
        { f: 1, t: 2, text: 'POST /emotion-diary（JSON）' },
        { f: 2, t: 2, text: '校验记录日期与心情评分', self: true },
        { f: 2, t: 2, text: '解析令牌取 userId', self: true },
        { f: 2, t: 3, text: 'saveDiary(userId, 各字段)' },
        { f: 3, t: 4, text: 'insert 记录' },
        { f: 4, t: 3, text: '返回主键与记录', dashed: true },
        { f: 3, t: 2, text: '日记对象', dashed: true },
        { f: 2, t: 1, text: 'Result.ok(diary)', dashed: true },
        { f: 1, t: 0, text: '清空表单、刷新列表与趋势图', dashed: true }
    ]
}

// 图 4.8 登录认证与访问控制时序图
const seqLogin = {
    title: '登录认证与访问控制时序图',
    actors: ['用户', '登录页面', '认证控制器', '用户服务', '用户表', '安全过滤器'],
    messages: [
        { f: 0, t: 1, text: '输入用户名与密码' },
        { f: 1, t: 2, text: 'POST /user/login' },
        { f: 2, t: 3, text: '按用户名查询用户' },
        { f: 3, t: 4, text: 'select 用户记录' },
        { f: 4, t: 3, text: '返回用户实体', dashed: true },
        { f: 3, t: 3, text: 'BCrypt 校验密码、检查账号状态', self: true },
        { f: 3, t: 3, text: '签发 JWT（userId/roleType，24h）', self: true },
        { f: 3, t: 2, text: '令牌与用户信息', dashed: true },
        { f: 2, t: 1, text: 'Result.ok(token, userInfo)', dashed: true },
        { f: 1, t: 1, text: '写入 localStorage，按类型跳转', self: true },
        { f: 1, t: 5, text: '后续请求携带 Authorization 头' },
        { f: 5, t: 4, text: '校验签名并查询账号状态' },
        { f: 5, t: 1, text: '通过则放行，失败返回 401', dashed: true }
    ]
}

fs.writeFileSync(path.join(OUT, 'fig4-4.svg'), classDiagram(), 'utf8')
fs.writeFileSync(path.join(OUT, 'fig4-5.svg'), sequence(seqChat), 'utf8')
fs.writeFileSync(path.join(OUT, 'fig4-6.svg'), sequence(seqEmotion), 'utf8')
fs.writeFileSync(path.join(OUT, 'fig4-7.svg'), sequence(seqDiary), 'utf8')
fs.writeFileSync(path.join(OUT, 'fig4-8.svg'), sequence(seqLogin), 'utf8')
console.log('类图与时序图 SVG 已生成')

