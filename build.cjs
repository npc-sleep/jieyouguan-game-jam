const fs = require('node:fs')
const path = require('node:path')
const esbuild = require('esbuild')
const metadata = require('./game/voices.json')

async function build() {
  const game = path.join(__dirname, 'game')
  const local = path.join(game, 'voices.local.json')
  const voiced = process.argv.includes('--voices')
  const plugins = []
  if (voiced) {
    const recordings = JSON.parse(fs.readFileSync(local, 'utf8'))
    if (recordings.length !== metadata.length || !metadata.every((row, i) =>
      recordings[i]?.id === row.id && recordings[i]?.duration === row.duration &&
      typeof recordings[i]?.wav === 'string' && recordings[i].wav.length > 0)) {
      throw new Error('voices.local.json must contain the matching 45 finalized recordings.')
    }
    plugins.push({
      name: 'local-voice-recordings',
      setup(api) {
        api.onLoad({ filter: /[\\/]game[\\/]voices\.json$/ }, () => ({
          contents: JSON.stringify(metadata.map((row, i) => ({ ...row, wav: recordings[i].wav }))),
          loader: 'json'
        }))
      }
    })
  }
  const result = await esbuild.build({
    entryPoints: [path.join(game, 'house.js')],
    bundle: true,
    minify: true,
    write: false,
    plugins
  })
  const output = path.join(__dirname, 'dist')
  const template = fs.readFileSync(path.join(game, 'template.html'), 'utf8')
  if (!template.includes('<header>')) throw new Error('Missing template header marker')
  const notice = voiced ? '' : '<div style="position:fixed;left:12px;top:10px;z-index:2147483647;color:white;background:#183129;padding:5px 9px;border-radius:4px;font:12px system-ui;pointer-events:none">Game Jam 正式无配音版</div>'
  const license = fs.readFileSync(path.join(game, 'Three-LICENSE.txt'), 'utf8')
  const html = template.split('<header>')[0].replace('庭间 · 双层住宅', '解忧馆')
    + '<header>解忧馆<small>庭间纪事　/　前六幕</small></header><nav></nav><aside></aside><footer></footer>'
    + notice + '<!--\n' + license + '\n--><script>' + result.outputFiles[0].text + '</script>'
  fs.mkdirSync(output, { recursive: true })
  fs.writeFileSync(path.join(output, 'index.html'), html)
  console.log('dist/index.html ' + (voiced ? '(local voiced build)' : '(silent build)'))
}

build().catch(error => {
  console.error(error)
  process.exitCode = 1
})
