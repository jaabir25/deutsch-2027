const scenes = [
  ["At the café", "A1", "Order a drink and pay.", [
    ["Was möchten Sie trinken?", "What would you like to drink?", "Einen Kaffee mit Milch, bitte."],
    ["Hier oder zum Mitnehmen?", "For here or to go?", "Zum Mitnehmen, bitte."],
    ["Möchten Sie bar oder mit Karte zahlen?", "Would you like to pay in cash or by card?", "Mit Karte, bitte. Vielen Dank!"]
  ]],
  ["On campus", "A1", "Meet a classmate for the first time.", [
    ["Hallo, wie heißt du?", "Hi, what’s your name?", "Ich heiße Sam. Und du?"],
    ["Ich heiße Anna. Was studierst du?", "I’m Anna. What do you study?", "Ich studiere Informatik."],
    ["Hast du nach der Vorlesung Zeit?", "Are you free after the lecture?", "Ja, wollen wir zusammen essen?"]
  ]],
  ["At the station", "A2", "Find a train after a delay.", [
    ["Wohin möchten Sie fahren?", "Where would you like to go?", "Ich möchte nach Hamburg fahren."],
    ["Der Zug fällt aus. Können Sie später fahren?", "The train is cancelled. Can you travel later?", "Ja. Wann fährt der nächste Zug?"],
    ["Um halb elf von Gleis vier. Haben Sie schon eine Fahrkarte?", "At half past ten from platform four. Do you already have a ticket?", "Ja. Gilt meine Fahrkarte auch für diesen Zug?"]
  ]],
  ["Weekend plans", "B1", "Negotiate a plan with a friend.", [
    ["Was würdest du am Wochenende gern machen?", "What would you like to do this weekend?", "Ich würde gern wandern gehen, wenn das Wetter gut ist."],
    ["Es soll regnen. Was hältst du von einem Museumsbesuch?", "Rain is forecast. How about visiting a museum?", "Das klingt gut, weil ich die neue Ausstellung sehen möchte."],
    ["Wann und wo sollen wir uns treffen?", "When and where shall we meet?", "Wie wäre es mit Samstag um zehn vor dem Museum?"]
  ]]
];
let micSession;
let modelAudio;

function leaveSpeaking() {
  modelAudio?.pause();
  window.speechSynthesis?.cancel();
  if (!micSession) return;
  micSession.closed = true;
  micSession.stream?.getTracks().forEach(track => track.stop());
  if (micSession.url) URL.revokeObjectURL(micSession.url);
  micSession = null;
}

function renderSpeaking(part, turn = 0, alternate = false) {
  leaveSpeaking();
  const index = indexFor(part, scenes.length);
  const [name, band, task, turns] = scenes[index];
  const [usual, other, ...followUp] = detours[index];
  const [de, en, reply] = alternate ? followUp : turns[turn];
  const session = { closed: false };
  micSession = session;
  main.innerHTML = intro("SPEAKING ROOM", "Pull up a chair.", "Rehearse a real exchange, one reply at a time. Listen to your partner, answer aloud, then compare your recording.") +
    `<div class="study-layout"><aside class="panel library"><h2>Conversations</h2>${scenes.map(([title, stage], i) => `<a class="${index === i ? "selected" : ""}" href="#speaking/${i}">${title}<small>${stage}</small></a>`).join("")}</aside>
    <section class="panel studio"><div class="section-top"><div><p class="eyebrow">ROLE-PLAY · TURN ${turn + 1} OF ${turns.length}</p><h2>${name}</h2></div>${level(band)}</div>
    <p>${task}</p><div class="partner"><p class="eyebrow">YOUR PARTNER</p><h3 lang="de">${de}</h3><div class="actions">${play(de,"Listen")}<button class="secondary" data-speak="${de}" data-rate="0.7">Play slowly</button></div><details><summary>English meaning</summary>${en}</details></div>
    <h3>Your reply</h3><p>Answer in your own words. Record a take to hear how you sound.</p>
    <button id="record" class="primary">● Record reply</button><p role="status" id="rec-status"></p><audio hidden id="take" controls></audio>
    <details class="model"><summary>Hear a sample reply</summary><p lang="de">${reply}</p>${play(reply,"Listen to the reply")}</details>
    ${turn === 0 ? `<p>Which direction did you take? Choose your partner?s next question.</p><button class="secondary" id="alternative">${other} ?</button>` : ""}
    <button class="secondary" id="next">${turn === 0 ? usual + " ?" : ""}${turn === 0 ? "" : turn < turns.length - 1 ? "Next turn →" : "Rehearse again ↻"}</button></section></div>`;
  if (turn === 0) byId("alternative").onclick = () => {
    renderSpeaking(part, 1, true);
    main.focus();
  };
  byId("next").onclick = () => {
    renderSpeaking(part, (turn + 1) % turns.length);
    main.focus();
  };
  const button = byId("record"), status = byId("rec-status"), take = byId("take");
  button.onclick = async () => {
    if (session.recorder?.state === "recording") { session.recorder.stop(); button.disabled = true; return; }
    button.disabled = true;
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) throw new Error("unsupported");
      const stream = await navigator.mediaDevices.getUserMedia({audio:true});
      if (session.closed) { stream.getTracks().forEach(track => track.stop()); return; }
      session.stream = stream;
      modelAudio?.pause();
      take.pause();
      const recorder = new MediaRecorder(stream);
      session.recorder = recorder;
      const chunks = [];
      recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
      recorder.onstop = () => {
        stream.getTracks().forEach(track => track.stop());
        if (session.closed) return;
        if (session.url) URL.revokeObjectURL(session.url);
        session.url = URL.createObjectURL(new Blob(chunks,{type:recorder.mimeType}));
        take.src = session.url;
        take.hidden = false;
        button.textContent = "Record another take";
        button.disabled = false;
        status.textContent = "Listen back, then compare with the sample reply.";
      };
      recorder.start();
      button.textContent = "■ Stop recording";
      status.textContent = "Recording on this device…";
    } catch (error) {
      session.stream?.getTracks().forEach(track => track.stop());
      status.textContent = error.name === "NotAllowedError" ? "Allow microphone access to record, or practise aloud." : "Recording needs a microphone and a supported browser on localhost or HTTPS. You can still practise aloud.";
    } finally { button.disabled = false; }
  };
}
