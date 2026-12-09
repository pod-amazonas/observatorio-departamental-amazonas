const {test,expect}=require('@playwright/test');
// Sin Supabase real: se simula un inicio de sesión y respuestas vacías del entorno de pruebas.
test.beforeEach(async({page})=>{
 await page.route('**/*',async route=>{const u=new URL(route.request().url());
  if(u.hostname==='127.0.0.1'){if(u.pathname.endsWith('/config_supabase.js'))return route.fulfill({contentType:'application/javascript',body:'window.POD_CONFIG={url:"https://test.invalid",publishableKey:"sb_publishable_test"}'});return route.continue()}
  if(u.hostname==='test.invalid'){
   if(u.pathname==='/auth/v1/token')return route.fulfill({json:{access_token:'t',token_type:'bearer',expires_in:3600,refresh_token:'r',user:{id:'00000000-0000-0000-0000-000000000000',aud:'authenticated',email:'prueba@example.invalid'}}});
   if(u.pathname==='/rest/v1/pod_indicadores')return route.fulfill({json:Array.from({length:57},(_,i)=>({id:i+1,nombre:'Indicador ficticio '+(i+1),apuesta_id:1}))});
   return route.fulfill({json:[]});
  }
  return route.abort();
 });
});
test('panel administrativo: calcula el avance con la meta como 100 % y valida enlaces y entidades',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/V20_FORMULARIO_BORRADORES/admin_borradores_v20.html');
 await page.locator('#email').fill('prueba@example.invalid');await page.locator('#password').fill('clave-ficticia');
 await page.locator('#login').click();await expect(page.locator('#editor')).toBeVisible();
 await expect(page.locator('#indicador option')).toHaveCount(57);
 await page.locator('#metaValor').fill('9');await page.locator('#unidad').fill('equipamientos');await page.locator('#logrado').fill('2');
 await expect(page.locator('#avance')).toHaveValue('22.2');await expect(page.locator('#calcText')).toContainText('2 de 9 equipamientos');
 await page.locator('#logrado').fill('12');await expect(page.locator('#avance')).toHaveValue('100');
 await page.locator('#addEv').click();await page.locator('#evu0').fill('http://ejemplo.invalid/x.pdf');
 await expect(page.locator('#evu0')).toHaveAttribute('aria-invalid','true');
 await page.locator('#evu0').fill('https://drive.google.com/file/d/FICTICIO/view');await expect(page.locator('#evu0')).toHaveAttribute('aria-invalid','false');
 await page.locator('#aliNew').fill('Fundación Ficticia');await page.locator('[data-add=aliados]').click();
 await expect(page.locator('#aliList')).toContainText('Fundación Ficticia');
 await page.locator('#indicador').selectOption('16');await page.locator('#prefill').click();
 await expect.poll(()=>page.locator('#evList .ev').count()).toBeGreaterThan(0);
 await expect(page.locator('#gobList')).toContainText('Secretaría de Agricultura');
 expect(errors).toEqual([]);
});
