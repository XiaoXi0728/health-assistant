// 生成《毕业论文后续工作清单》Word 文件到桌面
const fs = require('fs')
const path = require('path')
const {
    Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
    AlignmentType, BorderStyle, WidthType, VerticalAlign, HeadingLevel, ShadingType
} = require('docx')

const FONT_SONG = '宋体'
const FONT_HEI = '黑体'
const PRIMARY = '4F46E5'

const H = (text, size = 28, spacingBefore = 240) => new Paragraph({
    spacing: { before: spacingBefore, after: 120, line: 300, lineRule: 'auto' },
    children: [new TextRun({ text, font: FONT_HEI, size, bold: true, color: '1F2937' })]
})

const P = (text, opt = {}) => new Paragraph({
    spacing: { line: 320, lineRule: 'auto', before: 0, after: opt.after === undefined ? 80 : opt.after },
    indent: opt.indent === false ? undefined : { left: 480, hanging: 240 },
    children: [new TextRun({
        text,
        font: FONT_SONG,
        size: opt.size || 24,
        bold: !!opt.bold,
        color: opt.color || '111827'
    })]
})

const PLAIN = (text, opt = {}) => new Paragraph({
    spacing: { line: 320, lineRule: 'auto', before: 0, after: opt.after === undefined ? 80 : opt.after },
    indent: opt.indent ? { firstLine: 480 } : undefined,
    children: [new TextRun({ text, font: FONT_SONG, size: opt.size || 24, bold: !!opt.bold, color: opt.color || '111827' })]
})

const cell = (text, opt = {}) => new TableCell({
    width: { size: opt.width || 2000, type: WidthType.DXA },
    verticalAlign: VerticalAlign.CENTER,
    shading: opt.header ? { fill: 'EEF2FF', type: ShadingType.CLEAR } : undefined,
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: [new Paragraph({
        spacing: { line: 260, lineRule: 'auto' },
        alignment: opt.center ? AlignmentType.CENTER : AlignmentType.LEFT,
        children: [new TextRun({
            text,
            font: opt.header ? FONT_HEI : FONT_SONG,
            size: 21,
            bold: !!opt.header,
            color: opt.header ? '3730A3' : '111827'
        })]
    })]
})

const table = (headers, rows, widths) => new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
        top: { style: BorderStyle.SINGLE, size: 6, color: 'CBD5E1' },
        bottom: { style: BorderStyle.SINGLE, size: 6, color: 'CBD5E1' },
        left: { style: BorderStyle.SINGLE, size: 2, color: 'E2E8F0' },
        right: { style: BorderStyle.SINGLE, size: 2, color: 'E2E8F0' },
        insideHorizontal: { style: BorderStyle.SINGLE, size: 2, color: 'E2E8F0' },
        insideVertical: { style: BorderStyle.SINGLE, size: 2, color: 'E2E8F0' }
    },
    rows: [
        new TableRow({
            tableHeader: true,
            children: headers.map((h, i) => cell(h, { header: true, center: true, width: widths[i] }))
        }),
        ...rows.map(r => new TableRow({
            children: r.map((c, i) => cell(c, { width: widths[i], center: i === 0 }))
        }))
    ]
})

const GAP = (h = 120) => new Paragraph({ spacing: { after: h }, children: [] })

const children = [
    new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 200, after: 60 },
        children: [new TextRun({ text: '毕业论文后续工作清单', font: FONT_HEI, size: 40, bold: true })]
    }),
    new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 60 },
        children: [new TextRun({
            text: '基于 Vue+SpringBoot 框架的心理健康顾问系统设计与实现',
            font: FONT_SONG, size: 22, color: '475569'
        })]
    }),
    new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 240 },
        border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: PRIMARY, space: 8 } },
        children: [new TextRun({ text: '曾涛　239980340　2026 年 12 月', font: FONT_SONG, size: 21, color: '64748B' })]
    }),

    PLAIN('论文正文（7 章＋参考文献＋致谢）已完成，14 张图已内嵌。以下按顺序执行，每完成一项在方框内打勾。', { indent: true, after: 160 }),

    // 一
    H('一、整理文件（先做，10 分钟内）'),
    P('□ 1. 关闭 Word，确认最终版本唯一：239980340-曾涛-毕业设计（论文）-新版.docx 为最新；不带“-新版”的旧文件（彩色原型图版本）重命名加“_旧”或删除，避免交稿拿错。'),
    P('□ 2. 把最新 docx 备份到网盘或 U 盘，后面改格式容易误操作。'),

    // 二
    H('二、补第 5 章截图（工作量最大，优先做）'),
    P('□ 3. 先造演示数据：现在后台统计“今日新增”全为 0、趋势线贴底，截图不好看。先登录前台做 3–5 轮对话、写 5–6 条情绪日记、收藏几篇文章，再开始截图。'),
    P('□ 4. 按下列顺序截 9 张图，命名建议 5-1.png ~ 5-9.png。'),
    GAP(60),
    table(
        ['图号', '页面', '截图要点'],
        [
            ['5.1', 'AI 陪伴对话', '完整对话气泡＋右侧情绪面板，最好处于流式输出中'],
            ['5.2', '情绪感知与预警', '风险提示浮卡展开的状态'],
            ['5.3', '情绪日记', '填了一半的表单＋右侧历史列表＋趋势图'],
            ['5.4', '心理新知列表', '卡片网格＋分类筛选条件'],
            ['5.5', '文章详情', '收藏按钮为“已收藏”的高亮状态'],
            ['5.6', '后台文章管理', '表格有数据＋右上角新增按钮'],
            ['5.7', '后台统计分析', '趋势图＋四张渐变指标卡同屏'],
            ['5.8', '个人中心', '含“我的收藏”卡片'],
            ['5.9', '登录页', '表单已填写状态']
        ],
        [900, 2200, 4400]
    ),
    GAP(),
    P('□ 5. 截图规范：浏览器窗口宽 1400–1600px；只截内容区，不带地址栏；关闭调试工具；不出现隐私信息；保存为 PNG。'),
    P('□ 6. 插入文档：选中“［此处插入图 5.x］”整行直接粘贴，右键设置宽度 600px、居中对齐；下方题注行不要删除。'),

    // 三
    H('三、格式收尾（插完截图后做，顺序不能反）'),
    P('□ 7. 生成目录：光标放在“目 录”页 → 引用 → 目录 → 自动目录（显示 3 级标题）。之后每次改正文，右键“更新域→更新整个目录”。'),
    P('□ 8. 页码分节：摘要与目录用罗马数字，正文从第 1 章开始用阿拉伯数字从 1 起，需在第 1 章前插入“分节符（下一页）”。'),
    P('□ 9. 核对封面：学院、专业、班级、姓名、学号、指导教师（冯明建）、日期。这几项错误最容易被退回。'),
    P('□ 10. 核对排版：A4；页边距上下 2.54cm、左 2.5–3.0cm、右 2.3cm；正文宋体小四、1.5 倍行距、首行缩进 2 字符；一级标题黑体三号居中。'),
    P('□ 11. 图表编号自查：全文 14 图 22 表。插入截图后若增减了图，同步修改题注与正文中“如图 X.X 所示”的编号。'),

    // 四
    H('四、检测与提交'),
    P('□ 12. 查重 < 25%、AIGC < 25%。重点改写三处通用表述：2.1 各类技术介绍、4.5.1 界面设计原则、7.2 展望。代码块与表格一般不计入，但不要整段照搬官方文档。'),
    P('□ 13. 附录（视学院要求）：若需附核心代码或建表语句，可从项目生成“建表 SQL＋接口清单”附录。'),
    P('□ 14. 提交前：导出 PDF 逐页检查图片清晰度与表格是否断页；按“学号-姓名-专业-论文题目”命名；查重版通常需删去封面与致谢，按通知执行。'),

    // 五
    H('五、答辩准备'),
    P('□ 15. 演示脚本走一遍：登录 → AI 陪伴对话（展示流式输出）→ 查看情绪面板 → 写情绪日记 → 阅读文章并收藏 → 个人中心看收藏 → 切管理员看统计分析。'),
    P('□ 16. 预判问题，提前准备答法：'),
    GAP(60),
    table(
        ['可能被问到', '答题要点'],
        [
            ['为什么用 JWT 而不用 Session', '前后端分离、服务端无状态、便于横向扩展；令牌含 userId 与 roleType，过滤器中统一校验'],
            ['为什么用 SSE 不用 WebSocket', '对话只需服务端单向推送，SSE 基于普通 HTTP、实现简单、断线可自动重连；实测满足逐字输出需要'],
            ['为什么没有用 Redis', '当前数据量与并发较小，本地查询平均 0.5 秒内；已在第七章展望中作为后续优化，用缓存热点数据与预聚合统计'],
            ['九张表是怎么划分的', '按业务实体划分；收藏表在用户与文章上建联合唯一索引保证幂等，消息表按会话编号建索引避免全表扫描'],
            ['情绪分析结果怎么保证稳定', '提示词限定只输出 JSON；服务端截取花括号内容、逐字段转型并做 0–100 与 0–3 的范围裁剪，缺失字段用默认值补齐'],
            ['性能测试数据怎么来的', 'JMeter 5.6.3 非 GUI 模式，100 线程、爬升 10 秒、持续 5 分钟，只压 8 个读接口，共 132 403 次请求、0 错误，整体平均 222.90 毫秒；后端、MySQL 与压测端同机部署，结果偏保守']
        ],
        [2600, 4900]
    ),
    GAP(),
    P('□ 17. 性能测试已完成：表 6.3 与图 6.1 均为 JMeter 实测数据（132 403 次请求、0 错误）。答辩时可展示桌面“性能测试结果”文件夹中的报告——用浏览器打开 JMeter报告\\index.html 即可看到完整聚合报告与图表；result.jtl 为原始采样数据，plan.jmx 为测试计划。'),

    // 六
    H('六、最容易出错的三个点'),
    P('① 目录页码与正文不符——目录必须放在最后生成，改完正文要更新整个目录。'),
    P('② 截图里数据为空——统计页全 0 会让“数据可视化”显得没实现，务必先造数据再截图。'),
    P('③ 拿错文件版本——桌面同时存在两个 docx 时，先清理再提交。'),
    GAP(160),
    PLAIN('说明：清单中第 7、8 项（目录与分节页码）做完后建议通读一遍 PDF 终稿；如需要生成附录或改写第 2 章段落，可随时提出。', { indent: true, size: 21, color: '64748B' })
]

const doc = new Document({
    styles: { default: { document: { run: { font: FONT_SONG, size: 24 } } } },
    sections: [{
        properties: {
            page: {
                margin: { top: 1440, bottom: 1440, left: 1440, right: 1247 }
            }
        },
        children
    }]
})

const outPath = path.join('C:\\Users\\xiaox\\Desktop', '毕业论文后续工作清单.docx')
Packer.toBuffer(doc).then((buf) => {
    fs.writeFileSync(outPath, buf)
    console.log('已生成：' + outPath + '（' + Math.round(buf.length / 1024) + ' KB）')
})