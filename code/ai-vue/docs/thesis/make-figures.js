// 生成第 3 章图表：业务流程图、两张用例图（SVG）
const fs = require('fs')
const path = require('path')

const OUT = path.join(__dirname, 'assets')
fs.mkdirSync(OUT, { recursive: true })

const FONT = "'Microsoft YaHei','SimHei',sans-serif"
const INK = '#1e293b'
const PRIMARY = '#4f46e5'
const LIGHT = '#eef2ff'
const BORDER = '#94a3b8'

const head = (w, h) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs>
  <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
    <path d="M 0 0 L 10 5 L 0 10 z" fill="${PRIMARY}"/>
  </marker>
</defs>
<rect width="100%" height="100%" fill="#ffffff"/>`

const text = (x, y, s, size = 13, fill = INK, anchor = 'middle', weight = 'normal') =>
    `<text x="${x}" y="${y}" font-family="${FONT}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" dominant-baseline="middle" font-weight="${weight}">${s}</text>`

const rect = (x, y, w, h, label, { rx = 6, fill = '#ffffff', stroke = PRIMARY, size = 13, dash = '' } = {}) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="1.5" ${dash ? `stroke-dasharray="${dash}"` : ''}/>` +
    text(x + w / 2, y + h / 2, label, size)

const pill = (cx, cy, w, h, label) =>
    rect(cx - w / 2, cy - h / 2, w, h, label, { rx: h / 2, fill: LIGHT })

const line = (x1, y1, x2, y2, dash = '') =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${PRIMARY}" stroke-width="1.5" marker-end="url(#arrow)" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`

const polyline = (d, arrow = true) =>
    `<path d="${d}" fill="none" stroke="${PRIMARY}" stroke-width="1.5" ${arrow ? 'marker-end="url(#arrow)"' : ''}/>`

// ==================== 图 3.1 业务流程图 ====================
function flowChart() {
    const W = 1000, H = 640
    const L = []
    L.push(head(W, H))
    L.push(text(W / 2, 30, '心理健康顾问系统业务流程图', 18, INK, 'middle', 'bold'))

    // 泳道
    L.push(`<rect x="30" y="62" width="580" height="548" rx="10" fill="#fbfbff" stroke="${BORDER}" stroke-dasharray="6 4"/>`)
    L.push(`<rect x="640" y="62" width="330" height="548" rx="10" fill="#fbfbff" stroke="${BORDER}" stroke-dasharray="6 4"/>`)
    L.push(text(320, 50, '普通用户', 14, PRIMARY, 'middle', 'bold'))
    L.push(text(805, 50, '管理员', 14, '#0e7490', 'middle', 'bold'))

    // 左列
    const cx = 320
    L.push(pill(cx, 100, 130, 38, '开始'))
    L.push(rect(cx - 85, 140, 170, 40, '注册 / 登录'))
    L.push(line(cx, 119, cx, 139))
    L.push(rect(cx - 85, 200, 170, 40, '进入前台首页'))
    L.push(line(cx, 180, cx, 199))

    // 菱形：选择服务
    L.push(`<polygon points="${cx - 88},290 ${cx},258 ${cx + 88},290 ${cx},322" fill="${LIGHT}" stroke="${PRIMARY}" stroke-width="1.5"/>`)
    L.push(text(cx, 290, '选择服务', 13))
    L.push(line(cx, 240, cx, 257))

    // 三个功能
    const boxes = [
        { x: 75, label: 'AI 心理对话' },
        { x: 235, label: '记录情绪日记' },
        { x: 395, label: '浏览与收藏文章' }
    ]
    boxes.forEach(b => {
        L.push(rect(b.x, 348, 150, 44, b.label, { size: 12 }))
    })
    L.push(polyline(`M ${cx} 322 L ${cx} 336`))
    L.push(polyline(`M 150 336 L 470 336`, false))
    boxes.forEach(b => {
        L.push(line(b.x + 75, 336, b.x + 75, 347))
    })

    // 汇合
    L.push(polyline(`M 150 392 L 150 406`, false))
    L.push(polyline(`M 470 392 L 470 406`, false))
    L.push(polyline(`M 150 406 L 470 406`, false))
    L.push(rect(cx - 95, 416, 190, 44, '情绪分析写入会话', { size: 12 }))
    L.push(line(cx, 406, cx, 415))

    L.push(rect(cx - 95, 486, 190, 44, '个人中心查看记录', { size: 12 }))
    L.push(line(cx, 460, cx, 485))
    L.push(pill(cx, 566, 130, 38, '结束'))
    L.push(line(cx, 530, cx, 546))

    // 右列
    const rx = 805
    L.push(pill(rx, 100, 130, 38, '开始'))
    L.push(rect(rx - 90, 140, 180, 40, '管理员登录'))
    L.push(line(rx, 119, rx, 139))
    L.push(rect(rx - 90, 200, 180, 40, '进入后台首页'))
    L.push(line(rx, 180, rx, 199))
    L.push(rect(rx - 90, 272, 180, 40, '文章与分类管理'))
    L.push(line(rx, 240, rx, 271))
    L.push(rect(rx - 90, 332, 180, 40, '会话与日记监管'))
    L.push(line(rx, 312, rx, 331))
    L.push(rect(rx - 90, 392, 180, 40, '数据统计查看'))
    L.push(line(rx, 372, rx, 391))
    L.push(pill(rx, 472, 130, 38, '结束'))
    L.push(line(rx, 432, rx, 452))

    // 数据回流虚线
    L.push(`<path d="M 470 438 L 640 438" fill="none" stroke="#0e7490" stroke-width="1.2" stroke-dasharray="5 4" marker-end="url(#arrow)"/>`)
    L.push(text(556, 428, '业务数据', 11, '#0e7490'))

    L.push('</svg>')
    return L.join('\n')
}

// ==================== 用例图通用 ====================
function actor(x, y, label) {
    const parts = []
    parts.push(`<circle cx="${x}" cy="${y - 28}" r="12" fill="#ffffff" stroke="${INK}" stroke-width="1.5"/>`)
    parts.push(`<line x1="${x}" y1="${y - 16}" x2="${x}" y2="${y + 14}" stroke="${INK}" stroke-width="1.5"/>`)
    parts.push(`<line x1="${x - 20}" y1="${y - 4}" x2="${x + 20}" y2="${y - 4}" stroke="${INK}" stroke-width="1.5"/>`)
    parts.push(`<line x1="${x}" y1="${y + 14}" x2="${x - 16}" y2="${y + 40}" stroke="${INK}" stroke-width="1.5"/>`)
    parts.push(`<line x1="${x}" y1="${y + 14}" x2="${x + 16}" y2="${y + 40}" stroke="${INK}" stroke-width="1.5"/>`)
    parts.push(text(x, y + 56, label, 14, INK, 'middle', 'bold'))
    return parts.join('\n')
}

function useCaseDiagram({ title, cases, width, height, actorLabel, boundaryTop, boundaryHeight }) {
    const W = width, H = height
    const L = []
    L.push(head(W, H))
    L.push(text(W / 2, 26, title, 16, INK, 'middle', 'bold'))

    const bx = 300, bw = 390
    L.push(`<rect x="${bx}" y="${boundaryTop}" width="${bw}" height="${boundaryHeight}" rx="10" fill="#fcfcff" stroke="${BORDER}" stroke-width="1.5" stroke-dasharray="8 5"/>`)
    L.push(text(bx + bw / 2, boundaryTop + 22, '心理健康顾问系统', 13, '#64748b', 'middle', 'bold'))

    const ax = 150, ay = boundaryTop + boundaryHeight / 2 - 10
    L.push(actor(ax, ay, actorLabel))

    const ecx = bx + bw / 2 + 10
    cases.forEach((c, i) => {
        const ecy = boundaryTop + 66 + i * 54
        L.push(`<ellipse cx="${ecx}" cy="${ecy}" rx="122" ry="21" fill="${LIGHT}" stroke="${PRIMARY}" stroke-width="1.5"/>`)
        L.push(text(ecx, ecy, c, 12.5))
        L.push(`<line x1="${ax + 22}" y1="${ay - 4}" x2="${ecx - 120}" y2="${ecy}" stroke="${BORDER}" stroke-width="1.2"/>`)
    })

    L.push('</svg>')
    return L.join('\n')
}

const userCases = [
    '注册 / 登录',
    'AI 心理对话',
    '查看情绪分析',
    '记录情绪日记',
    '浏览科普文章',
    '收藏文章',
    '查看历史对话',
    '维护个人信息',
    '修改密码'
]

const adminCases = [
    '维护文章分类',
    '管理科普文章',
    '查看会话记录',
    '管理情绪日记',
    '查看数据统计',
    '维护个人信息'
]

fs.writeFileSync(path.join(OUT, 'fig3-1.svg'), flowChart(), 'utf8')
fs.writeFileSync(path.join(OUT, 'fig3-2.svg'), useCaseDiagram({
    title: '普通用户角色用例图', cases: userCases, width: 900, height: 618,
    actorLabel: '普通用户', boundaryTop: 46, boundaryHeight: 548
}), 'utf8')
fs.writeFileSync(path.join(OUT, 'fig3-3.svg'), useCaseDiagram({
    title: '管理员角色用例图', cases: adminCases, width: 900, height: 448,
    actorLabel: '管理员', boundaryTop: 46, boundaryHeight: 378
}), 'utf8')

console.log('SVG 已生成')

