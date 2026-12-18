// Alarm Timer uninstall page: one question ("why did you remove it?") sent to a Google Form.
//
// The answer is posted straight to the form's formResponse endpoint (no iframe), so the page
// stays light. Responses land in the form's Google Sheet. The reason is always sent in English
// so answers from all languages group together; "Meta" carries the extension version and language.
(function () {
  "use strict";

  // Google Form: https://docs.google.com/forms/d/e/<id>/formResponse and the entry.<n> ids of its
  // three questions. Empty = not configured yet: deploy_welcome.py does not publish this page.
  var FORM_ACTION = "https://docs.google.com/forms/d/e/1FAIpQLSezrktjm7btDOhq3m8e7CRTOUv2VfyRj8OZzanTEQ-eNYMFPw/formResponse";
  var FIELDS = { reason: "entry.265304897", comment: "entry.1467210120", meta: "entry.952958553" };

  var TEXT = {
    ru: {
      pageTitle: "Alarm Timer удалён",
      title: "Alarm Timer удалён",
      lead: "Жаль, что вы уходите. Почему удалили? Один клик поможет нам стать лучше.",
      question: "Почему вы удалили Alarm Timer?",
      r_sound: "Сигнал не сработал или я его не услышал",
      r_feature: "Нет нужной функции",
      r_hard: "Неудобно пользоваться",
      r_better: "Нашёл приложение получше",
      r_once: "Нужно было только один раз",
      r_other: "Другое",
      comment: "Что нам улучшить? (необязательно)",
      comment_feature: "Какой функции не хватило? (необязательно)",
      send: "Отправить",
      error: "Не удалось отправить ответ. Проверьте интернет и попробуйте ещё раз.",
      thanks_title: "Спасибо!",
      thanks_text: "Ваш ответ поможет сделать Alarm Timer лучше.",
      reinstall: "Удалили по ошибке? Установить Alarm Timer снова"
    }
  };

  var params = new URLSearchParams(window.location.search);
  var version = (params.get("v") || "").slice(0, 20);
  var lang = (params.get("lang") || navigator.language || "en").slice(0, 20);
  var ui = /^ru\b/i.test(lang) ? "ru" : "en";

  function translate() {
    var dict = TEXT[ui];
    if (!dict) return;
    document.documentElement.lang = ui;
    document.title = dict.pageTitle;
    document.querySelectorAll("[data-t]").forEach(function (el) {
      var text = dict[el.getAttribute("data-t")];
      if (text) el.textContent = text;
    });
  }

  var form = document.getElementById("bye-form");
  var send = document.getElementById("send");
  var error = document.getElementById("form-error");
  var thanks = document.getElementById("thanks");
  var comment = document.getElementById("comment");

  function chosenReason() {
    var checked = form.querySelector("input[name=reason]:checked");
    return checked ? checked.value : "";
  }

  function updateButton() {
    send.disabled = !chosenReason() && !comment.value.trim();
  }

  function payload() {
    var body = new URLSearchParams();
    body.set(FIELDS.reason, chosenReason());
    body.set(FIELDS.comment, comment.value.trim());
    body.set(FIELDS.meta, "v=" + (version || "?") + "; lang=" + lang);
    return body;
  }

  function submit(event) {
    event.preventDefault();
    if (send.disabled) return;
    error.hidden = true;
    if (!FORM_ACTION) {
      console.error("[AlarmTimer] uninstall form is not configured (FORM_ACTION is empty)");
      error.hidden = false;
      return;
    }
    send.disabled = true;
    // Google Forms sends no CORS headers: the response is opaque, only network errors are visible.
    fetch(FORM_ACTION, { method: "POST", mode: "no-cors", body: payload() })
      .then(function () {
        form.hidden = true;
        thanks.hidden = false;
        thanks.focus();
      })
      .catch(function (err) {
        console.error("[AlarmTimer] uninstall form failed", err);
        error.hidden = false;
        send.disabled = false;
      });
  }

  // "Missing a feature" alone tells us nothing: ask which one.
  var EN_COMMENT = { comment: "What should we improve? (optional)", comment_feature: "Which feature were you missing? (optional)" };
  var commentLabel = document.querySelector(".comment-label");
  function updateCommentLabel() {
    var key = chosenReason() === "Missing a feature I need" ? "comment_feature" : "comment";
    commentLabel.textContent = (TEXT[ui] && TEXT[ui][key]) || EN_COMMENT[key];
  }

  translate();
  form.addEventListener("change", updateCommentLabel);
  form.addEventListener("change", updateButton);
  comment.addEventListener("input", updateButton);
  form.addEventListener("submit", submit);
})();
