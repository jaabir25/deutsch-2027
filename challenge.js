const detours = [
  ["Order coffee", "Order tea", "Was für einen Tee möchten Sie?", "What kind of tea would you like?", "Einen grünen Tee, bitte."],
  ["Talk about studies", "Ask about languages", "Ich spreche Deutsch und Englisch. Welche Sprachen sprichst du?", "I speak German and English. What languages do you speak?", "Ich spreche Englisch und lerne Japanisch und Deutsch."],
  ["A later train", "Another route", "Sie können in Hannover umsteigen. Ist das in Ordnung?", "You can change trains in Hanover. Is that okay?", "Ja, wie viel Zeit habe ich zum Umsteigen?"],
  ["An outdoor plan", "Invite a female friend", "Klar, bring sie mit! Was macht ihr beide gern?", "Sure, bring her along! What do you both like doing?", "Wir gehen gern zusammen ins Museum."]
];

function dailyRound() {
  const today = dateKey();
  const day = Math.floor(Date.parse(today) / 86400000);
  const pool = cards.slice();
  let seed = day;
  function draw(list) {
    seed = (seed * 16807) % 2147483647;
    return list.splice(Math.floor(seed / 2147483647 * list.length), 1)[0];
  }
  const questions = Array.from({length: 5}, () => {
    const answer = draw(pool);
    const others = cards.filter(card => card !== answer);
    const choices = [answer, draw(others), draw(others)];
    return {answer, options: [draw(choices), draw(choices), draw(choices)]};
  });
  return {today, questions};
}

function renderChallenge() {
  const {today, questions} = dailyRound();

  const saved = data.challenge;
  let step = 0;
  let score = 0;
  const missed = [];
  function show() {
    if (step === questions.length) {
      data.challenge = {date: today, best: Math.max(score, saved?.date === today ? saved.best : 0)};
      save();
      box.innerHTML = `<h2>${score} / 5 · ${score === 5 ? "Sehr gut!" : "One more listen?"}</h2>
        <p>Today’s best · ${data.challenge.best} / 5</p>
        ${missed.map(card => `<p>${play(card.de, card.de)} ${card.en}</p>`).join("")}
        <button class="secondary" id="again">Try again</button> <a href="#speaking">Start a conversation →</a>`;
      byId("again").onclick = renderChallenge;
      return;
    }
    const {answer, options} = questions[step];
    box.innerHTML = `<div class="section-top"><h2>What did you hear?</h2>${level(`${step+1} / 5`)}</div>
      <p>Listen, choose the meaning, then repeat the German aloud.</p>
      ${play(answer.de, "Play word")}<div class="actions">${options.map(option => `<button class="secondary choice">${option.en}</button>`).join("")}</div>
      <p role="status" id="feedback"></p><button class="primary" id="advance" hidden>${step === 4 ? "See results" : "Next word →"}</button>`;
    const choices = box.querySelectorAll(".choice");
    choices.forEach((button, i) => button.onclick = () => {
      choices.forEach((item, j) => {
        item.disabled = true;
        if (options[j] === answer) item.classList.add("correct");
      });
      const right = options[i] === answer;
      if (right) score++;
      else missed.push(answer);
      byId("feedback").textContent = (right ? "Richtig! " : "Listen again. ") + answer.de + " — " + answer.en;
      byId("advance").hidden = false;
    });
    byId("advance").onclick = () => {
      modelAudio?.pause();
      step++;
      show();
    };
  }
  main.innerHTML = intro("DAILY LISTENING", "Fünf Wörter.", "Five words from your decks. A fresh set every day.") + '<section class="panel quiz" id="challenge"></section>';
  const box = byId("challenge");
  show();
}
