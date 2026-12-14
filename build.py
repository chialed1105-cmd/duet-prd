import markdown,re,html
src=open('docs/Duet需求文档.md',encoding='utf-8').read()
md=markdown.Markdown(extensions=['tables','toc','sane_lists'],extension_configs={'toc':{'toc_depth':'2-3'}})
body=md.convert(src)
toc=md.toc
body=body.replace('[ ]','&#9744;')
page=f'''<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Duet 需求文档</title>
<style>
:root{{--bg:#fbfaf7;--fg:#1f1d2b;--mut:#6b6880;--line:#e4e0d8;--acc:#7a5af8;--card:#fff}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--fg);font:15px/1.75 -apple-system,"PingFang SC","Helvetica Neue",sans-serif}}
.wrap{{display:flex;max-width:1180px;margin:0 auto}}
nav{{position:sticky;top:0;align-self:flex-start;width:270px;height:100vh;overflow:auto;padding:28px 18px;border-right:1px solid var(--line);font-size:13px}}
nav .brand{{font-weight:700;font-size:17px;margin-bottom:4px}}nav .sub{{color:var(--mut);margin-bottom:14px}}
nav a{{color:var(--mut);text-decoration:none;display:block;padding:2px 0}}nav a:hover{{color:var(--acc)}}
nav ul{{list-style:none;margin:0;padding-left:12px}}nav>div>ul{{padding-left:0}}
.btn{{display:inline-block;margin:6px 6px 14px 0;padding:6px 12px;border-radius:8px;background:var(--acc);color:#fff!important;font-size:13px}}
main{{flex:1;min-width:0;padding:36px 44px 90px}}
h1{{font-size:28px;margin-top:0}}h2{{font-size:21px;margin-top:2.2em;padding-bottom:6px;border-bottom:1px solid var(--line)}}h3{{font-size:17px;margin-top:1.8em}}
blockquote{{margin:14px 0;padding:8px 16px;border-left:3px solid var(--acc);background:#f3f0ff;color:#4a4560;border-radius:0 8px 8px 0}}blockquote p{{margin:4px 0}}
table{{border-collapse:collapse;width:100%;margin:14px 0;background:var(--card);font-size:14px}}th,td{{border:1px solid var(--line);padding:8px 10px;text-align:left;vertical-align:top}}th{{background:#f5f2ec}}
code{{background:#efece5;padding:1px 5px;border-radius:4px;font-size:.9em}}hr{{border:0;border-top:1px solid var(--line);margin:36px 0}}
a{{color:var(--acc)}}li{{margin:3px 0}}
@media(max-width:820px){{.wrap{{display:block}}nav{{position:static;width:auto;height:auto;border:0;border-bottom:1px solid var(--line)}}main{{padding:22px 18px 70px}}}}
</style></head><body><div class="wrap"><nav><div class="brand">Duet 需求文档</div><div class="sub">关系占星 App · 1.0.0 / 1.0.1</div>
<a class="btn" href="web-prototype/index.html?reset" target="_blank">打开网页原型 1.0.0</a><a class="btn" href="web-prototype/index.html?reset&m101" target="_blank" style="background:#c98a1b">预览 1.0.1 付费版</a>
<div>{toc}</div></nav><main>{body}</main></div></body></html>'''
open('index.html','w',encoding='utf-8').write(page)
print(len(page))
