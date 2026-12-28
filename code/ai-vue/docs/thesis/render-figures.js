// 把 assets 下所有 SVG 渲染为 PNG（供 Word 插入）
const fs = require('fs')
const path = require('path')
const { Resvg } = require('@resvg/resvg-js')

const DIR = path.join(__dirname, 'assets')
const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.svg'))

files.forEach((file) => {
    const name = file.replace(/\.svg$/, '')
    const svg = fs.readFileSync(path.join(DIR, file), 'utf8')
    const resvg = new Resvg(svg, {
        fitTo: { mode: 'width', value: 1800 },
        font: { loadSystemFonts: true, defaultFontFamily: 'Microsoft YaHei' },
        background: '#ffffff'
    })
    const png = resvg.render().asPng()
    fs.writeFileSync(path.join(DIR, name + '.png'), png)
    console.log(name + '.png 已生成（' + Math.round(png.length / 1024) + ' KB）')
})