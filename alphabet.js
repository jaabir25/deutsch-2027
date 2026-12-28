const alphabet = [
  ["A","aː","der Apfel","apple"],["B","beː","das Brot","bread"],["C","tseː","das Café","café"],
  ["D","deː","das Dach","roof"],["E","eː","der Elefant","elephant"],["F","ɛf","der Fisch","fish"],
  ["G","ɡeː","der Garten","garden"],["H","haː","das Haus","house"],["I","iː","der Igel","hedgehog"],
  ["J","jɔt","die Jacke","jacket"],["K","kaː","die Katze","cat"],["L","ɛl","die Lampe","lamp"],
  ["M","ɛm","die Milch","milk"],["N","ɛn","die Nase","nose"],["O","oː","das Ohr","ear"],
  ["P","peː","der Park","park"],["Q","kuː","die Quelle","spring"],["R","ɛʁ","die Rose","rose"],
  ["S","ɛs","die Sonne","sun"],["T","teː","der Tisch","table"],["U","uː","die Uhr","clock"],
  ["V","faʊ","der Vogel","bird"],["W","veː","das Wasser","water"],["X","ɪks","das Xylofon","xylophone"],
  ["Y","ˈʏpsilɔn","das Yoga","yoga"],["Z","tsɛt","die Zeit","time"],
  ["Ä","ɛː","die Äpfel","apples"],["Ö","øː","das Öl","oil"],["Ü","yː","die Tür","door"],
  ["ß","ɛsˈtsɛt","die Straße","street"]
];

function renderAlphabet() {
  main.innerHTML = intro("FIRST STEPS", "Das Alphabet", "Start with A. Listen to its name, repeat the example word, then try spelling your own name.") +
    `<section class="panel letters">
      <div class="section-top"><h2>Letters & sounds</h2><button class="secondary" id="quiz-letter">Test my ear</button></div>
      <p id="letter-hint" role="status">Choose a letter to hear its German name. The word shows how it sounds in speech.</p>
      <div id="letter-example"></div>
      <div class="letter-grid">${alphabet.map(([letter], index) =>
        `<button class="secondary" data-letter="${index}" lang="de">${letter === "ß" ? "ẞ ß" : letter + " " + letter.toLowerCase()}</button>`).join("")}</div>
      <p>Ä, Ö and Ü are vowels with umlauts. The last letter, ß, is called Eszett and sounds like a sharp “s”. You’ll usually see it inside or at the end of a word.</p>
    </section>
    <section class="panel letters"><h2>Sounds to practise</h2>
      <p>Round your lips for Ö and Ü. German W sounds like English V, and Z sounds like “ts”.</p>
      <div class="actions">${["das Wasser","die Zeit","das Öl","die Tür","die Straße"].map(word=>play(word,word)).join("")}</div>
    </section>`;
  const hint = byId("letter-hint");
  const example = byId("letter-example");
  const buttons = main.querySelectorAll("[data-letter]");
  let target = null;
  let previous = -1;
  function show(index) {
    const [letter, ipa, word, meaning] = alphabet[index];
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    example.innerHTML = `<div><strong lang="de">${letter === "ß" ? "ẞ ß" : letter + " " + letter.toLowerCase()}</strong> <span>/${ipa}/</span>
      <p lang="de">${word} · <span lang="en">${meaning}</span></p></div>
      <div class="actions">${play(letter, "Letter name")}${play(word, "Example word")}</div>`;
  }
  buttons.forEach((button, i) => button.onclick = () => {
    if (target !== null && target !== i) {
      hint.textContent = "Try again. Replay the sound and choose another letter.";
      return;
    }
    hint.textContent = target === null ? "Repeat the letter, then listen to the word." : "Richtig! Try another sound when you’re ready.";
    target = null;
    show(i);
    example.querySelector("button").click();
  });
  byId("quiz-letter").onclick = () => {
    let choice = Math.floor(Math.random() * alphabet.length);
    if (choice === previous) choice = (choice + 1) % alphabet.length;
    previous = target = choice;
    buttons.forEach(button => button.setAttribute("aria-pressed", "false"));
    hint.textContent = "Which letter did you hear? Choose it below.";
    example.innerHTML = play(alphabet[target][0], "Replay sound");
    example.querySelector("button").click();
  };
  show(0);
}
