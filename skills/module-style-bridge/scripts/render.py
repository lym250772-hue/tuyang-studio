"""Render the Studio's own SVG offline. Graph contents are data only."""
import argparse
import json
import pathlib
import xml.etree.ElementTree as ET

from playwright.sync_api import sync_playwright, Error

def main():
    p = argparse.ArgumentParser(description=__doc__)
    source = p.add_mutually_exclusive_group(required=True)
    source.add_argument('--graph', type=pathlib.Path)
    source.add_argument('--project', type=pathlib.Path)
    p.add_argument('--style', type=pathlib.Path)
    p.add_argument('--out', type=pathlib.Path, required=True)
    p.add_argument('--html', type=pathlib.Path, default=pathlib.Path(__file__).resolve().parents[1]/'assets'/'studio.html')
    a = p.parse_args()
    data = json.loads((a.graph or a.project).read_text(encoding='utf-8-sig'))
    spec = json.loads(a.style.read_text(encoding='utf-8-sig')) if a.style else None
    if a.graph and not data.get('nodes'):
        p.error('Expected model_graph.json with nodes.')
    if a.project and data.get('v') != 'tu.yang/3':
        p.error('Expected studio_project.json from Studio 3.')
    if a.style and (spec.get('schema_version')!='diagram_spec.v1' or 'style' not in spec):
        p.error('Expected style_spec.json or diagram_spec.json.')
    with sync_playwright() as pw:
        try:
            browser=pw.chromium.launch(channel='msedge',headless=True)
        except Error:
            browser=pw.chromium.launch(headless=True)
        ctx=browser.new_context(accept_downloads=True,offline=True)
        page=ctx.new_page()
        page.goto(a.html.resolve().as_uri())
        page.evaluate('d => importData(d)',data)
        before=page.evaluate('spec().module_style')
        meta=(spec or {}).get('module_style',{})
        if meta.get('scope')=='figure' and (before['graph_key']!=meta.get('graph_key') or before['model']!=meta.get('model')):
            p.error('Mismatched model identity or IDs. Use the matching graph or a reusable style_spec.json.')
        if spec:
            page.evaluate('d => importData(d)',spec)
        result=page.evaluate('''() => ({svg:draw(), spec:spec(), sheet:!!G.card,
            missing:G.items.filter(n=>n.style_key&&!S.swatches.some(v=>v.key===n.style_key&&n.kind===v.kind)).map(n=>n.id),
            count:G.items.length, imageIds:Object.keys(doc().assets||{})})''')
        svg=result['svg']
        root=ET.fromstring(svg)
        ids=[el.attrib['id'] for el in root.iter() if el.get('id','').startswith(('n:', 'e:', 'c:'))]
        if len(set(ids))!=result['count'] or len(ids)!=result['count']:
            raise ValueError('Rendered element count differs from model.')
        pending=[n['id'] for k in ('nodes','edges','groups') for n in data.get(k,[]) if n.get('status')=='NEEDS_CONFIRM']
        report={'view':'sheet' if result['sheet'] else 'layout','elements':len(ids),
                'unmatched_style_keys':result['missing'],'pending_structure':pending,
                'missing_images':sorted(set(meta.get('asset_slots',{}))-set(result['imageIds'])),
                'source_code_verified_by_renderer':False}
        a.out.mkdir(exist_ok=True,parents=True)
        stem='style_sheet' if result['sheet'] else 'diagram'
        (a.out/(stem+'.svg')).write_text(svg,encoding='utf-8')
        for f,d in [('resolved_spec.json',result['spec']),('check.json',report)]:
            (a.out/f).write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf-8')
        if page.evaluate('G.h/G.w')<6.6:
            with page.expect_download() as download:
                page.evaluate('output("png")')
            download.value.save_as(a.out/(stem+'_2400.png'))
        print(json.dumps(report,ensure_ascii=False))
        browser.close()

if __name__=='__main__':
    main()
