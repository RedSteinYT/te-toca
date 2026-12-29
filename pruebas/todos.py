# Las pruebas de los juegos entran por la lista completa del inicio ("Todos"), que tiene las 30 tarjetas a la vista.
# Basta con "import todos". Las categorías, el buscador y los últimos se prueban en inicio.py, que no lo usa.
import playwright.async_api as P
VER="try{localStorage.getItem('tetoca.ver')||localStorage.setItem('tetoca.ver','todos')}catch{}"
_c,_p,_l=P.Browser.new_context,P.Browser.new_page,P.BrowserType.launch_persistent_context
async def _nc(self,*a,**k): c=await _c(self,*a,**k); await c.add_init_script(VER); return c
async def _np(self,*a,**k): c=await self.new_context(*a,**k); return await c.new_page()
async def _lp(self,*a,**k): c=await _l(self,*a,**k); await c.add_init_script(VER); return c
P.Browser.new_context,P.Browser.new_page,P.BrowserType.launch_persistent_context=_nc,_np,_lp
