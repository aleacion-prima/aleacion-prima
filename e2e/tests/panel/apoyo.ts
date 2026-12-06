import { expect, type Locator, type Page } from '@playwright/test';

export const ADMIN = { correo: 'admin@aleacionprima.test', password: 'password' };
export const ENCARGADO = { correo: 'encargado@aleacionprima.test', password: 'password' };

export const SITIO = process.env.E2E_SITIO_URL ?? 'http://localhost:4321';
export const API = process.env.E2E_API_URL ?? 'http://localhost:8000';

export const campo = (ambito: Page | Locator, etiqueta: string): Locator =>
  ambito.locator('.q-field', { hasText: etiqueta }).locator('input, textarea').first();

export const entrar = async (page: Page, correo: string, password: string): Promise<void> => {
  await page.goto('/#/login');
  await campo(page, 'Correo electrónico').fill(correo);
  await campo(page, 'Contraseña').fill(password);
  await Promise.all([
    page.waitForResponse(
      (r) => r.url().includes('/login') && r.request().method() === 'POST' && r.ok(),
    ),
    page.getByRole('button', { name: 'Ingresar' }).click(),
  ]);
  await expect(page).not.toHaveURL(/#\/login/);
};

export const entrarComoAdmin = (page: Page): Promise<void> =>
  entrar(page, ADMIN.correo, ADMIN.password);

export const pedirApi = (
  page: Page,
  metodo: string,
  ruta: string,
  datos?: unknown,
): Promise<number> =>
  page.evaluate(
    async ({ url, metodo, datos }) => {
      const xsrf = document.cookie
        .split('; ')
        .find((c) => c.startsWith('XSRF-TOKEN='))
        ?.slice('XSRF-TOKEN='.length);
      const respuesta = await fetch(url, {
        method: metodo,
        credentials: 'include',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          ...(xsrf ? { 'X-XSRF-TOKEN': decodeURIComponent(xsrf) } : {}),
        },
        body: datos === undefined ? undefined : JSON.stringify(datos),
      });
      return respuesta.status;
    },
    { url: `${API}${ruta}`, metodo, datos },
  );
