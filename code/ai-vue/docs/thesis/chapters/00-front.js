// 封面、摘要、Abstract、目录占位
const { Paragraph, TextRun, AlignmentType, Table, TableRow, TableCell, WidthType, BorderStyle, VerticalAlign } = require('docx')
const { FONT_SONG, FONT_HEI, SIZE_SAN, SIZE_SI, SIZE_XIAOSI, SIZE_WU, body, bodies, h1, blank, pageBreak, caption } = require('../lib')

const TITLE_LINE_1 = '基于 Vue+SpringBoot 框架的'
const TITLE_LINE_2 = '心理健康顾问系统设计与实现'

function centerTitle(text, size, font, spaceBefore = 0) {
    return new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { line: 360, lineRule: 'auto', before: spaceBefore, after: 120 },
        children: [new TextRun({ text, font, size })]
    })
}

// 封面信息表（无边框两列）
function infoTable() {
    const rows = [
        ['学    院', '人工智能与计算机学院'],
        ['专    业', '计算机科学与技术'],
        ['班    级', '23 计科 1 班'],
        ['学生姓名', '曾   涛'],
        ['学    号', '239980340'],
        ['指导教师', '冯明建  讲师']
    ]
    const NONE = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }
    return new Table({
        width: { size: 6400, type: WidthType.DXA },
        columnWidths: [2200, 4200],
        borders: { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE },
        rows: rows.map(([k, v]) => new TableRow({
            children: [
                new TableCell({
                    width: { size: 2200, type: WidthType.DXA },
                    borders: { top: NONE, bottom: { style: BorderStyle.SINGLE, size: 6, color: '000000' }, left: NONE, right: NONE },
                    verticalAlign: VerticalAlign.CENTER,
                    margins: { top: 100, bottom: 100, left: 60, right: 60 },
                    children: [new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: k, font: FONT_SONG, size: SIZE_XIAOSI })]
                    })]
                }),
                new TableCell({
                    width: { size: 4200, type: WidthType.DXA },
                    borders: { top: NONE, bottom: { style: BorderStyle.SINGLE, size: 6, color: '000000' }, left: NONE, right: NONE },
                    verticalAlign: VerticalAlign.CENTER,
                    margins: { top: 100, bottom: 100, left: 60, right: 60 },
                    children: [new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: v, font: FONT_SONG, size: SIZE_XIAOSI })]
                    })]
                })
            ]
        }))
    })
}

function cover() {
    return [
        ...blank(2),
        centerTitle('重庆工程学院', SIZE_SAN, FONT_HEI, 240),
        centerTitle('本科毕业设计（论文）', SIZE_SI, FONT_HEI),
        ...blank(3),
        centerTitle(TITLE_LINE_1, 44, FONT_HEI, 240),
        centerTitle(TITLE_LINE_2, 44, FONT_HEI),
        ...blank(3),
        new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { line: 360, lineRule: 'auto' },
            children: [new TextRun({ text: '', size: SIZE_XIAOSI })]
        }),
        new Paragraph({ alignment: AlignmentType.CENTER, children: [infoTable()] }),
        ...blank(4),
        centerTitle('2027 年 5 月', SIZE_SI, FONT_SONG),
        pageBreak()
    ]
}

function abstractCN() {
    return [
        new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { line: 360, lineRule: 'auto', before: 120, after: 180 },
            children: [new TextRun({ text: '摘    要', font: FONT_HEI, size: SIZE_SAN })]
        }),
        ...bodies([
            '近年来，情绪困扰、焦虑体验与睡眠问题在大学生及青年群体中愈发普遍，而线下心理咨询受咨询师数量、预约周期、单次费用以及病耻感等因素制约，能够覆盖的人群规模相对有限。线上心理健康服务打破了时间与空间上的限制，用户可以随时获取心理科普知识、记录情绪变化、接受初步的情绪疏导，已经成为线下心理服务的重要补充。但现有心理类平台大多停留在资讯展示层面，缺少能够持续对话的智能疏导、长期的情绪数据追踪以及后台内容管控能力，难以形成完整的自助服务闭环。',
            '本文围绕上述问题，设计并实现了一套基于 Vue+SpringBoot 框架的心理健康顾问系统。系统采用前后端分离的 B/S 结构，后端以 Spring Boot 3.5.9 为核心框架，结合 Spring Security 与 JWT 实现登录认证与基于用户类型的接口访问控制；引入 Spring AI 对接大语言模型，借助 SSE 技术实现 AI 心理对话的流式输出；同时调用情绪分析模型对用户发言进行结构化识别，输出情绪标签、情绪评分、正负属性与四级风险等级，在对话过程中完成情绪感知与高风险提示。前端基于 Vue 3、Element Plus 与 ECharts 构建交互界面，通过 fetch-event-source 接收流式数据实现逐字渲染效果。数据持久化采用 MySQL，依据第三范式设计了用户、咨询会话、咨询消息、情绪日记、AI 分析任务、文章分类、科普文章、用户收藏与文件信息共 9 张数据表。',
            '系统完成了 AI 心理对话、情绪感知与风险预警、心理科普文章管理与收藏、情绪日记记录、数据统计可视化、个人中心以及账号认证与访问控制等功能模块，覆盖普通用户自助服务与管理员后台管控两条业务主线。功能测试与接口测试结果表明，各模块运行稳定，流式对话响应及时，统计图表数据准确，能够满足线上心理健康自助服务的基础业务需要；同时，本课题也为大语言模型能力在 Java Web 系统中的工程化落地提供了一套可复用的实现思路。'
        ]),
        ...blank(1),
        new Paragraph({
            spacing: { line: 360, lineRule: 'auto' },
            children: [
                new TextRun({ text: '关键词：', font: FONT_HEI, size: SIZE_XIAOSI }),
                new TextRun({ text: '心理健康顾问；SpringBoot；Vue；大语言模型；SSE', font: FONT_SONG, size: SIZE_XIAOSI })
            ]
        }),
        pageBreak()
    ]
}

function abstractEN() {
    return [
        new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { line: 360, lineRule: 'auto', before: 120, after: 180 },
            children: [new TextRun({ text: 'Abstract', font: FONT_HEI, size: SIZE_SAN })]
        }),
        new Paragraph({
            spacing: { line: 360, lineRule: 'auto' },
            indent: { firstLine: 480 },
            children: [new TextRun({
                text: 'In recent years, emotional distress, anxiety and sleep problems have become increasingly common among college students and young people. Constrained by the number of counselors, long appointment queues, relatively high fees and the stigma attached to seeking help, offline psychological counseling can only reach a limited population. Online mental health services remove the limits of time and space, allowing users to read psychological knowledge, record their emotional states and receive preliminary emotional support at any time, and have therefore become an important supplement to offline services. However, most existing mental health platforms remain at the level of information display. They lack continuous intelligent conversation, long-term emotional data tracking and content supervision in the background, so a complete self-service loop can hardly be formed.',
                font: FONT_SONG, size: SIZE_XIAOSI
            })]
        }),
        new Paragraph({
            spacing: { line: 360, lineRule: 'auto' },
            indent: { firstLine: 480 },
            children: [new TextRun({
                text: 'To address these problems, this paper designs and implements a mental health advisor system based on the Vue and SpringBoot framework. The system adopts a front-end and back-end separated B/S architecture. The back end is built on Spring Boot 3.5.9, and Spring Security together with JWT is used for login authentication and interface access control based on user type. Spring AI is introduced to connect with a large language model, and SSE technology is used to realize streaming output of AI psychological conversation. Meanwhile, an emotion analysis model is invoked to structurally identify user utterances and output emotion labels, emotion scores, positive or negative attributes and a four-level risk grade, so that emotion perception and high-risk warnings can be accomplished during the conversation. The front end is built with Vue 3, Element Plus and ECharts, and fetch-event-source is used to receive streaming data and render it character by character. MySQL is used for data persistence, and nine tables, including user, consultation session, consultation message, emotion diary, AI analysis task, article category, knowledge article, user favorite and file information, are designed according to the third normal form.',
                font: FONT_SONG, size: SIZE_XIAOSI
            })]
        }),
        new Paragraph({
            spacing: { line: 360, lineRule: 'auto' },
            indent: { firstLine: 480 },
            children: [new TextRun({
                text: 'The system implements AI psychological conversation, emotion perception and risk warning, knowledge article management and collection, emotion diary, statistical visualization, personal center, and account authentication and access control. Both the self-service line for ordinary users and the management line for administrators are covered. Functional and interface test results show that all modules run stably, streaming conversation responds promptly and statistical charts are accurate, which meets the basic business requirements of online mental health self-service. The work also provides a reusable implementation approach for the engineering application of large language models in Java Web systems.',
                font: FONT_SONG, size: SIZE_XIAOSI
            })]
        }),
        ...blank(1),
        new Paragraph({
            spacing: { line: 360, lineRule: 'auto' },
            children: [
                new TextRun({ text: 'Keywords: ', font: FONT_HEI, size: SIZE_XIAOSI }),
                new TextRun({ text: 'Mental Health Advisor; SpringBoot; Vue; Large Language Model; SSE', font: FONT_SONG, size: SIZE_XIAOSI })
            ]
        }),
        pageBreak()
    ]
}

function tocPlaceholder() {
    return [
        new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { line: 360, lineRule: 'auto', before: 120, after: 240 },
            children: [new TextRun({ text: '目    录', font: FONT_HEI, size: SIZE_SAN })]
        }),
        body('（本页目录请在本机 Word 中通过“引用—目录—自动目录”生成并更新域，正文样式已按标题 1/2/3 分级设置。）', { noIndent: true }),
        pageBreak()
    ]
}

module.exports = { cover, abstractCN, abstractEN, tocPlaceholder }