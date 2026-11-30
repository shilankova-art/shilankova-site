# shilankova-site

Статичный лендинг «Светлана Шиланкова — психоаналитическое консультирование».
Весь сайт — один файл `public/index.html` (фото и шрифты внутри).

**Адрес:** https://shilankova-site.svetlana-shilankova.workers.dev

## Как обновить сайт
Замените `public/index.html` и отправьте изменения в GitHub (`git push`) —
Cloudflare сам пересоберёт и выложит сайт.

Выложить вручную без GitHub:

```bash
npx wrangler deploy
```

## Cloudflare
Worker `shilankova-site` (аккаунт Shilankova@gmail.com's Account), настройки в `wrangler.jsonc`.
- Build command: пусто
- Deploy command: `npx wrangler deploy`

Свой домен: Workers & Pages → shilankova-site → Settings → Domains & Routes.
