"""Run from any directory with Python Playwright and Chromium installed."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import expect, sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def play(browser, url, width, ending):
    context = browser.new_context(viewport={"width": width, "height": 830}, has_touch=width < 900)
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(4000)
    page.clock.install()
    page.goto(url)
    button = lambda name: page.get_by_role("button", name=name, exact=True).first
    def visit(target):
        page.locator(f'button[data-page="{target}"]').first.click()
    def act(name):
        page.locator(f'button[data-action="{name}"]').first.click()
    def required(title):
        expect(page.locator("#assignment strong")).to_contain_text(title)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    def pair(first, second):
        a = page.locator(f'[data-clue="{first}"]')
        b = page.locator(f'[data-clue="{second}"]')
        if width > 900:
            a.drag_to(b)
        else:
            a.tap()
            b.tap()

    required("收一封")
    assert page.locator('button[data-page="control"],button[data-page="hidden"]').count()==0
    page.clock.fast_forward(31000)
    expect(page.locator("#assignment p")).to_contain_text("周师傅")
    page.clock.fast_forward(45000)
    expect(page.locator("#assignment p")).to_contain_text("拆开")
    if width==1280: page.screenshot(path="/tmp/jiangcheng-home.png",full_page=True)
    visit("mail"); act("read"); required("母亲")
    visit("photo-01"); required("物件名"); act("keyword")
    page.locator('[name="q"]').fill("没有这个索引");button("查找").click()
    expect(page.locator("#page")).to_contain_text("没有找到")
    page.locator('[name="q"]').fill("搪瓷缸");button("查找").click()
    required("原始签字")
    visit("emergency-log");act("seal");visit("control");act("next")
    required("重访")
    visit("emergency-log-b");expect(page.locator("#page")).to_contain_text("本楼已删除")
    act("seal");visit("evidence");pair("emergency-log","emergency-log-b")
    required("补签人");expect(page.locator(".diff")).to_contain_text("申请转出")
    visit("user-nox");visit("trash");act("recover");act("seal")
    visit("patient-card");act("seal");page.reload()
    expect(page.locator("#where")).to_contain_text("登记卡")
    visit("evidence");pair("emergency-log","voice")
    expect(page.locator("#notice")).to_contain_text("没有相互印证")
    pair("voice","patient-card");required("申请查阅")
    visit("control");act("next");visit("hidden");visit("root-note");visit("architecture")
    page.go_back();expect(page.locator("#where")).to_contain_text("手记")
    page.go_forward();visit("control");page.locator('[value="0"]').check();button("提交判断").click()
    expect(page.locator("#notice")).to_contain_text("再核对")
    page.locator('[value="1"]').check();button("提交判断").click()
    button(ending).click();page.reload()
    expect(page.locator("#page h3")).to_have_text(ending)
    assert not errors and len(context.pages)==1
    print(f"{width}px　{ending}　通过",flush=True)
    context.close()


if __name__=="__main__":
    root=Path(__file__).resolve().parents[1]/"public"
    server=ThreadingHTTPServer(("127.0.0.1",0), partial(QuietHandler,directory=str(root)))
    Thread(target=server.serve_forever,daemon=True).start()
    url=f"http://127.0.0.1:{server.server_port}/reboot/"
    with sync_playwright() as tool:
        browser=tool.chromium.launch(executable_path=which("chromium"))
        for width,ending in zip([1280,820,390,360],["封卷告别","留下守夜","沿街公示","重新开门"]):
            play(browser,url,width,ending)
        page=browser.new_page()
        page.goto(url)
        page.evaluate("""localStorage.setItem('reboot-0000-save',JSON.stringify({
            loop:2,evidence:['emergency-log','emergency-log-b','voice','patient-card'],opened:[],pairs:[],volume:0
        }))""")
        page.reload()
        expect(page.locator("#assignment strong")).to_contain_text("核对两卷")
        page.locator('#assignment button').click()
        assert page.locator('[data-clue]').count()==4
        print("旧版第三卷存档可继续核对",flush=True)
        browser.close()
    server.shutdown()
