"""Offline screenshots of the bundled workshop for the Chinese guide."""
from pathlib import Path
from playwright.sync_api import sync_playwright, Error

base = Path(__file__).resolve().parents[1]
images = base / 'docs' / 'images'
images.mkdir(exist_ok=True)
with sync_playwright() as pw:
    try:
        browser = pw.chromium.launch(headless=True, channel='msedge')
    except Error:
        browser = pw.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': 1440, 'height': 910}, offline=True)
    page.goto((base/'index.html').as_uri())
    def click(s):
        page.locator(s).first.click()
    def shot(s,name):
        page.mouse.move(3,3)
        page.locator(s).first.screenshot(path=images/(name+'.png'),animations='disabled')
    def do(action):
        click('[data-do="'+action+'"]')
    def color(prop, value):
        x=page.locator('#right input[type=text][data-key='+prop+']')
        x.fill(value)
        x.press('Tab')
    def graph(n):
        click('#paper [data-hit="'+n+'"]')
    graph('projectD')
    shot('#paper','before')
    do('opt:prism')
    color('fill','#F8D9B8')
    color('side','#D6A679')
    do('tab:effect')
    do('opt:rise')
    click('#right input[data-key=back]')
    color('backFill','#FFF3E5')
    assert page.evaluate("style(G.m.get('projectH')).fill!==style(G.m.get('projectD')).fill")
    shot('#paper','after')
    do('library')
    page.locator('#libkey').fill('浅杏投影')
    do('collect')
    shot('#modal .dbody .grid','favorite')
    do('close')
    do('export')
    shot('#modal','export')
    do('close')
    page.locator('#load').set_input_files(base/'示例'/'model_graph.json')
    page.locator('#paper [data-hit=conv]').wait_for()
    graph('conv')
    do('library')
    do('use:0')
    shot('#paper','applied')
    assert page.evaluate("style(G.m.get('conv')).fill==='#F8D9B8'")
    print('Verified one-node edit and cross-model style reuse.')
    browser.close()
