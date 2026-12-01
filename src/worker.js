// Serves the static site and handles questionnaire submissions:
// POST /api/anketa (multipart form) -> email to the owner with answers + image attached.

const FORMS = {
  group: "Групп-анализ",
  dreams: "Группа по сновидениям",
};

// Field labels, in the order they appear in the email.
const LABELS = {
  email: "Электронная почта",
  name: "Имя и фамилия",
  social: "Соцсети",
  phone: "Телефон",
  age: "Возраст",
  therapy: "Опыт психотерапии",
  new_situations: "Новые ситуации и коллективы",
  taboo: "Табу и запретные темы",
  recent_dream: "Недавний сон",
  animal: "Какое вы животное",
  dream_recall: "Как часто запоминает сны",
  dream_diary: "Дневник сновидений",
  recurring: "Повторяющиеся сны",
  earliest_dream: "Самый ранний детский сон",
  lucid: "Осознанные сновидения",
  active_imagination: "Активное воображение",
  esoterics: "Отношение к эзотерике",
  first_thought: "Первая мысль при заполнении",
  metaphor: "Метафора себя",
  life_stage: "Жизненный этап",
  last_book: "Последняя книга",
  expectations: "Ожидания от группы",
};

const MAX_FILE = 10 * 1024 * 1024;
const MAX_TEXT = 5000;

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

async function handleAnketa(request, env) {
  let data;
  try {
    data = await request.formData();
  } catch {
    return json({ ok: false, error: "Некорректные данные формы" }, 400);
  }

  // Honeypot: bots fill every field. Pretend success.
  if (data.get("website")) return json({ ok: true });

  const formKey = String(data.get("form") || "");
  const formName = FORMS[formKey];
  if (!formName) return json({ ok: false, error: "Неизвестная анкета" }, 400);

  const email = String(data.get("email") || "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
    return json({ ok: false, error: "Проверьте адрес электронной почты" }, 400);
  }

  const answers = [];
  for (const [key, label] of Object.entries(LABELS)) {
    const v = data.get(key);
    if (typeof v === "string" && v.trim()) answers.push([label, v.trim().slice(0, MAX_TEXT)]);
  }

  const file = data.get("image");
  const attachments = [];
  if (file && typeof file === "object" && file.size > 0) {
    if (file.size > MAX_FILE) return json({ ok: false, error: "Изображение больше 10 МБ" }, 400);
    if (!String(file.type).startsWith("image/")) return json({ ok: false, error: "Прикрепите изображение" }, 400);
    attachments.push({
      content: await file.arrayBuffer(),
      filename: String(file.name || "image").slice(0, 120),
      type: file.type,
      disposition: "attachment",
    });
  } else {
    return json({ ok: false, error: "Прикрепите изображение" }, 400);
  }

  const who = String(data.get("name") || "").trim().slice(0, 100) || email;
  const subject = `Анкета: ${formName} — ${who}`;

  const text =
    `${subject}\n\n` +
    answers.map(([k, v]) => `${k}:\n${v}\n`).join("\n") +
    `\nИзображение: ${attachments[0].filename} (во вложении)\n` +
    `\nЧтобы ответить, просто нажмите «Ответить» — письмо уйдёт на ${email}.`;

  const html = `<!doctype html><html><body style="margin:0;background:#F2F0EB;font-family:Helvetica,Arial,sans-serif;color:#1A1A1A">
<div style="max-width:640px;margin:0 auto;padding:32px 24px">
<div style="font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#6F6B64">Новая анкета</div>
<h1 style="font-size:28px;line-height:1.1;margin:8px 0 24px">${esc(formName)}</h1>
<table style="width:100%;border-collapse:collapse;border-top:1px solid #1A1A1A">
${answers
  .map(
    ([k, v]) => `<tr><td style="padding:14px 0;border-bottom:1px solid #DCD8D0">
<div style="font-size:12px;color:#6F6B64;margin-bottom:4px">${esc(k)}</div>
<div style="font-size:15px;line-height:1.5;white-space:pre-wrap">${esc(v)}</div></td></tr>`,
  )
  .join("\n")}
<tr><td style="padding:14px 0;border-bottom:1px solid #DCD8D0">
<div style="font-size:12px;color:#6F6B64;margin-bottom:4px">Изображение</div>
<div style="font-size:15px">${esc(attachments[0].filename)} — во вложении</div></td></tr>
</table>
<p style="font-size:13px;color:#6F6B64;margin-top:24px">Нажмите «Ответить», чтобы написать участнику: ${esc(email)}</p>
</div></body></html>`;

  try {
    await env.EMAIL.send({
      from: { email: env.FROM_ADDRESS, name: "Анкеты shilankova" },
      to: env.TO_ADDRESS,
      replyTo: email,
      subject,
      text,
      html,
      attachments,
    });
  } catch (err) {
    console.error("email send failed", err && err.code, err && err.message);
    return json({ ok: false, error: "Не удалось отправить письмо" }, 502);
  }
  return json({ ok: true });
}


async function handleContact(request, env) {
  let data;
  try {
    data = await request.formData();
  } catch {
    return json({ ok: false, error: "Некорректные данные формы" }, 400);
  }
  if (data.get("website")) return json({ ok: true }); // honeypot

  const name = String(data.get("name") || "").trim().slice(0, 100);
  const contact = String(data.get("contact") || "").trim().slice(0, 200);
  const message = String(data.get("message") || "").trim().slice(0, 3000);
  if (!contact) return json({ ok: false, error: "Укажите, как с вами связаться" }, 400);
  if (!message) return json({ ok: false, error: "Напишите сообщение" }, 400);

  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
  const subject = "Сообщение с сайта" + (name ? ": " + name : "");
  const text = `${subject}\n\nКонтакт: ${contact}\n\n${message}\n`;

  try {
    await env.EMAIL.send({
      from: { email: env.FROM_ADDRESS, name: "Сайт shilankova" },
      to: env.TO_ADDRESS,
      ...(isEmail ? { replyTo: contact } : {}),
      subject,
      text,
    });
  } catch (err) {
    console.error("contact send failed", err && err.code, err && err.message);
    return json({ ok: false, error: "Не удалось отправить письмо" }, 502);
  }
  return json({ ok: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/contact") {
      if (request.method !== "POST") return json({ ok: false, error: "Method not allowed" }, 405);
      return handleContact(request, env);
    }
    if (url.pathname === "/api/anketa") {
      if (request.method !== "POST") return json({ ok: false, error: "Method not allowed" }, 405);
      return handleAnketa(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
