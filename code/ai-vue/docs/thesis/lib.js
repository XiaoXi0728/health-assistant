// 论文排版公共方法：正文段落、三级标题、图表题注、三线表
const {
    Paragraph, TextRun, Table, TableRow, TableCell,
    AlignmentType, BorderStyle, WidthType, VerticalAlign, PageBreak, HeadingLevel, ShadingType, ImageRun
} = require('docx')
const fs = require('fs')
const nodePath = require('path')

// 正文：宋体小四（12pt），行距 1.5 倍，首行缩进 2 字符
const FONT_SONG = { ascii: 'Times New Roman', hAnsi: 'Times New Roman', eastAsia: '宋体' }
const FONT_HEI = { ascii: 'Arial', hAnsi: 'Arial', eastAsia: '黑体' }

const SIZE_SAN = 32 // 三号 16pt
const SIZE_SI = 28 // 四号 14pt
const SIZE_XIAOSI = 24 // 小四 12pt
const SIZE_WU = 21 // 五号 10.5pt

// 正文段落
function body(text, opts = {}) {
    return new Paragraph({
        alignment: opts.align,
        spacing: { line: 360, lineRule: 'auto', before: opts.before || 0, after: opts.after || 0 },
        indent: opts.noIndent ? undefined : { firstLine: 480 },
        children: [new TextRun({ text, font: FONT_SONG, size: SIZE_XIAOSI })]
    })
}

// 多段落：传入字符串数组
function bodies(list) {
    return list.map((t) => body(t))
}

// 一级标题：黑体三号居中（章标题）
function h1(text) {
    return new Paragraph({
        heading: HeadingLevel.HEADING_1,
        alignment: AlignmentType.CENTER,
        spacing: { line: 360, lineRule: 'auto', before: 240, after: 240 },
        children: [new TextRun({ text, font: FONT_HEI, size: SIZE_SAN })]
    })
}

// 二级标题：黑体四号左对齐
function h2(text) {
    return new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { line: 360, lineRule: 'auto', before: 180, after: 120 },
        children: [new TextRun({ text, font: FONT_HEI, size: SIZE_SI })]
    })
}

// 三级标题：黑体小四左对齐
function h3(text) {
    return new Paragraph({
        heading: HeadingLevel.HEADING_3,
        spacing: { line: 360, lineRule: 'auto', before: 120, after: 60 },
        children: [new TextRun({ text, font: FONT_HEI, size: SIZE_XIAOSI })]
    })
}

// 图题、表题：宋体五号居中
function caption(text) {
    return new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { line: 300, lineRule: 'auto', before: 60, after: 120 },
        children: [new TextRun({ text, font: FONT_SONG, size: SIZE_WU })]
    })
}

// 插图：按指定宽度等比缩放（PNG 尺寸从 IHDR 读取）
function figure(fileName, widthPx = 600) {
    const file = nodePath.join(__dirname, 'assets', fileName)
    const data = fs.readFileSync(file)
    const imgW = data.readUInt32BE(16)
    const imgH = data.readUInt32BE(20)
    const height = Math.round(imgH * widthPx / imgW)
    return new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { line: 240, lineRule: 'auto', before: 120, after: 0 },
        children: [new ImageRun({
            type: 'png',
            data,
            transformation: { width: widthPx, height },
            altText: { title: fileName, description: fileName, name: fileName }
        })]
    })
}

// 图片占位：虚线提示（拿到截图后替换为 ImageRun）
function figurePlaceholder(label) {
    return new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { line: 360, lineRule: 'auto', before: 120, after: 0 },
        children: [new TextRun({ text: `［此处插入${label}］`, font: FONT_SONG, size: SIZE_WU, color: '808080' })]
    })
}

const NONE = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }
const LINE_THICK = { style: BorderStyle.SINGLE, size: 12, color: '000000' }
const LINE_THIN = { style: BorderStyle.SINGLE, size: 6, color: '000000' }

// 三线表：headers 表头数组，rows 二维数组，widths 各列宽度（DXA，合计为内容宽度）
function threeLineTable(headers, rows, widths) {
    const cellPara = (text, bold) => new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { line: 240, lineRule: 'auto', before: 40, after: 40 },
        children: [new TextRun({ text: String(text), font: FONT_SONG, size: SIZE_WU, bold: !!bold })]
    })

    const headerRow = new TableRow({
        tableHeader: true,
        cantSplit: true,
        children: headers.map((h, i) => new TableCell({
            width: { size: widths[i], type: WidthType.DXA },
            verticalAlign: VerticalAlign.CENTER,
            borders: { top: LINE_THICK, bottom: LINE_THIN, left: NONE, right: NONE },
            margins: { top: 60, bottom: 60, left: 80, right: 80 },
            children: [cellPara(h, true)]
        }))
    })

    const bodyRows = rows.map((row, rowIndex) => new TableRow({
        cantSplit: true,
        children: row.map((cell, i) => new TableCell({
            width: { size: widths[i], type: WidthType.DXA },
            verticalAlign: VerticalAlign.CENTER,
            borders: {
                top: NONE,
                bottom: rowIndex === rows.length - 1 ? LINE_THICK : NONE,
                left: NONE,
                right: NONE
            },
            margins: { top: 60, bottom: 60, left: 80, right: 80 },
            children: [cellPara(cell, false)]
        }))
    }))

    return new Table({
        width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA },
        columnWidths: widths,
        borders: {
            top: NONE, bottom: NONE, left: NONE, right: NONE,
            insideHorizontal: NONE, insideVertical: NONE
        },
        rows: [headerRow, ...bodyRows]
    })
}

function pageBreak() {
    return new Paragraph({ children: [new PageBreak()] })
}

// 代码块：等宽字体、五号、单倍行距、浅灰底纹
function codeBlock(lines) {
    return lines.map((line, idx) => new Paragraph({
        spacing: {
            line: 240, lineRule: 'auto',
            before: idx === 0 ? 60 : 0,
            after: idx === lines.length - 1 ? 120 : 0
        },
        indent: { left: 240 },
        shading: { fill: 'F5F5F5', type: ShadingType.CLEAR },
        children: [new TextRun({
            text: line.length === 0 ? ' ' : line,
            font: { ascii: 'Consolas', hAnsi: 'Consolas', eastAsia: '宋体' },
            size: 18
        })]
    }))
}

// 空行
function blank(count = 1) {
    const list = []
    for (let i = 0; i < count; i++) {
        list.push(new Paragraph({ spacing: { line: 360, lineRule: 'auto' }, children: [new TextRun({ text: '', size: SIZE_XIAOSI })] }))
    }
    return list
}

module.exports = {
    FONT_SONG, FONT_HEI, SIZE_SAN, SIZE_SI, SIZE_XIAOSI, SIZE_WU,
    body, bodies, h1, h2, h3, caption, figurePlaceholder, threeLineTable, pageBreak, blank, codeBlock, figure
}