const KEY = "cos.orderflow.progress.v1";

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
  const ids = ["0", "1", "2", "3", "4", "5", "6"];
  const count = ids.filter((id) => state.done[id]).length;
  document.getElementById("progressText").textContent = `${count} of 7 lessons finished`;
  document.getElementById("meter").style.width = `${(count / 7) * 100}%`;
  document.getElementById("finish").hidden = count < 7;
}

for (const form of document.querySelectorAll("form.quiz")) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const question = form.querySelector(".q");
    const picked = question.querySelector("input:checked");
    const why = question.querySelector(".why");
    const result = form.querySelector(".result");
    question.classList.add("graded");
    question.classList.remove("right", "wrong");
    if (!picked) {
      result.textContent = "Pick one answer, then check.";
      return;
    }
    const ok = picked.value === why.dataset.ok;
    question.classList.add(ok ? "right" : "wrong");
    if (ok) {
      const state = load();
      state.done[form.dataset.lesson] = true;
      save(state);
      result.textContent = "That matches. This lesson is marked finished on this browser.";
    } else {
      result.textContent = "Not quite. Read the note under the question, then try again.";
    }
    paint();
  });
}

paint();
