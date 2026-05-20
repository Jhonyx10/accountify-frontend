const fs = require('node:fs')
const path = require('node:path')

function walk(dir) {
  let results = []
  const list = fs.readdirSync(dir)

  list.forEach(file => {
    file = `${dir}/${file}`

    const stat = fs.statSync(file)
    if (stat && stat.isDirectory())
      results = results.concat(walk(file))
    else if (file.endsWith('.vue'))
      results.push(file)
  })

  return results
}
const files = walk('src/pages')

files.forEach(f => {
  const content = fs.readFileSync(f, 'utf8')
  const matches = content.match(/const\s+totalTax\s*=/g)
  if (matches && matches.length > 1)
    console.log(`DUPLICATE in ${f}: ${matches.length}`)
})
