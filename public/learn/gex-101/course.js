const KEY = "cos.gex101.progress.v1";

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
    return saved.done && typeof saved.done === "object" ? saved : { done: {} };
  } catch {
    return { done: {} };
  }
}

function save(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

function paint() {
  const state = load();
  const ids = ["1", "2", "3", "4"];
  const count = ids.filter((id) => state.done[id]).length;
  document.getElementById("progressText").textContent = `${count} of 4 lessons finished`;
  document.getElementById("meter").style.width = `${(count / 4) * 100}%`;
  document.getElementById("finish").hidden = count < 4;
  for (const form of document.querySelectorAll(".quiz")) {
    form.querySelector("button[type=submit]").textContent = state.done[form.dataset.lesson]
      ? "Lesson finished · check again"
      : form.querySelector("button[type=submit]").dataset.base
        || form.querySelector("button[type=submit]").textContent;
  }
}

for (const form of document.querySelectorAll("form.quiz")) {
  const button = form.querySelector("button[type=submit]");
  button.dataset.base = button.textContent;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let correct = 0;
    let answered = 0;
    const questions = [...form.querySelectorAll(".q")];
    for (const question of questions) {
      const picked = question.querySelector("input:checked");
      const why = question.querySelector(".why");
      question.classList.add("graded");
      question.classList.remove("right", "wrong");
      if (!picked) continue;
      answered += 1;
      const ok = picked.value === why.dataset.ok;
      question.classList.add(ok ? "right" : "wrong");
      if (ok) correct += 1;
    }
    const result = form.querySelector(".result");
    if (answered < questions.length) {
      result.textContent = "Answer each question, then check.";
      return;
    }
    if (correct === questions.length) {
      const state = load();
      state.done[form.dataset.lesson] = true;
      save(state);
      result.textContent = "All three match. This lesson is marked finished on this browser.";
    } else {
      result.textContent = `${correct} of ${questions.length}. Read the notes under the ones you missed, then try again.`;
    }
    paint();
  });
}

paint();
