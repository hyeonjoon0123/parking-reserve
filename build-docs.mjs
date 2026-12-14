// docs/*.md → public/docs/*.html (9주차 Step 11 방식)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { marked } from 'marked'

const docs = [
  { name: 'plan', title: '기획서' },
  { name: 'requirements', title: '요구사항 정의서' },
  { name: 'todo', title: 'To-Do List' },
]
const style = `body{max-width:880px;margin:0 auto;padding:24px 16px;font-family:system-ui,"Malgun Gothic",sans-serif;line-height:1.7;color:#222}
nav{padding:12px 0;border-bottom:2px solid #1f3864;margin-bottom:24px}nav a{margin-right:16px;color:#1f3864;font-weight:bold;text-decoration:none}
h1,h2{color:#1f3864}table{border-collapse:collapse;display:block;overflow-x:auto}th,td{border:1px solid #ccc;padding:6px 10px}th{background:#eef2fa}
pre{background:#f2f2f2;padding:12px;overflow-x:auto}`
const nav = `<nav><a href="/">웹앱</a>${docs.map((d) => `<a href="${d.name}.html">${d.title}</a>`).join('')}</nav>`
const page = (title, body) => `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title><style>${style}</style></head><body>${nav}${body}</body></html>`

mkdirSync('public/docs', { recursive: true })
for (const d of docs) {
  // 숫자 사이의 물결표가 취소선이 되지 않게 한다
  const md = readFileSync(`docs/${d.name}.md`, 'utf-8').replace(/(\d)~(\d)/g, '$1\\~$2')
  writeFileSync(`public/docs/${d.name}.html`, page(d.title, marked.parse(md)))
}
writeFileSync('public/docs/index.html', page('미리파킹 기획 문서', `<h1>미리파킹 기획 문서</h1><ul>${docs.map((d) => `<li><a href="${d.name}.html">${d.title}</a></li>`).join('')}</ul>`))
