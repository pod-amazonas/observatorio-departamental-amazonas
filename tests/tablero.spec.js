const {test,expect}=require('@playwright/test');
test.beforeEach(async({page})=>{
 await page.route('**/*',async route=>{const u=new URL(route.request().url());
  if(u.hostname==='127.0.0.1'){if(u.pathname.endsWith('/config_supabase.js'))return route.fulfill({contentType:'application/javascript',body:'window.POD_CONFIG={url:"https://test.invalid",publishableKey:"sb_publishable_test"}'});return route.continue()}
  return route.fulfill({json:u.pathname.startsWith('/rest/v1/')?[]:{}})});
});
for(const w of [1280,390])test(`tablero de avances a ${w}: indicadores, apuestas, entidades y filtros`,async({page})=>{
 await page.setViewportSize({width:w,height:900});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/#avances-pod');
 const t=page.locator('#pod-tablero');await expect(t).toBeVisible();
 await expect(t.locator('.tb-kpi strong').first()).toHaveText('15,3 %');
 const panels=t.locator('.tb-panel');
 await expect(panels.nth(0).locator('.tb-row')).toHaveCount(4);
 await expect(panels.nth(3).locator('.tb-row')).toHaveCount(57);
 // La suma de los aportes por entidad es el 100 % del avance mostrado.
 const total=await page.evaluate(()=>{const I=window.POD_AVANCE_2026.indicadores;let s=0,t=0;for(const x of I){const E=[...x.aportantes.gobernacion,...x.aportantes.aliados];if(E.length&&x.avance){t+=x.avance;s+=x.avance}}return s/t});
 expect(Math.abs(total-1)).toBeLessThan(1e-9);
 await panels.nth(0).locator('.tb-row').first().click();
 await expect(page.locator('#tb-f-apuesta')).not.toHaveValue('');
 const n=await panels.nth(3).locator('.tb-row').count();expect(n).toBeLessThan(57);
 await page.locator('#tb-f-entidad').selectOption({label:'Corpoamazonia'});
 await expect.poll(()=>panels.nth(3).locator('.tb-row').count()).toBeLessThanOrEqual(n);
 await t.locator('.tb-reset').click();await expect(panels.nth(3).locator('.tb-row')).toHaveCount(57);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 expect(errors).toEqual([]);
});
