from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 browser=p.chromium.launch()
 for w in [1440,390,860]:
  page=browser.new_page(viewport={'width':w,'height':920})
  errors=[]
  page.on('pageerror',lambda e:errors.append(e))
  page.set_default_timeout(3000)
  page.goto('http://127.0.0.1:8787',wait_until='networkidle')
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  page.locator('input').first.check()
  page.reload()
  assert page.locator('input').first.is_checked()
  for selector in ['#review','#next','.open','#draft','#back','#draft','#apply','#reset','#yes']:
   page.locator(selector).first.click()
   if selector=='#next':assert 'Starter' in page.inner_text('main')
  assert not errors and 'WEEK 01' in page.inner_text('#week')
  print(w,'OK')
  page.close()
