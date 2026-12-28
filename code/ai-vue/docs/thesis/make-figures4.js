// 生成第 4 章图表：架构图、模块结构图、部署图、ER 图
const fs = require('fs')
const path = require('path')

const OUT = path.join(__dirname, 'assets')
fs.mkdirSync(OUT, { recursive: true })

const FONT = "'Microsoft YaHei','SimHei',sans-serif"
const INK = '#1e293b'
const PRIMARY = '#4f46e5'
const LIGHT = '#eef2ff'
const BORDER = '#94a3b8'
const TEAL = '#0e7490'
const TEAL_LIGHT = '#ecfeff'

const head = (w, h) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs>
  <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
    <path d="M 0 0 L 10 5 L 0 10 z" fill="${PRIMARY}"/>
  </marker>
  <marker id="arrow-teal" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
    <path d="M 0 0 L 10 5 L 0 10 z" fill="${TEAL}"/>
  </marker>
</defs>
<rect width="100%" height="100%" fill="#ffffff"/>`

const text = (x, y, s, size = 13, fill = INK, anchor = 'middle', weight = 'normal') =>
    `<text x="${x}" y="${y}" font-family="${FONT}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" dominant-baseline="middle" font-weight="${weight}">${s}</text>`

const box = (x, y, w, h, label, opt = {}) => {
    const { rx = 6, fill = '#ffffff', stroke = PRIMARY, size = 13, dash = '', weight = 'normal' } = opt
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="1.5" ${dash ? `stroke-dasharray="${dash}"` : ''}/>` +
        text(x + w / 2, y + h / 2, label, size, INK, 'middle', weight)
}

const band = (x, y, w, h, title) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#fbfbff" stroke="${BORDER}" stroke-width="1.2"/>` +
    text(x + 14, y + 18, title, 13, PRIMARY, 'start', 'bold')

const arrow = (x1, y1, x2, y2, { both = false, teal = false, dash = '' } = {}) => {
    const color = teal ? TEAL : PRIMARY
    const marker = teal ? 'arrow-teal' : 'arrow'
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="1.5" ` +
        `marker-end="url(#${marker})" ${both ? `marker-start="url(#${marker})"` : ''} ${dash ? `stroke-dasharray="${dash}"` : ''}/>`
}

// ==================== 图 4.1 系统总体架构图 ====================
function architecture() {
    const W = 1020, H = 700
    const L = [head(W, H)]
    L.push(text(W / 2, 28, '心理健康顾问系统总体架构图', 18, INK, 'middle', 'bold'))

    // 表示层
    L.push(band(40, 54, 700, 136, '表示层（Vue 3 单页应用）'))
    const fe = ['Vue Router', 'Pinia', 'Element Plus', 'ECharts', 'Axios', 'fetch-event-source']
    fe.forEach((s, i) => {
        L.push(box(52 + i * 115, 104, 105, 40, s, { size: 10.5, fill: LIGHT, stroke: BORDER }))
    })
    L.push(text(390, 166, '页面渲染 · 路由控制 · 状态管理 · 图表展示 · 流式接收', 11.5, '#475569'))

    // 协议条
    L.push(box(40, 204, 700, 44, 'HTTP / HTTPS：RESTful 业务接口　·　SSE 事件流（text/event-stream）',
        { fill: '#f8fafc', stroke: BORDER, size: 12 }))

    // 业务逻辑层
    L.push(band(40, 262, 700, 168, '业务逻辑层（Spring Boot 应用）'))
    const be = [
        ['控制器层 Controller', '业务服务层 Service', 'AI 服务（Spring AI）', '安全过滤器 + JWT'],
        ['全局异常处理', '文件上传服务', '会话与消息服务', '数据统计服务']
    ]
    be.forEach((row, r) => {
        row.forEach((s, i) => {
            L.push(box(52 + i * 170, 296 + r * 58, 158, 42, s, { size: 11, fill: LIGHT, stroke: BORDER }))
        })
    })

    // 数据访问层
    L.push(band(40, 444, 700, 76, '数据访问层'))
    L.push(box(52, 470, 676, 40, 'MyBatis-Plus：实体映射 · 条件构造器 · 分页插件', { fill: LIGHT, stroke: BORDER, size: 12 }))

    // 数据层
    L.push(band(40, 534, 700, 128, '数据层'))
    L.push(box(52, 564, 320, 44, 'MySQL 8.0（healthy_ai）', { fill: '#ffffff', stroke: BORDER, size: 12 }))
    L.push(box(392, 564, 336, 44, '本地文件目录（uploads）', { fill: '#ffffff', stroke: BORDER, size: 12 }))
    L.push(text(212, 630, '九张业务数据表', 11, '#64748b'))
    L.push(text(560, 630, '封面与头像文件', 11, '#64748b'))

    // 外部服务
    L.push(box(770, 262, 220, 168, '', { fill: TEAL_LIGHT, stroke: TEAL, dash: '6 4' }))
    L.push(text(880, 284, '大模型服务（公网 API）', 12, TEAL, 'middle', 'bold'))
    L.push(box(788, 306, 184, 42, '对话模型', { size: 11.5, fill: '#ffffff', stroke: TEAL }))
    L.push(box(788, 362, 184, 42, '情绪分析模型', { size: 11.5, fill: '#ffffff', stroke: TEAL }))

    // 层间箭头
    L.push(arrow(390, 190, 390, 203, { both: true }))
    L.push(arrow(390, 248, 390, 261, { both: true }))
    L.push(arrow(390, 430, 390, 443, { both: true }))
    L.push(arrow(390, 520, 390, 533, { both: true }))

    // 调用外部模型
    L.push(arrow(740, 346, 787, 346, { both: true, teal: true }))
    L.push(text(764, 328, 'HTTPS', 10.5, TEAL))

    L.push('</svg>')
    return L.join('\n')
}

// ==================== 图 4.2 功能模块结构图 ====================
function moduleTree() {
    const W = 1000, H = 400
    const L = [head(W, H)]
    L.push(text(W / 2, 26, '心理健康顾问系统功能模块结构图', 17, INK, 'middle', 'bold'))
    L.push(box(370, 50, 260, 46, '心理健康顾问系统', { fill: LIGHT, size: 14, weight: 'bold' }))

    const modules = [
        { name: 'AI 心理对话', items: ['会话管理', '流式对话', '历史回溯'] },
        { name: '情绪感知与预警', items: ['情绪识别', '风险分级', '疏导建议'] },
        { name: '科普文章与收藏', items: ['分类筛选', '文章详情', '收藏管理'] },
        { name: '情绪日记', items: ['日记录入', '历史查询', '趋势统计'] },
        { name: '数据统计', items: ['指标概览', '趋势图表', '会话监管'] },
        { name: '个人中心', items: ['资料维护', '消息记录', '我的收藏'] },
        { name: '账号与权限', items: ['注册登录', '令牌鉴权', '路由守卫'] }
    ]

    const colW = 132
    const startX = 40
    modules.forEach((m, i) => {
        const cx = startX + i * colW + colW / 2
        // 主干到模块
        L.push(`<line x1="500" y1="96" x2="500" y2="118" stroke="${PRIMARY}" stroke-width="1.5"/>`)
        L.push(`<line x1="${cx}" y1="118" x2="500" y2="118" stroke="${PRIMARY}" stroke-width="1.5"/>`)
        L.push(`<line x1="${cx}" y1="118" x2="${cx}" y2="136" stroke="${PRIMARY}" stroke-width="1.5"/>`)
        L.push(box(cx - 60, 136, 120, 54, m.name, { size: 11, fill: LIGHT }))
        m.items.forEach((it, j) => {
            const iy = 216 + j * 34
            L.push(`<line x1="${cx}" y1="${j === 0 ? 190 : iy - 34 + 26}" x2="${cx}" y2="${iy}" stroke="${BORDER}" stroke-width="1.2"/>`)
            L.push(box(cx - 52, iy, 104, 26, it, { size: 10.5, fill: '#ffffff', stroke: BORDER, rx: 4 }))
        })
    })

    L.push('</svg>')
    return L.join('\n')
}

// ==================== 图 4.3 系统部署图 ====================
function deployment() {
    const W = 1000, H = 400
    const L = [head(W, H)]
    L.push(text(W / 2, 28, '心理健康顾问系统部署图', 17, INK, 'middle', 'bold'))

    // 客户端
    L.push(box(30, 140, 180, 110, '', { fill: '#ffffff', stroke: BORDER }))
    L.push(text(120, 162, '«device»', 10.5, '#64748b'))
    L.push(text(120, 182, '用户浏览器', 12.5, INK, 'middle', 'bold'))
    L.push(box(46, 198, 148, 34, 'Vue 3 单页应用', { size: 10.5, fill: LIGHT, stroke: BORDER }))
    L.push(text(120, 246, 'Chrome / Edge', 10, '#64748b'))

    // 应用服务器
    L.push(box(280, 74, 300, 240, '', { fill: '#fbfbff', stroke: PRIMARY }))
    L.push(text(430, 96, '«server»', 10.5, '#64748b'))
    L.push(text(430, 116, '应用服务器', 12.5, INK, 'middle', 'bold'))
    L.push(box(296, 134, 268, 40, 'Spring Boot 可执行 JAR', { size: 11, fill: LIGHT, stroke: BORDER }))
    L.push(box(296, 184, 268, 40, '内嵌 Tomcat（端口 1236）', { size: 11, fill: LIGHT, stroke: BORDER }))
    L.push(box(296, 234, 268, 34, 'uploads 静态资源目录', { size: 10.5, fill: '#ffffff', stroke: BORDER }))
    L.push(text(430, 290, 'JVM：JDK 17', 10, '#64748b'))

    // 数据库
    L.push(box(650, 140, 160, 110, '', { fill: '#ffffff', stroke: BORDER }))
    L.push(text(730, 162, '«server»', 10.5, '#64748b'))
    L.push(text(730, 182, '数据库服务器', 12.5, INK, 'middle', 'bold'))
    L.push(box(666, 198, 128, 34, 'MySQL 8.0', { size: 10.5, fill: LIGHT, stroke: BORDER }))
    L.push(text(730, 246, 'healthy_ai', 10, '#64748b'))

    // 外部模型
    L.push(box(650, 24, 160, 84, '', { fill: TEAL_LIGHT, stroke: TEAL, dash: '6 4' }))
    L.push(text(730, 44, '«external»', 10, TEAL))
    L.push(text(730, 64, '大模型服务', 12, INK, 'middle', 'bold'))
    L.push(text(730, 86, '公网 HTTPS 接口', 10, '#64748b'))

    // 连线
    L.push(arrow(210, 195, 279, 195, { both: true }))
    L.push(text(244, 178, 'HTTP', 10.5))
    L.push(arrow(580, 195, 649, 195, { both: true }))
    L.push(text(614, 178, 'JDBC', 10.5))
    L.push(arrow(580, 110, 649, 80, { both: true, teal: true }))
    L.push(text(612, 88, 'HTTPS', 10.5, TEAL))

    L.push('</svg>')
    return L.join('\n')
}

// ==================== 图 4.9 数据库 ER 图 ====================
function entity(x, y, w, name, fields) {
    const rowH = 24
    const h = 34 + fields.length * rowH
    const parts = []
    parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="#ffffff" stroke="${PRIMARY}" stroke-width="1.5"/>`)
    parts.push(`<rect x="${x}" y="${y}" width="${w}" height="34" rx="5" fill="${LIGHT}" stroke="${PRIMARY}" stroke-width="1.5"/>`)
    parts.push(`<rect x="${x}" y="${y + 24}" width="${w}" height="10" fill="${LIGHT}"/>`)
    parts.push(text(x + w / 2, y + 17, name, 12.5, PRIMARY, 'middle', 'bold'))
    fields.forEach((f, i) => {
        parts.push(text(x + 10, y + 34 + 12 + i * rowH, f, 10.5, INK, 'start'))
    })
    return { svg: parts.join('\n'), h }
}

function erDiagram() {
    const W = 1040, H = 720
    const L = [head(W, H)]
    L.push(text(W / 2, 26, '数据库概念模型实体关系图（ER 图）', 17, INK, 'middle', 'bold'))

    L.push(entity(40, 50, 190, 'user 用户', ['◆ id', 'username 用户名', 'password 密码', 'nickname 昵称', 'user_type 用户类型', 'status 状态']).svg)
    L.push(entity(300, 50, 200, 'consultation_session 会话', ['◆ id', 'user_id 用户编号', 'session_title 标题', 'started_at 开始时间', 'last_emotion_analysis 情绪']).svg)
    L.push(entity(560, 50, 200, 'consultation_message 消息', ['◆ id', 'session_id 会话编号', 'sender_type 发送者', 'content 消息内容', 'created_at 发送时间']).svg)

    L.push(entity(300, 250, 200, 'emotion_diary 情绪日记', ['◆ id', 'user_id 用户编号', 'diary_date 记录日期', 'mood_score 心情评分', 'dominant_emotion 主要情绪', 'sleep_quality 睡眠 / 压力']).svg)
    L.push(entity(560, 250, 200, 'ai_analysis_task 分析任务', ['◆ id', 'diary_id 日记编号', 'user_id 用户编号', 'status 任务状态', 'task_type 任务类型', 'retry_count 重试次数']).svg)

    L.push(entity(40, 470, 190, 'knowledge_category 分类', ['◆ id', 'parent_id 父分类', 'category_name 名称', 'sort_order 排序', 'status 状态']).svg)
    L.push(entity(300, 460, 200, 'knowledge_article 文章', ['◆ id', 'category_id 分类编号', 'author_id 作者编号', 'title 标题', 'read_count 阅读数', 'status 状态']).svg)
    L.push(entity(560, 470, 200, 'user_favorite 收藏', ['◆ id', 'user_id 用户编号', 'article_id 文章编号', 'created_at 收藏时间']).svg)
    L.push(entity(800, 470, 200, 'sys_file_info 文件', ['◆ id', 'original_name 文件名', 'file_path 访问路径', 'business_type 业务类型', 'business_id 业务编号']).svg)

    const rel = (d, label, lx, ly) => {
        L.push(`<path d="${d}" fill="none" stroke="${PRIMARY}" stroke-width="1.4"/>`)
        L.push(text(lx, ly, label, 10.5, '#475569'))
    }

    // user 1 : N session
    rel('M 230 105 H 300', '1 : N', 265, 94)
    // session 1 : N message
    rel('M 500 105 H 560', '1 : N', 530, 94)
    // user 1 : N diary（从用户实体底部引出折线）
    rel('M 135 228 V 310 H 300', '1 : N', 196, 300)
    // diary 1 : N task
    rel('M 500 320 H 560', '1 : N', 530, 310)
    // category 1 : N article
    rel('M 230 520 H 300', '1 : N', 265, 510)
    // article 1 : N favorite
    rel('M 500 520 H 560', '1 : N', 530, 510)
    // article 与文件弱关联（底部绕行，不穿越其他实体）
    rel('M 400 638 V 662 H 900 V 624', '弱关联', 700, 650)

    L.push(text(W / 2, 700, '说明：◆ 表示主键；标注“弱关联”的连线通过 business_type 与 business_id 组合定位业务对象', 10.5, '#64748b'))

    L.push('</svg>')
    return L.join('\n')
}

fs.writeFileSync(path.join(OUT, 'fig4-1.svg'), architecture(), 'utf8')
fs.writeFileSync(path.join(OUT, 'fig4-2.svg'), moduleTree(), 'utf8')
fs.writeFileSync(path.join(OUT, 'fig4-3.svg'), deployment(), 'utf8')
fs.writeFileSync(path.join(OUT, 'fig4-9.svg'), erDiagram(), 'utf8')
console.log('第 4 章 SVG 已生成')