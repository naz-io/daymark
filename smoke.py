from pathlib import Path
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.getenv('CHROME'))
 for w,h in [(1440,960),(390,844),(860,1080)]:
  page=browser.new_page(viewport={'width':w,'height':h})
  errors=[]
  page.on('pageerror',lambda e:errors.append(e))
  page.set_default_timeout(4000)
  page.context.set_offline(True)
  page.goto(Path('docs/index.html').resolve().as_uri())
  page.evaluate('document.fonts.ready')
  assert page.locator('.print').count()==6
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  page.screenshot(path=f'/tmp/check{w}.png',full_page=True)
  for sel in ['.print:nth-child(3)','#next','#prev','#plan','#week','input[data-id="2"]','#review','#commit']:
   page.locator(sel).click()
  assert page.locator('input').count()==6
  assert 'Compare two neighbourhoods' in page.inner_text('article')
  assert 'Write a guest list' in page.inner_text('article')
  page.reload()
  page.click('#progress')
  assert 'WEEK 2' in page.inner_text('article')
  page.click('#reset')
  page.click('#confirm')
  assert not errors,errors
  print(w,'passed')
  page.close()
 browser.close()
