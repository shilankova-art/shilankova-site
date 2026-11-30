// Questionnaires for the groups. Answers are POSTed to /api/anketa and emailed.
const FORMS = {
  group: {
    title: "групп-анализ",
    lead: "Анкета участника психотерапевтической группы. Ответы увижу только я — они помогают подготовиться к предварительному интервью.",
    questions: [
      { id: "email", label: "Электронная почта", type: "email", required: true },
      { id: "name", label: "Имя и фамилия" },
      { id: "social", label: "Ссылка на соцсети" },
      { id: "phone", label: "Номер телефона", type: "tel" },
      { id: "age", label: "Сколько вам лет?" },
      { id: "therapy", label: "Проходили ли вы групповую или индивидуальную психотерапию? Если да, то что этот опыт значит для вас?", long: true },
      { id: "new_situations", label: "Как вы себя чувствуете в новых ситуациях? Насколько легко вы адаптируетесь к новым коллективам?", long: true },
      { id: "taboo", label: "Табу и запретные темы для вас. О чём сложно говорить?", long: true },
      { id: "recent_dream", label: "Расскажите свой недавний сон", long: true },
      { id: "animal", label: "Какое вы животное?" },
      { id: "esoterics", label: "Как вы относитесь к эзотерике?", choices: ["Скептически", "Избирательно положительно", "Верю и практикую"] },
      { id: "first_thought", label: "Первая мысль, которая пришла к вам при заполнении анкеты", long: true },
      { id: "metaphor", label: "Охарактеризуйте себя в виде метафоры. На что или кого вы похожи, как вам кажется?", long: true },
      { id: "image", label: "Прикрепите любое изображение, которое связано с вами, вызывает эмоции или просто нравится", type: "file", required: true },
      { id: "life_stage", label: "На каком жизненном этапе вы сейчас находитесь? Как вы себя ощущаете?", long: true },
      { id: "last_book", label: "Последняя книга, которую вы прочитали" },
      { id: "expectations", label: "Какие у вас ожидания от участия в группе? Что бы вы хотели получить или дать?", long: true },
    ],
  },
  dreams: {
    title: "группа по сновидениям",
    lead: "Анкета участника группы по исследованию сновидений. Ответы увижу только я — они помогают подготовиться к предварительному интервью.",
    questions: [
      { id: "email", label: "Электронная почта", type: "email", required: true },
      { id: "name", label: "Имя и фамилия" },
      { id: "social", label: "Ссылка на соцсети" },
      { id: "phone", label: "Номер телефона", type: "tel" },
      { id: "age", label: "Сколько вам лет?" },
      { id: "therapy", label: "Проходили ли вы групповую или индивидуальную психотерапию? Если да, то что этот опыт значит для вас?", long: true },
      { id: "new_situations", label: "Как вы себя чувствуете в новых ситуациях? Насколько легко вы адаптируетесь к новым коллективам?", long: true },
      { id: "dream_recall", label: "Как часто вы запоминаете сны?", choices: ["1–2 раза в месяц", "1–2 раза в неделю", "Редко запоминаю"] },
      { id: "dream_diary", label: "Вели ли вы когда-нибудь дневник сновидений? Пытались ли разобраться в этой теме?", long: true },
      { id: "recurring", label: "Есть ли у вас повторяющиеся сны?", choices: ["Да", "Нет"] },
      { id: "earliest_dream", label: "Каким был ваш самый ранний детский сон? Опишите, пожалуйста", long: true },
      { id: "lucid", label: "Практиковали ли осознанные сновидения?", choices: ["Да", "Нет, никогда"] },
      { id: "active_imagination", label: "Практиковали ли вы активное воображение?", choices: ["Да", "Нет, что это?"] },
      { id: "esoterics", label: "Как вы относитесь к эзотерике?", choices: ["Скептически", "Избирательно положительно", "Верю и практикую"] },
      { id: "first_thought", label: "Первая мысль, которая пришла к вам при заполнении анкеты", long: true },
      { id: "metaphor", label: "Охарактеризуйте себя в виде метафоры. На что или кого вы похожи, как вам кажется?", long: true },
      { id: "image", label: "Прикрепите любое изображение, которое связано с вами, вызывает эмоции или просто нравится", type: "file", required: true },
      { id: "life_stage", label: "На каком жизненном этапе вы сейчас находитесь? Как вы себя ощущаете?", long: true },
      { id: "last_book", label: "Последняя книга, которую вы прочитали" },
      { id: "expectations", label: "Какие у вас ожидания от участия в группе? Что бы вы хотели получить или дать?", long: true },
    ],
  },
};

const MAX_FILE_MB = 10;
const key = document.body.dataset.form;
const cfg = FORMS[key];
const form = document.getElementById("anketa");
const list = document.getElementById("questions");
document.getElementById("title").innerHTML = cfg.title.replace(" по ", " по<br>");
document.getElementById("lead").textContent = cfg.lead;

function el(tag, attrs = {}, text) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== false) n.setAttribute(k, v === true ? "" : v);
  if (text) n.textContent = text;
  return n;
}

cfg.questions.forEach((q, i) => {
  const row = el("div", { class: "q" });
  const num = el("div", { class: "q-num" }, String(i + 1).padStart(2, "0"));
  const body = el("div", { class: "q-body" });
  const fid = "f_" + q.id;
  if (q.choices) {
    const fs = el("fieldset");
    fs.append(el("legend", { class: "q-label" }, q.label + (q.required ? " *" : "")));
    const opts = el("div", { class: "choices" });
    q.choices.forEach((c, j) => {
      const lab = el("label", { class: "choice" });
      lab.append(el("input", { type: "radio", name: q.id, value: c, required: q.required && j === 0 }), el("span", {}, c));
      opts.append(lab);
    });
    fs.append(opts);
    body.append(fs);
  } else {
    body.append(el("label", { class: "q-label", for: fid }, q.label + (q.required ? " *" : "")));
    if (q.type === "file") {
      const wrap = el("label", { class: "file", for: fid });
      const input = el("input", { id: fid, name: q.id, type: "file", accept: "image/*", required: q.required });
      const txt = el("span", { class: "file-name" }, "Выбрать изображение");
      wrap.append(input, txt, el("span", { class: "arrow" }, "⟶"));
      input.addEventListener("change", () => {
        const f = input.files[0];
        txt.textContent = f ? f.name : "Выбрать изображение";
        input.setCustomValidity(f && f.size > MAX_FILE_MB * 1024 * 1024 ? `Файл больше ${MAX_FILE_MB} МБ` : "");
      });
      body.append(wrap, el("div", { class: "hint" }, `Один файл, до ${MAX_FILE_MB} МБ`));
    } else if (q.long) {
      body.append(el("textarea", { id: fid, name: q.id, rows: 3, required: q.required, maxlength: 5000 }));
    } else {
      body.append(el("input", { id: fid, name: q.id, type: q.type || "text", required: q.required, maxlength: 500, autocomplete: { email: "email", name: "name", phone: "tel" }[q.id] }));
    }
  }
  row.append(num, body);
  list.append(row);
});

document.querySelectorAll("textarea").forEach((t) => {
  const fit = () => { t.style.height = "auto"; t.style.height = t.scrollHeight + 2 + "px"; };
  t.addEventListener("input", fit);
});

const status = document.getElementById("status");
const submit = document.getElementById("submit");
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!form.reportValidity()) return;
  submit.disabled = true;
  submit.querySelector("span").textContent = "Отправляю…";
  status.textContent = "";
  try {
    const data = new FormData(form);
    data.append("form", key);
    const res = await fetch("/api/anketa", { method: "POST", body: data });
    const out = await res.json().catch(() => ({}));
    if (!res.ok || !out.ok) throw new Error(out.error || "Не удалось отправить");
    form.hidden = true;
    document.getElementById("done").hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (err) {
    status.textContent = err.message + ". Попробуйте ещё раз или напишите на shilankova@yandex.ru.";
    submit.disabled = false;
    submit.querySelector("span").textContent = "Отправить анкету";
  }
});
