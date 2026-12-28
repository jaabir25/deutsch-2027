const main = document.querySelector("main");
const storageKey = "deutsch-study-2027-v1";
const freshTimer = () => ({ remaining: 3600000, end: null });
const data = { days: {}, grammar: {}, cards: {}, checks: {}, notes: {}, timer: freshTimer() };
let storageAvailable = true;
try {
  Object.assign(data, JSON.parse(localStorage.getItem(storageKey) || "{}"));
} catch {
  storageAvailable = false;
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(data));
  } catch {
    storageAvailable = false;
  }
}

function dateKey(date = new Date()) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(number => String(number).padStart(2, "0")).join("-");
}

function studyMonth(now = new Date()) {
  return now.getFullYear() < 2027 ? 0 : now.getFullYear() > 2027 ? 11 : now.getMonth();
}

function streak(now = new Date()) {
  const day = new Date(now);
  if (dateKey(day) > "2027-12-31") day.setFullYear(2027, 11, 31);
  if (!data.days[dateKey(day)]) day.setDate(day.getDate() - 1);
  let count = 0;
  while (dateKey(day).startsWith("2027-") && data.days[dateKey(day)]) {
    count++;
    day.setDate(day.getDate() - 1);
  }
  return count;
}

const escapeHTML = value => String(value).replace(/[&<>"']/g, character => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[character]);
const byId = id => document.getElementById(id);
const level = text => `<span class="pill">${text}</span>`;
const intro = (name, title, description) => `<header class="page-intro"><p class="eyebrow">${name}</p><h1>${title}</h1><p>${description}</p></header>`;
const link = (href, name) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${name} ↗</a>`;
const play = (text, label = "Hear German") => `<button type="button" class="secondary speak" data-speak="${escapeHTML(text)}">◖♪ &nbsp;${label}</button>`;
const cards = decks.flatMap(([name, words], deck) => words.map(([de, en], index) => ({
  id: `${deck}-${index}`, deck, name, de, en
})));
const plan = [
  ["Vocabulary review", "10 min", "#vocabulary", "Recall the meaning before flipping each card.", "↻"],
  ["One grammar point", "15 min", "#grammar", "Read the rule and make two sentences of your own.", "Aa"],
  ["Listening & shadowing", "15 min", "#practice/listening", "Listen, pause and copy one line at a time.", "♫"],
  ["Speak out loud", "20 min", "#speaking", "Listen to a partner and rehearse your reply.", "✦"]
];
const encouragement = [
  ["Schritt für Schritt.","Step by step."],
  ["Übung macht den Meister.","Practice makes perfect."],
  ["Fehler gehören dazu.","Mistakes are part of it."],
  ["Heute ist ein guter Tag zum Lernen.","Today is a good day to learn."]
];

function renderHome() {
  const now = new Date();
  const today = dateKey(now);
  const monthIndex = studyMonth(now);
  const [month, band, theme, lesson, deck] = months[monthIndex];
  const [quote, translation] = encouragement[now.getDate() % encouragement.length];
  const studied = Object.keys(data.days).filter(day => day.startsWith("2027-") && data.days[day]).length;
  const current = today.startsWith("2027-");
  const date = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(now);
  const timerMessage = current ? (data.days[today] ? "Today is logged." : "Log today if you studied away from the timer.") :
    now.getFullYear() < 2027 ? "Preview mode · Day counting starts January 1, 2027." : "Your 2027 study record is complete.";
  main.innerHTML = `
    <section class="hero">
      <div class="hero-copy"><p class="eyebrow"><span class="dot"></span> ${current ? date : now.getFullYear() < 2027 ? "JANUARY – DECEMBER 2027" : "YOUR 2027 STUDY YEAR"}</p>
      <h1>Hallo, 2027<span>.</span></h1>
      <p>One hour of German a day. Start with your first words and work toward real conversations by December.</p>
      <a class="hero-link" href="#alphabet">Start with the alphabet</a> &nbsp; <a href="#practice/roadmap" class="hero-link">Explore your roadmap <span>↗</span></a></div>
      <figure><img src="berlin.png" width="1536" height="1024" alt="Illustration of a red tram crossing a bridge in Berlin at sunrise"></figure>
    </section>
    <a class="daily-link" href="#challenge"><span class="sound-bars" aria-hidden="true">??????</span><span><strong>Daily listening challenge</strong><small>Five mystery words ? Part of your 15-minute listening block</small></span><strong>${data.challenge?.date === today ? "Best " + data.challenge.best + "/5" : "Play"} ?</strong></a>
    <div class="dashboard">
      <section class="panel timer-panel" aria-labelledby="timer-heading">
        <div class="section-top"><div><p class="eyebrow">DAILY SESSION</p><h2 id="timer-heading">Focus timer</h2></div><span class="pill">60 minutes</span></div>
        <div class="clockface" role="timer" aria-label="Time remaining" id="clock">60:00</div>
        <progress id="timer-progress" aria-label="Session elapsed" max="3600000" value="0"></progress>
        <div class="actions center"><button id="toggle-timer" class="primary">Start session</button><button id="reset-timer" class="secondary">Reset</button></div>
        <div class="timer-end"><p id="timer-status" aria-live="polite">${timerMessage}</p>${current ? `<button id="log-day" class="text-button" aria-pressed="${Boolean(data.days[today])}">${data.days[today] ? "Undo log" : "Log today"}</button>` : ""}</div>
      </section>
      <section class="panel plan-panel"><div class="section-top"><div><p class="eyebrow">YOUR STUDY PLAN</p><h2>Today’s routine</h2></div><span class="pill pale">${band} · ${month}</span></div>
      <div class="routine">${plan.map(([title, time, href, text, icon], index) => {
        const target = index === 0 ? `#vocabulary/${deck}` : index === 1 ? `#grammar/${lesson}` : href;
        return `<a href="${target}"><span class="routine-icon icon-${index}" aria-hidden="true">${icon}</span><span><strong>${title}</strong><small>${text}</small></span><span class="routine-time">${time}</span><span aria-hidden="true">›</span></a>`;
      }).join("")}</div></section>
    </div>
    <div class="dashboard bottom-grid"><section class="panel"><div class="section-top"><h2>Study days</h2><span class="pill">2027</span></div>
      <div class="stats"><div><strong>${studied}<small> / 365</small></strong><span>Days logged</span></div><div><strong>${streak(now)}</strong><span>Day streak</span></div></div>
      <progress aria-label="Yearly study days" max="365" value="${studied}"></progress></section>
    <section class="panel quote"><p class="eyebrow">A LITTLE ENCOURAGEMENT</p><h2 lang="de">${quote}</h2><p>${translation}</p><a href="#practice">This month · ${theme} ↗</a></section></div>`;
  byId("toggle-timer").onclick = toggleTimer;
  byId("reset-timer").onclick = () => {
    data.timer = freshTimer();
    save();
    updateTimer();
  };
  if (current) byId("log-day").onclick = () => {
    if (data.days[today]) delete data.days[today];
    else data.days[today] = true;
    save();
    renderHome();
    byId("log-day").focus();
  };
  updateTimer();
}

function remaining() {
  return data.timer.end ? Math.max(0, data.timer.end - Date.now()) : data.timer.remaining;
}

function toggleTimer() {
  const rest = remaining();
  if (data.timer.end) data.timer = { remaining: rest, end: null };
  else if (rest > 0) data.timer.end = Date.now() + rest;
  save();
  updateTimer();
}

function updateTimer(redraw = true) {
  const rest = remaining();
  if (!rest && data.timer.end) {
    const day = dateKey(new Date(data.timer.end));
    if (day.startsWith("2027-")) data.days[day] = true;
    data.timer = { remaining: 0, end: null };
    save();
    if (redraw && byId("clock")) {
      renderHome();
      return;
    }
  }
  if (!byId("clock")) return;
  const seconds = Math.ceil(rest / 1000);
  byId("clock").textContent = [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, "0")).join(":");
  byId("timer-progress").value = 3600000 - rest;
  const label = data.timer.end ? "Pause" : !rest ? "Session complete" : rest === 3600000 ? "Start session" : "Resume session";
  if (byId("toggle-timer").textContent !== label) byId("toggle-timer").textContent = label;
  byId("toggle-timer").disabled = rest === 0;
}

const indexFor = (value, length, fallback = 0) =>
  /^\d+$/.test(value || "") && Number(value) < length ? Number(value) : fallback;

function video(id, title, start = 0) {
  return `<div class="video-box"><iframe loading="lazy" title="${escapeHTML(title)}" src="https://www.youtube-nocookie.com/embed/${id}?start=${start}" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>
    <p class="video-link">${link(`https://www.youtube.com/watch?v=${id}${start ? "&t=" + start + "s" : ""}`, "Open on YouTube")}</p>`;
}

function renderGrammar(part) {
  const lesson = indexFor(part, grammar.length, months[studyMonth()][3]);
  const [name, band, ...points] = grammar[lesson];
  const complete = Object.values(data.grammar).filter(Boolean).length;
  main.innerHTML = intro("GRAMMAR", "Build your German", "Learn one pattern, say the example, then make a sentence you’d actually use.") + `
    <div class="study-layout">
      <aside class="panel library"><h2>Lessons</h2><p id="grammar-progress">${complete} / ${grammarVideos.length} points complete</p>
        ${grammar.map(([title, difficulty], i) => `<a class="${lesson === i ? "selected" : ""}" ${lesson === i ? 'aria-current="page"' : ""} href="#grammar/${i}"><span class="list-num">${String(i + 1).padStart(2, "0")}</span><span>${title}</span><small>${difficulty}</small></a>`).join("")}</aside>
      <section class="panel content-panel"><div class="section-top"><div><p class="eyebrow">LESSON ${lesson + 1} OF ${grammar.length}</p><h2>${name}</h2></div>${level(band)}</div>
        <div class="topic-list">${points.map(([de, en, rule, example, translation], i) => {
          const key = `${lesson}-${i}`;
          return `<details><summary><span class="point-marker" data-marker="${key}">${data.grammar[key] ? "✓" : String(i + 1).padStart(2, "0")}</span><span><strong lang="de">${de}</strong><small>${en}</small></span><span class="chevron" aria-hidden="true">⌄</span></summary>
            <div class="topic-body"><p>${rule}</p><blockquote><strong lang="de">${example}</strong><span>${translation}</span></blockquote>
            ${play(example, "Hear the example")}${video(grammarVideos[lesson * 5 + i], de)}
            <label class="check"><input type="checkbox" data-point="${key}" ${data.grammar[key] ? "checked" : ""}> I can use this point</label></div></details>`;
        }).join("")}</div>
      </section></div>`;
  main.querySelectorAll("[data-point]").forEach(input => {
    input.onchange = () => {
      data.grammar[input.dataset.point] = input.checked;
      save();
      const marker = main.querySelector(`[data-marker="${input.dataset.point}"]`);
      marker.textContent = input.checked ? "✓" : String(Number(input.dataset.point.split("-")[1]) + 1).padStart(2, "0");
      byId("grammar-progress").textContent = `${Object.values(data.grammar).filter(Boolean).length} / ${grammarVideos.length} points complete`;
    };
  });
}

let queue = [];
let flashDeck = null;
let flipped = false;
let practiced = 0;
let reverse = false;
const isDue = card => !data.cards[card.id] || data.cards[card.id].due <= Date.now();

function renderVocabulary(part) {
  const deck = part === "all" || part === undefined ? "all" : indexFor(part, decks.length);
  const pool = cards.filter(card => deck === "all" || card.deck === deck);
  const due = pool.filter(isDue);
  if (flashDeck !== deck) {
    queue = due;
    flashDeck = deck;
    flipped = false;
    practiced = 0;
  }
  const first = queue[0];
  const knownCount = pool.filter(card => data.cards[card.id]?.interval > 0).length;
  const heading = deck === "all" ? "All cards" : decks[deck][0];
  main.innerHTML = intro("VOCABULARY", "Make words stick", "Say or recall the answer before flipping. Review difficult words sooner and familiar words later.") + `
    <div class="study-layout"><aside class="panel library"><h2>Decks</h2>
      ${[["All cards", "all", cards.length], ...decks.map(([name, words], i) => [name, i, words.length])].map(([name, key, size]) =>
        `<a class="${key === deck ? "selected" : ""}" ${key === deck ? 'aria-current="page"' : ""} href="#vocabulary/${key}"><span>${name}</span><small>${size}</small></a>`).join("")}</aside>
      <section class="panel content-panel"><div class="section-top"><div><p class="eyebrow">${pool.length} CARDS · ${knownCount} LEARNED</p><h2>${heading}</h2></div><button class="secondary" id="direction">${reverse ? "EN → DE" : "DE → EN"}</button></div>
      ${first ? `<div class="flashcard">
        <p class="eyebrow">${first.name} · ${flipped ? "ANSWER" : "PROMPT"}</p>
        <button id="flip" class="card-face" aria-label="${flipped ? "Show prompt" : "Reveal answer"}"><strong lang="${reverse !== flipped ? "en" : "de"}">${reverse !== flipped ? first.en : first.de}</strong><small>${flipped ? "Tap to see the prompt" : "Tap to reveal"}</small></button>
        ${!reverse || flipped ? play(first.de, "Hear pronunciation") : ""}
        </div>
        <div class="actions review-actions">${[["again","Again"],["hard","Hard"],["good","Good"],["easy","Easy"]].map(([key, name]) => `<button class="${key === "good" ? "primary" : "secondary"}" data-rate="${key}" ${flipped ? "" : "disabled"}>${name}</button>`).join("")}</div>
        <p class="subtle">${queue.length} left this round · ${practiced} reviewed. Again repeats the card in this round.</p>`
        : `<div class="flashcard empty"><h3>${practiced ? "Round complete" : "You’re all caught up"}</h3><p>${practiced ? `You reviewed ${practiced} cards.` : "No cards in this deck are due right now."}</p><button class="primary" id="extra">Practice all cards</button></div>`}</section></div>`;
  byId("direction").onclick = () => {
    reverse = !reverse;
    flipped = false;
    renderVocabulary(part);
    byId("direction").focus();
  };
  if (!first) {
    byId("extra").onclick = () => {
      queue = [...pool];
      practiced = 0;
      renderVocabulary(part);
      byId("flip").focus();
    };
    return;
  }
  byId("flip").onclick = () => {
    flipped = !flipped;
    renderVocabulary(part);
    byId("flip").focus();
  };
  main.querySelectorAll("[data-rate]").forEach(button => button.onclick = () => {
    const rating = button.dataset.rate;
    const old = data.cards[first.id]?.interval || 0;
    const intervals = { again: 0, hard: Math.max(1, Math.round(old * 1.2)), good: Math.max(2, Math.round(old * 2)), easy: Math.max(4, old * 3) };
    const interval = intervals[rating];
    data.cards[first.id] = { interval, due: Date.now() + interval * 86400000 };
    queue.shift();
    if (rating === "again") queue.push(first);
    else practiced++;
    flipped = false;
    save();
    renderVocabulary(part);
    (byId("flip") || byId("extra")).focus();
  });
}

const resources = [
  ["Goethe-Institut · Deutsch für dich","Reading, listening and exercises by level.","https://www.goethe.de/prj/dfd/de/home.cfm"],
  ["Goethe-Institut · A1 exam practice","Try a short speaking simulation after the Foundations phase.","https://www.goethe.de/en/spr/prf/ueb/pa1.html"],
  ["Goethe-Institut · B1 exam practice","Use the sample speaking and listening tasks for your December check-in.","https://www.goethe.de/en/m/spr/prf/ueb/pb1.html"],
  ["YourGermanTeacher","The main source for the grammar videos embedded in the lessons.","https://www.youtube.com/channel/UCzxztVPUVqd6iI1wGZcyalg"]
];

function renderPractice(part) {
  const index = indexFor(part, months.length, studyMonth());
  const [month, band, theme, lesson, deck, prompt, starter, milestone] = months[index];
  main.innerHTML = intro("PRACTICE", "Take German into conversation", "Start speaking in January. Build toward familiar B1-style conversations by December.") + `
    <div class="dashboard practice-grid"><section class="panel prompt-panel">
      <div class="section-top"><div><p class="eyebrow">SPEAKING PROMPT · ${month.toUpperCase()}</p><h2>${theme}</h2></div>${level(band)}</div>
      <p>${prompt}</p><blockquote><strong lang="de">${starter}</strong></blockquote>
      <div class="actions">${play(starter, "Hear the starter")}<a class="secondary" href="#grammar/${lesson}">Related grammar</a><a class="secondary" href="#vocabulary/${deck}">Review vocabulary</a></div>
      <p>Try it once with notes, once from memory and once with a follow-up question. Each week, switch roles with a conversation partner or answer both sides yourself.</p>
      <label for="notes"><strong>Your notes</strong></label><textarea id="notes" rows="3" placeholder="Write a few words you want to say, or a phrase to remember.">${escapeHTML(data.notes[index] || "")}</textarea>
    </section><section class="panel" id="listening"><p class="eyebrow">LISTENING & PRONUNCIATION</p><h2>${index === 0 ? "Your first German conversation" : "Listen, then answer"}</h2>
      ${index === 0 ? video("huwi-cjPPXU", "Introduce Yourself in Slow German") : `<p>Choose a ${band} listening exercise in Deutsch für dich. Write down the gist, replay for details, then answer a question about it out loud.</p><p>${link(resources[0][2], "Find a listening exercise")}</p>`}
      <p>Listen once for meaning. Replay a short line, pause and copy the rhythm. Then record yourself with your phone and compare the stress and vowels.</p>
      <details class="pronunciation"><summary>Quick pronunciation guide</summary><ul><li><strong>ei / ie</strong> · mein rhymes roughly with “mine.” Liebe starts with a long “ee” sound.</li><li><strong>z / w</strong> · Zeit starts with “ts.” Wasser begins like English “v.”</li><li><strong>ch</strong> · Compare the light sound in ich with the farther-back sound in Buch.</li><li><strong>ü / ö</strong> · Keep an “ee” or “eh” tongue position while rounding your lips.</li></ul></details>
    </section></div>
    <section class="panel checkpoint"><div><p class="eyebrow">${month.toUpperCase()} CHECKPOINT</p><h2>${milestone}</h2></div><label class="check"><input id="milestone" type="checkbox" ${data.checks[index] ? "checked" : ""}> Completed</label></section>
    <section id="roadmap"><div class="page-intro compact"><p class="eyebrow">JANUARY – DECEMBER 2027</p><h2>Your year in German</h2><p>Each week, review what you learned, read a short text, write five sentences, and try the speaking prompt again. Use the monthly checkpoint to decide what to revisit.</p></div>
      <div class="roadmap">${months.map(([label, stage, goal], i) => `<a href="#practice/${i}" class="panel month-card ${index === i ? "selected" : ""}" ${index === i ? 'aria-current="true"' : ""}><span>${label}</span>${level(stage)}<strong>${goal}</strong>${data.checks[i] ? '<span class="month-done">✓ Completed</span>' : ""}</a>`).join("")}</div></section>
    <section class="panel resources" id="resources"><p class="eyebrow">EXTRA PRACTICE</p><h2>Study resources</h2>
      <ul>${resources.map(([name, text, href]) => `<li>${link(href, name)}<p>${text}</p></li>`).join("")}</ul></section>`;
  byId("notes").oninput = event => {
    data.notes[index] = event.target.value;
    save();
  };
  byId("milestone").onchange = event => {
    data.checks[index] = event.target.checked;
    save();
    const monthCard = main.querySelector(".month-card.selected");
    monthCard.querySelector(".month-done")?.remove();
    if (event.target.checked) monthCard.insertAdjacentHTML("beforeend", '<span class="month-done">✓ Completed</span>');
  };
}

function route(focus = false) {
  const [page, part] = location.hash.slice(1).split("/");
  const pages = { home: renderHome, alphabet: renderAlphabet, grammar: renderGrammar, vocabulary: renderVocabulary, practice: renderPractice, speaking: renderSpeaking, challenge: renderChallenge };
  const name = Object.hasOwn(pages, page) ? page : "home";
  if (name !== "vocabulary") flashDeck = null;
  document.querySelectorAll("nav a").forEach(a => {
    if (a.hash === "#" + name) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  leaveSpeaking();
  pages[name](part);
  if (!storageAvailable) main.insertAdjacentHTML("afterbegin", '<p class="storage-message" role="status">Browser storage is unavailable. Progress may be lost when you close this page.</p>');
  const anchor = name === "practice" && ["listening", "roadmap", "resources"].includes(part) ? byId(part) : null;
  if (focus) main.focus({ preventScroll: true });
  if (anchor) anchor.scrollIntoView();
  else if (focus) window.scrollTo(0, 0);
}

main.addEventListener("click", event => {
  const speechButton = event.target.closest("[data-speak]");
  if (!speechButton) return;
  modelAudio?.pause();
  const take = byId("take");
  take?.pause();
  modelAudio = new Audio(clips[speechButton.dataset.speak] + "?voice=thorsten-1");
  modelAudio.playbackRate = Number(speechButton.dataset.rate || 1);
  modelAudio.play().catch(error => {
    if (error.name !== "AbortError") speechButton.textContent = "Audio unavailable. Try again.";
  });
});


document.querySelector(".skip").addEventListener("click", event => {
  event.preventDefault();
  main.focus();
});
window.addEventListener("hashchange", () => route(true));
updateTimer(false);
route();
setInterval(updateTimer, 250);

