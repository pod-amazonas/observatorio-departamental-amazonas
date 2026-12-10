const {test,expect}=require('@playwright/test');
test.beforeEach(async({page})=>{
 await page.route('**/*',async route=>{const u=new URL(route.request().url());
  if(u.hostname==='127.0.0.1'){if(u.pathname.endsWith('/config_supabase.js'))return route.fulfill({contentType:'application/javascript',body:'window.POD_CONFIG={url:"https://test.invalid",publishableKey:"sb_publishable_test"}'});return route.continue()}
  if(u.hostname==='test.invalid')return route.fulfill({json:u.pathname.startsWith('/rest/v1/')?[]:{}});
  return route.fulfill({status:200,body:'',contentType:'text/plain'})});
});
for(const w of [1280,390])test(`cumplimiento auditado del POD a ${w}: global, apuestas, filtros, cálculo y enlaces seguros`,async({page})=>{
 await page.setViewportSize({width:w,height:900});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/#avances-pod');
 const host=page.locator('#pod-avance-auditado');
 await expect(host).toBeVisible();
 await expect(page.locator('#pav-global strong')).toHaveText('22,5 %');
 await expect(host.locator('.pav-apuesta')).toHaveCount(4);
 await expect(host.locator('.pav-ind')).toHaveCount(57);
 const [g,exp]=await page.evaluate(()=>[window.podAvanceApi.global,window.POD_AVANCE_2026.indicadores.reduce((s,x)=>s+x.avance,0)/57]);
 expect(Math.abs(g-exp)).toBeLessThan(1e-9);
 await page.locator('#pav-search').fill('Territorios Indígenas registrados');
 await expect(host.locator('.pav-ind')).toHaveCount(1);
 const sum=host.locator('.pav-ind summary').first();await sum.focus();await sum.press('Enter');
 await expect(host.locator('.pav-calc li')).toHaveCount(3);
 await expect(host.locator('.pav-calc li').nth(0)).toContainText('79,2 %');
 await expect(host.locator('.pav-calc li').nth(1)).toContainText('39,6 %');
 await expect(host.locator('.pav-ind').first().locator('.pav-res')).not.toHaveCount(0);
 await page.locator('#pav-search').fill('');
 await expect(host.locator('.pav-badge')).toHaveCount(0);
 await expect(host.locator('.pav-ind').first().locator('.pav-who')).toContainText('Aportan:');
 await page.locator('#pav-search').fill('Corpoamazonia');
 await expect.poll(()=>host.locator('.pav-ind').count()).toBeGreaterThan(5);
 await page.locator('#pav-search').fill('');
 await expect(page.locator('#obs9-demo-catalogo')).toBeHidden();
 await expect(page.locator('#obs9-ind-list')).toBeHidden();
 const ov=await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1);expect(ov).toBe(true);
 for(const href of await host.locator('a').evaluateAll(as=>as.map(a=>a.href)))expect(new URL(href).hostname).toMatch(/^(drive|docs)\.google\.com$/);
 expect(errors).toEqual([]);
});
test('cumplimiento auditado: los textos de los datos se muestran como texto',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(window,'POD_AVANCE_2026',{configurable:true,set(v){v.indicadores[0].nombre='<img src=x onerror=window.__xss=1>';v.indicadores[0].evidencias=[{titulo:'malo',anio:2026,url:'javascript:alert(1)'}];Object.defineProperty(window,'POD_AVANCE_2026',{value:v,writable:true})}})});
 await page.goto('/#avances-pod');
 await expect(page.locator('#pod-avance-auditado .pav-ind').first()).toContainText('<img src=x');
 expect(await page.evaluate(()=>window.__xss)).toBeUndefined();
 await page.locator('#pod-avance-auditado .pav-ind summary').first().click();
 await expect(page.locator('#pod-avance-auditado .pav-ind').first().locator('.pav-docs a')).toHaveCount(0);
});
