"""Run against the local production server. Only the session response is simulated."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

out = Path("screenshots")
out.mkdir(exist_ok=True)
account = {
    "mode": "development",
    "user": {"name": "Алекс", "referralCode": "NEBULA6"},
    "referral": {"invited": 3, "bonusDays": 9},
    "subscription": {"planId": "pair", "status": "active", "endsAt": "2027-01-18",
                     "trafficUsedBytes": 18400000000, "trafficLimitBytes": 600000000000,
                     "deviceLimit": 2},
    "access": {"state": "active", "openUrl": "https://example.invalid/open", "devicesSeen": 1},
}
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome")
    page = browser.new_page(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
    page.add_init_script("""if (!localStorage.getItem('nebula.preferences.v1')) {
        localStorage.setItem('nebula.preferences.v1', JSON.stringify({theme:'light', locale:'ru'}))
    }""")
    pending = []
    page.route("**/api/session", lambda route: pending.append(route))
    page.goto("http://127.0.0.1:4177")
    expect(page.locator(".happ-cta")).to_be_disabled()
    expect(page.locator(".home")).to_have_attribute("data-access", "loading")
    page.wait_for_function("document.readyState === 'complete'")
    def respond(payload):
        for _ in range(100):
            if pending:
                break
            page.wait_for_timeout(50)
        pending.pop(0).fulfill(json=payload)
    def refresh(payload):
        page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
        respond(payload)
    respond({"ok": False})
    expect(page.locator(".happ-cta")).to_have_text("Повторить ↗")
    page.locator(".happ-cta").click()
    respond({"ok": True, "account": {}})
    expect(page.locator("h1")).to_have_text("Доступ не оформлен")
    refresh({"ok": True, "account": account})
    expect(page.locator("h1")).to_have_text("Доступ активен")
    expect(page.locator(".readouts")).to_contain_text("18,4")
    page.wait_for_function("""async () => {
        await Promise.all(["idle", "active"].map(state => {
          const image = new Image(); image.src = "/brand/black-hole-" + state + ".webp";
          return image.decode();
        })); return true
    }""")
    page.screenshot(path=out / "home.png")
    assert page.locator(".film-glint").evaluate("el => getComputedStyle(el).animationName") == "none"
    page.emulate_media(reduced_motion="no-preference")
    page.evaluate("""window.Telegram = { WebApp: {
        isVersionAtLeast: () => true, openLink: url => window.testHappUrl = url
    }}""")
    page.locator(".happ-cta").click()
    expect(page.locator(".happ-cta")).to_have_attribute("aria-busy","true")
    expect(page.locator("h1")).to_have_text("Открываем Happ")
    page.wait_for_function("getComputedStyle(document.querySelector('.film-warm')).opacity >= 0.97")
    page.screenshot(path=out / "home-launch.png")
    page.wait_for_function("window.testHappUrl === 'https://example.invalid/open'")
    expect(page.locator("h1")).to_have_text("Доступ активен")
    page.wait_for_function("getComputedStyle(document.querySelector('.film-warm')).opacity === '0'")
    page.emulate_media(reduced_motion="reduce")
    refresh({"ok": True, "account": {**account, "access": {"state": "expired"}}})
    expect(page.locator("h1")).to_have_text("Подписка истекла")
    for idx, tab in enumerate(["pricing", "friends", "settings"], start=1):
        page.locator("nav button").nth(idx).click()
        expect(page.locator("main")).to_have_attribute("data-screen", tab)
        page.screenshot(path=out / (tab + ".png"))
        page.set_viewport_size({"width": 320, "height": 640})
        assert page.locator("main").evaluate("el => el.scrollWidth <= el.clientWidth")
        page.set_viewport_size({"width": 390, "height": 844})
        if tab == "pricing":
            requests = []
            page.on("request", lambda request: requests.append(request.url))
            page.get_by_role("radio", name="Квартал", exact=False).click()
            expect(page.locator(".price")).to_contain_text("1")
            expect(page.locator(".price")).to_contain_text("480")
            page.screenshot(path=out / "pricing-quarter.png")
            page.locator("button.pay").click()
            expect(page.get_by_text("Оплата скоро появится")).to_be_visible()
            expect(page.get_by_text("Telegram Stars", exact=True)).to_be_visible()
            expect(page.get_by_text("СБП", exact=True)).to_be_visible()
            page.screenshot(path=out / "payment-methods.png")
            page.keyboard.press("Escape")
            expect(page.get_by_role("dialog")).to_have_count(0)
            assert not any("/checkout" in url for url in requests)
    page.get_by_role("button", name="Устройства").click()
    expect(page.get_by_role("dialog")).to_be_visible()
    page.screenshot(path=out / "devices.png")
    page.keyboard.press("Escape")
    expect(page.get_by_role("dialog")).to_have_count(0)
    expect(page.get_by_role("radio", name="Светлая")).to_have_count(0)
    page.get_by_role("radio", name="English").click()
    expect(page.locator("h1")).to_have_text("Settings")
    page.get_by_role("radio", name="Русский").click()
    page.reload()
    respond({"ok": True, "account": account})
    expect(page.locator("h1")).to_have_text("Доступ активен")
    assert page.evaluate("getComputedStyle(document.documentElement).colorScheme") == "dark"
    page.locator(".brand-lockup").screenshot(path=out / "brand.png")
    page.locator("nav button").first.click()
    expect(page.locator(".black-hole")).to_be_visible()
    page.set_viewport_size({"width": 320, "height": 640})
    assert page.locator("main").evaluate("el => el.scrollWidth <= el.clientWidth")
    page.locator("nav button").last.click()
    page.get_by_role("link", name="Политика конфиденциальности").click()
    expect(page.get_by_role("heading", level=1)).to_have_text("Политика конфиденциальности")
    page.screenshot(path=out / "privacy.png")
    page.get_by_role("link", name="Условия использования").click()
    expect(page.get_by_role("heading", level=1)).to_have_text("Условия использования")
    browser.close()
