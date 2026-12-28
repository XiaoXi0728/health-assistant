// 毕业论文文档生成入口：合并各章内容并输出 docx
const fs = require('fs')
const path = require('path')
const {
    Document, Packer, Paragraph, TextRun, Footer, PageNumber, AlignmentType
} = require('docx')
const { FONT_SONG, FONT_HEI } = require('./lib')
const front = require('./chapters/00-front')
const chapter1 = require('./chapters/01-intro')
const chapter2 = require('./chapters/02-tech')
const chapter3 = require('./chapters/03-requirements')
const chapter4 = require('./chapters/04-design')
const chapter4b = require('./chapters/04b-database')
const chapter5 = require('./chapters/05-implementation')
const chapter6 = require('./chapters/06-testing')
const chapter7 = require('./chapters/07-conclusion')

const OUTPUT = path.join(__dirname, 'out', '曾涛-基于Vue+SpringBoot框架的心理健康顾问系统设计与实现.docx')

const children = [
    ...front.cover(),
    ...front.abstractCN(),
    ...front.abstractEN(),
    ...front.tocPlaceholder(),
    ...chapter1(),
    ...chapter2(),
    ...chapter3(),
    ...chapter4(),
    ...chapter4b(),
    ...chapter5(),
    ...chapter6(),
    ...chapter7()
]

const doc = new Document({
    styles: {
        default: {
            document: {
                run: { font: FONT_SONG, size: 24 },
                paragraph: { spacing: { line: 360, lineRule: 'auto' } }
            }
        },
        paragraphStyles: [
            {
                id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
                run: { size: 32, bold: true, font: FONT_HEI, color: '000000' },
                paragraph: { spacing: { before: 240, after: 240 }, outlineLevel: 0, keepNext: false, keepLines: false }
            },
            {
                id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
                run: { size: 28, bold: true, font: FONT_HEI, color: '000000' },
                paragraph: { spacing: { before: 180, after: 120 }, outlineLevel: 1, keepNext: false, keepLines: false }
            },
            {
                id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true,
                run: { size: 24, bold: true, font: FONT_HEI, color: '000000' },
                paragraph: { spacing: { before: 120, after: 60 }, outlineLevel: 2, keepNext: false, keepLines: false }
            }
        ]
    },
    sections: [{
        properties: {
            page: {
                size: { width: 11906, height: 16838 },
                margin: { top: 1440, right: 1304, bottom: 1440, left: 1418 }
            }
        },
        footers: {
            default: new Footer({
                children: [new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT_SONG, size: 21 })]
                })]
            })
        },
        children
    }]
})

fs.mkdirSync(path.dirname(OUTPUT), { recursive: true })
Packer.toBuffer(doc).then((buffer) => {
    fs.writeFileSync(OUTPUT, buffer)
    console.log('已生成：' + OUTPUT)
})