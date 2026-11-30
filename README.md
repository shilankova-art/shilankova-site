# shilankova-site

Статичный лендинг (один файл `public/index.html`, фото и шрифты-ссылки внутри).

## GitHub
1. Создайте репозиторий `BNWCREATIVE/shilankova-site`.
2. Загрузите содержимое этой папки (`public/`, `wrangler.jsonc`, `README.md`) в корень репозитория.

## Cloudflare Workers
Dashboard → Workers & Pages → Create → Import a repository → выберите репозиторий.
- Build command: пусто
- Deploy command: `npx wrangler deploy`

Сайт появится на `https://shilankova-site.brandnewworldcreative.workers.dev/`.
Свой домен: Worker → Settings → Domains & Routes.
