// 生成第 4 章界面布局原型图（线框风格，布局对应实际页面）
const fs = require('fs')
const path = require('path')

const OUT = path.join(__dirname, 'assets')
const FONT = "'Microsoft YaHei','SimHei',sans-serif"
const INK = '#1e293b'
const SUB = '#475569'
const MUTED = '#94a3b8'
const BORDER = '#cbd5e1'
const LINE = '#e2e8f0'
const FILL = '#f8fafc'

const head = (w, h) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<rect width="100%" height="100%" fill="#ffffff"/>`

const text = (x, y, s, size = 12, fill = INK, anchor = 'middle', weight = 'normal') =>
    `<text x="${x}" y="${y}" font-family="${FONT}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" dominant-baseline="middle" font-weight="${weight}">${s}</text>`

const rect = (x, y, w, h, opt = {}) => {
    const { rx = 6, fill = '#ffffff', stroke = LINE, sw = 1.2, dash = '' } = opt
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`
}

// ==================== 图 4.10 前台界面布局原型图 ====================
function frontWireframe() {
    const W = 1000, H = 506
    const L = [head(W, H)]
    L.push(text(W / 2, 16, '前台界面布局原型图', 15, INK, 'middle', 'bold'))

    // 页面外框
    L.push(rect(20, 30, 960, 384, { rx: 10, stroke: BORDER, sw: 1.5 }))

    // 浏览器地址栏
    L.push(rect(20, 30, 960, 26, { rx: 10, fill: '#f1f5f9', stroke: BORDER }))
    L.push(rect(20, 46, 960, 10, { fill: '#f1f5f9' }))
    L.push(`<circle cx="40" cy="43" r="4" fill="#cbd5e1"/><circle cx="54" cy="43" r="4" fill="#cbd5e1"/><circle cx="68" cy="43" r="4" fill="#cbd5e1"/>`)
    L.push(rect(94, 36, 360, 14, { rx: 7, fill: '#ffffff', stroke: LINE }))
    L.push(text(104, 43, 'localhost:5173', 8, MUTED, 'start'))

    // 顶部导航
    L.push(rect(40, 64, 24, 24, { rx: 6, fill: '#ffffff', stroke: MUTED }))
    L.push(rect(46, 71, 11, 9, { rx: 2, fill: '#cbd5e1' }))
    L.push(text(72, 71, '心理健康 AI 顾问', 10.5, INK, 'start', 'bold'))
    L.push(text(72, 83, 'AI 陪伴 · 温柔治愈', 7, MUTED, 'start'))

    // 中部导航胶囊
    L.push(rect(392, 62, 252, 28, { rx: 14, fill: FILL, stroke: BORDER }))
    const menu = [
        { name: '首页', x: 428, active: true },
        { name: 'AI 陪伴对话', x: 486 },
        { name: '心绪洞察', x: 556 },
        { name: '心理新知', x: 620 }
    ]
    menu.forEach((m) => {
        L.push(text(m.x, 76, m.name, 8, m.active ? INK : SUB, 'middle', m.active ? 'bold' : 'normal'))
    })

    // 右侧用户区
    L.push(`<circle cx="884" cy="76" r="11" fill="#ffffff" stroke="${MUTED}"/>`)
    L.push(text(900, 76, 'zt1', 8, SUB, 'start'))
    L.push(text(922, 76, '⌄', 8, MUTED))

    // 主视觉区（铺满一屏，背景为插画层）
    L.push(rect(40, 104, 920, 268, { rx: 8, fill: '#fbfbfd', stroke: LINE }))
    L.push(rect(48, 112, 904, 252, { rx: 8, fill: '#ffffff', stroke: MUTED, dash: '5 4' }))
    L.push(text(938, 128, '背景插画 / 氛围光效占位（底层）', 8, MUTED, 'end'))

    L.push(rect(432, 126, 136, 22, { rx: 11, fill: '#ffffff', stroke: BORDER }))
    L.push(`<circle cx="452" cy="141" r="2.6" fill="#cbd5e1"/>`)
    L.push(text(482, 137, 'AI · 心理健康 · 陪伴', 7.5, SUB))

    L.push(text(500, 176, '一场温柔的倾诉', 24, INK, 'middle', 'bold'))
    L.push(text(500, 210, '予心灵慰藉', 24, SUB, 'middle', 'bold'))
    L.push(text(500, 240, '当深夜辗转，焦虑漫上心头，不必一个人默默煎熬。我们静静等候，认真聆听你', 8.5, SUB))
    L.push(text(500, 256, '的情绪，陪你走过所有心绪起伏。', 8.5, SUB))

    // 主行动按钮
    L.push(rect(340, 282, 152, 32, { rx: 16, fill: '#ffffff', stroke: SUB, sw: 1.4 }))
    L.push(text(416, 298, '敞开心扉，邂逅陪伴', 8.5, INK))
    L.push(rect(504, 282, 152, 32, { rx: 16, fill: FILL, stroke: BORDER }))
    L.push(text(580, 298, '留存心绪，疏解情绪', 8.5, SUB))

    // 页脚
    L.push(`<line x1="40" y1="378" x2="960" y2="378" stroke="${LINE}" stroke-width="1"/>`)
    L.push(text(44, 398, '心理健康 AI 顾问 · 2026', 7.5, MUTED, 'start'))
    L.push(text(956, 398, '陪伴每一个需要温暖的瞬间', 7.5, MUTED, 'end'))

    // 说明
    L.push(text(W / 2, 458, '说明：顶部为系统标识、胶囊式导航（首页、AI 陪伴对话、心绪洞察、心理新知）与用户下拉入口；', 9.5, '#64748b'))
    L.push(text(W / 2, 476, '中部主视觉区占满一屏，承载标语、说明文案与两个主行动按钮，底部为页脚信息', 9.5, '#64748b'))
    L.push('</svg>')
    return L.join('\n')
}

// ==================== 图 4.11 后台界面布局原型图 ====================
function backWireframe() {
    const W = 1000, H = 578
    const L = [head(W, H)]
    L.push(text(W / 2, 16, '后台界面布局原型图', 15, INK, 'middle', 'bold'))

    // 外框
    L.push(rect(20, 30, 960, 482, { rx: 10, fill: '#fcfcfd', stroke: BORDER, sw: 1.5 }))

    // 侧边栏（仅左侧圆角，右侧与内容区齐平）
    L.push(`<path d="M 30 30 H 200 V 512 H 30 A 10 10 0 0 1 20 502 V 40 A 10 10 0 0 1 30 30 Z" fill="${FILL}" stroke="${BORDER}" stroke-width="1.5"/>`)
    L.push(`<line x1="200" y1="30" x2="200" y2="512" stroke="${BORDER}" stroke-width="1"/>`)
    L.push(`<circle cx="50" cy="60" r="14" fill="#ffffff" stroke="${MUTED}"/>`)
    L.push(rect(43, 53, 14, 12, { rx: 3, fill: '#cbd5e1' }))
    L.push(text(74, 54, '心理健康顾问', 9.5, INK, 'start', 'bold'))
    L.push(text(74, 68, '管理后台', 7, MUTED, 'start'))

    const items = ['统计分析', '个人中心', '心理新知', '心绪存档', '心绪洞察']
    items.forEach((name, i) => {
        const y = 96 + i * 42
        if (i === 0) {
            L.push(rect(34, y, 152, 32, { rx: 8, fill: '#e8ebf0', stroke: BORDER }))
            L.push(rect(34, y + 8, 3, 16, { rx: 1.5, fill: SUB }))
            L.push(rect(48, y + 11, 10, 10, { rx: 2, fill: SUB }))
            L.push(text(68, y + 16, name, 9.5, INK, 'start', 'bold'))
        } else {
            L.push(rect(48, y + 11, 10, 10, { rx: 2, fill: '#cbd5e1' }))
            L.push(text(68, y + 16, name, 9.5, SUB, 'start'))
        }
    })

    // 顶部工具条
    L.push(rect(200, 30, 780, 52, { rx: 0, fill: '#ffffff', stroke: LINE }))
    L.push(`<line x1="220" y1="50" x2="236" y2="50" stroke="${SUB}" stroke-width="1.6"/>`)
    L.push(`<line x1="220" y1="56" x2="236" y2="56" stroke="${SUB}" stroke-width="1.6"/>`)
    L.push(`<line x1="220" y1="62" x2="236" y2="62" stroke="${SUB}" stroke-width="1.6"/>`)
    L.push(text(252, 56, '统计分析', 11, INK, 'start', 'bold'))
    L.push(`<circle cx="900" cy="56" r="12" fill="${FILL}" stroke="${MUTED}"/>`)
    L.push(text(918, 56, 'admin', 8.5, SUB, 'start'))
    L.push(text(958, 56, '⌄', 8, MUTED))

    // 趋势卡片
    L.push(rect(216, 96, 748, 196, { rx: 8, fill: '#ffffff', stroke: LINE }))
    L.push(rect(232, 112, 3, 12, { rx: 1.5, fill: SUB }))
    L.push(text(243, 118, '用户活跃度趋势', 9.5, INK, 'start', 'bold'))

    const legend = [
        { name: '活跃用户', x: 424 },
        { name: '新增用户', x: 522 },
        { name: '日记用户', x: 620 },
        { name: '咨询用户', x: 718 }
    ]
    legend.forEach(lg => {
        L.push(`<circle cx="${lg.x}" cy="142" r="3.5" fill="#ffffff" stroke="${MUTED}" stroke-width="1.3"/>`)
        L.push(text(lg.x + 9, 142, lg.name, 8, SUB, 'start'))
    })

    for (let i = 0; i <= 5; i++) {
        const y = 164 + i * 20
        L.push(`<line x1="278" y1="${y}" x2="924" y2="${y}" stroke="${LINE}" stroke-width="1"/>`)
        L.push(text(264, y, (1 - i * 0.2).toFixed(1).replace('.0', ''), 7, MUTED, 'end'))
    }
    const dates = ['12-09', '12-10', '12-11', '12-12', '12-13', '12-14', '12-15']
    dates.forEach((d, i) => {
        L.push(text(310 + i * 100, 276, d, 7, MUTED))
    })
    L.push(`<polyline points="310,250 410,247 510,246 610,249 710,245 810,247 880,246" fill="none" stroke="${SUB}" stroke-width="1.2"/>`)
    L.push(`<polyline points="310,266 410,265 510,266 610,264 710,265 810,266 880,265" fill="none" stroke="${MUTED}" stroke-width="1.2" stroke-dasharray="4 3"/>`)
    L.push(rect(944, 134, 4, 130, { rx: 2, fill: '#e2e8f0' }))

    // 指标卡 2×2
    const cards = [
        { x: 216, y: 306, label: '总用户数', value: '61', sub: '活跃用户：61' },
        { x: 596, y: 306, label: '情绪日志', value: '113', sub: '今日新增：0' },
        { x: 216, y: 404, label: '咨询会话', value: '111', sub: '今日新增：0' },
        { x: 596, y: 404, label: '平均情绪', value: '7.4/10', sub: '情绪健康指数' }
    ]
    cards.forEach(c => {
        L.push(rect(c.x, c.y, 368, 86, { rx: 8, fill: '#ffffff', stroke: BORDER }))
        L.push(`<circle cx="${c.x + 42}" cy="${c.y + 43}" r="18" fill="${FILL}" stroke="${MUTED}"/>`)
        L.push(rect(c.x + 35, c.y + 36, 14, 14, { rx: 4, fill: '#cbd5e1' }))
        L.push(text(c.x + 72, c.y + 26, c.label, 8, SUB, 'start'))
        L.push(text(c.x + 72, c.y + 48, c.value, 16, INK, 'start', 'bold'))
        L.push(text(c.x + 72, c.y + 68, c.sub, 7.5, MUTED, 'start'))
    })

    // 说明
    L.push(text(W / 2, 540, '说明：左侧为固定侧边栏（统计分析、个人中心、心理新知、心绪存档、心绪洞察），当前菜单高亮；', 9.5, '#64748b'))
    L.push(text(W / 2, 558, '顶部工具条含折叠按钮、页面标题与管理员信息；右侧内容区为趋势卡片与四张指标卡', 9.5, '#64748b'))
    L.push('</svg>')
    return L.join('\n')
}

fs.writeFileSync(path.join(OUT, 'fig4-10.svg'), frontWireframe(), 'utf8')
fs.writeFileSync(path.join(OUT, 'fig4-11.svg'), backWireframe(), 'utf8')
console.log('界面原型图已更新（前台按一屏高度重绘）')

