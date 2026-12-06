import { expect, test } from '@playwright/test';
import { campo, ENCARGADO, entrar, entrarComoAdmin, pedirApi } from './apoyo';

test('una ruta protegida sin sesión manda al login', async ({ page }) => {
  await page.goto('/#/lotes');

  await expect(page).toHaveURL(/#\/login/);
  await expect(page.getByRole('button', { name: 'Ingresar' })).toBeVisible();
});

test('con una contraseña incorrecta no entra y muestra el error', async ({ page }) => {
  await page.goto('/#/login');
  await campo(page, 'Correo electrónico').fill(ENCARGADO.correo);
  await campo(page, 'Contraseña').fill('NoEsLaClave1');
  await page.getByRole('button', { name: 'Ingresar' }).click();

  await expect(page.locator('.q-banner.text-negative')).toBeVisible();
  await expect(page).toHaveURL(/#\/login/);
});

test('el encargado no entra a usuarios ni desde el panel ni desde la API', async ({ page }) => {
  await entrar(page, ENCARGADO.correo, ENCARGADO.password);

  await page.goto('/#/usuarios');
  await expect(page).not.toHaveURL(/#\/usuarios/);

  expect(await pedirApi(page, 'GET', '/api/usuarios')).toBe(403);
});

test('al cerrar sesión ya no se puede volver a una ruta protegida', async ({ page }) => {
  await entrarComoAdmin(page);

  await page.getByRole('button', { name: 'Cuenta' }).click();
  await page.getByText('Cerrar sesión').click();
  await expect(page).toHaveURL(/#\/login/);

  await page.goto('/#/lotes');
  await expect(page).toHaveURL(/#\/login/);
  expect(await pedirApi(page, 'GET', '/api/lotes')).toBe(401);
});

test('pedir el enlace de recuperación responde igual exista o no el correo', async ({ page }) => {
  const avisos: string[] = [];

  for (const correo of [ENCARGADO.correo, 'nadie@aleacionprima.test']) {
    await page.goto('/#/olvide-contrasena');
    await page.reload();
    await campo(page, 'Correo electrónico').fill(correo);
    await page.getByRole('button', { name: 'Enviar enlace' }).click();

    const aviso = page.locator('.q-banner.text-positive');
    await expect(aviso).toBeVisible();
    avisos.push(await aviso.innerText());
  }

  expect(avisos[0]).toBe(avisos[1]);
});

test('recupera la contraseña con la pregunta secreta y entra con la nueva', async ({
  page,
  context,
}) => {
  const correo = `recupera-${Date.now()}@aleacionprima.test`;
  const pregunta = '¿En qué ciudad naciste?';

  await entrarComoAdmin(page);
  expect(
    await pedirApi(page, 'POST', '/api/usuarios', {
      name: 'Juan Pérez',
      email: correo,
      password: 'Inicial123',
      rol: 'ventas',
    }),
  ).toBe(201);
  await context.clearCookies();
  await page.reload();
  await expect(page).toHaveURL(/#\/login/);

  await entrar(page, correo, 'Inicial123');
  expect(
    await pedirApi(page, 'PUT', '/api/perfil/pregunta-secreta', { pregunta, respuesta: 'Torreón' }),
  ).toBe(200);
  await context.clearCookies();
  await page.reload();
  await expect(page).toHaveURL(/#\/login/);

  await page.goto('/#/recuperar-pregunta');
  await expect(page.getByText('Recuperar con pregunta de seguridad')).toBeVisible();
  await campo(page, 'Correo electrónico').fill(correo);
  await page.getByRole('button', { name: 'Continuar' }).click();
  await expect(page.getByText(pregunta)).toBeVisible();

  await campo(page, 'Tu respuesta').fill('torreón ');
  await campo(page, 'Nueva contraseña').fill('Nueva456');
  await campo(page, 'Confirmar contraseña').fill('Nueva456');
  await page.getByRole('button', { name: 'Guardar contraseña' }).click();
  await expect(page).toHaveURL(/#\/login/);

  await entrar(page, correo, 'Nueva456');
});
