// Daftar soal. "answer" = nomor pilihan yang benar (mulai dari 0).
const questions = [
    {
        text: "Kata mana yang tepat menyambung kata ini tanpa membuatmu kalah?", word: "りんご (ringo = apel)",
        options: ["ごはん (gohan = nasi)", "ゴリラ (gorira = gorila)", "りす (risu = tupai)", "らくだ (rakuda = unta)"],
        answer: 1, explain: "ゴリラ (gorira = gorila) diawali ご (go). ごはん (gohan = nasi) juga diawali ご (go), tetapi berakhiran ん (n) sehingga kalah."
    },
    {
        text: "Kata mana yang membuat pemain langsung kalah?", word: "？？？",
        options: ["ねこ (neko = kucing)", "すいか (suika = semangka)", "きりん (kirin = jerapah)", "つくえ (tsukue = meja)"],
        answer: 2, explain: "きりん (kirin = jerapah) berakhiran ん (n)."
    },
    {
        text: "Kata mana yang tepat menyambung kata ini?", word: "ねこ (neko = kucing)",
        options: ["いぬ (inu = anjing)", "こうえん (kouen = taman)", "こあら (koara = koala)", "たこ (tako = gurita)"],
        answer: 2, explain: "こあら (koara = koala) diawali こ (ko). こうえん (kouen = taman) juga diawali こ (ko), tetapi berakhiran ん (n)."
    },
    {
        text: "Lengkapi rantai kata berikut.", word: "すいか (suika = semangka) → ？ → めがね (megane = kacamata)",
        options: ["かさ (kasa = payung)", "からす (karasu = gagak)", "くま (kuma = beruang)", "かめ (kame = kura-kura)"],
        answer: 3, explain: "かめ (kame = kura-kura) diawali か (ka), dari すいか (suika = semangka), dan berakhir め (me), untuk めがね (megane = kacamata)."
    },
    {
        text: "Dengan aturan umum huruf kecil, kata berikutnya diawali bunyi apa?", word: "でんしゃ (densha = kereta)",
        options: ["や (ya)", "し (shi)", "ん (n)", "で (de)"],
        answer: 0, explain: "Huruf kecil ゃ (ya kecil) umumnya dibaca sebagai や (ya) besar."
    },
    {
        text: "Kata mana yang tepat menyambung kata ini?", word: "からす (karasu = gagak)",
        options: ["らくだ (rakuda = unta)", "すずめ (suzume = burung pipit)", "すいせん (suisen = bunga narsis)", "かめ (kame = kura-kura)"],
        answer: 1, explain: "すずめ (suzume = burung pipit) diawali す (su). すいせん (suisen = bunga narsis) berakhiran ん (n) sehingga kalah."
    },
    {
        text: "Kata mana yang membuat pemain kalah karena diulang?", word: "ねこ (neko = kucing) → こい (koi = ikan koi) → いね (ine = tanaman padi) → ？",
        options: ["ねずみ (nezumi = tikus)", "ねぎ (negi = daun bawang)", "ねこ (neko = kucing)", "ねつ (netsu = demam)"],
        answer: 2, explain: "ねこ (neko = kucing) sudah disebut di awal rantai."
    },
    {
        text: "Seperti contoh dari kelas, kata mana yang menyambung kata ini?", word: "Sikat",
        options: ["Tas", "Ikan", "Atap", "Katsu"],
        answer: 3, explain: "Bunyi terakhir Sikat adalah kat, jadi disambung Katsu."
    }
];

const $ = id => document.getElementById(id);
let current = 0, started = false, page = 0;
let picks = [], checked = []; // jawaban tiap soal disimpan agar bisa maju mundur

const countCorrect = () => questions.filter((q, i) => checked[i] && picks[i] === q.answer).length;

// Perbesar atau perkecil isi (zoom) supaya pas di kotak tanpa scroll.
// Semua ukuran di CSS memakai px, jadi yang diubah adalah zoom-nya.
function fit() {
    const box = document.querySelector("main > section:not([hidden]) .fit:not([hidden])");
    if (!box) return;
    let skala = Math.min(30, Math.max(16, window.innerWidth / 45)) / 16;
    box.style.zoom = skala;
    while (box.scrollHeight > box.clientHeight && skala > 0.55) {
        skala -= 0.03;
        box.style.zoom = skala;
    }
}

// Di slide pembuka, judul ada di dalam kotak, jadi judul luar disembunyikan
function updateLogo() {
    const onCover = !$("menu").hidden && page === 0;
    $("logo").classList.toggle("away", onCover);
}

// Slide penutup
let closingPage = 0;
function goClosing(n) {
    const pages = document.querySelectorAll(".cpage");
    closingPage = Math.max(0, Math.min(n, pages.length - 1));
    pages.forEach((p, i) => p.hidden = i !== closingPage);
    $("cPage").textContent = `${closingPage + 1} / ${pages.length}`;
    $("cPrevBtn").disabled = closingPage === 0;
    $("cNextBtn").disabled = closingPage === pages.length - 1;
    fit();
}

// Menu Latihan: lanjutkan yang sedang berjalan, atau mulai baru
function openPractice() {
    if (!started) start();
    else show(current < questions.length ? "quiz" : "result");
}

function show(id) {
    ["menu", "quiz", "result", "closing"].forEach(s => $(s).hidden = s !== id);
    $("tabMateri").classList.toggle("active", id === "menu");
    $("tabLatihan").classList.toggle("active", id === "quiz" || id === "result");
    $("tabPenutup").classList.toggle("active", id === "closing");
    updateLogo();
    fit();
}

function start() {
    current = 0; picks = []; checked = []; started = true;
    loadQuestion();
    show("quiz");
}

function loadQuestion() {
    const q = questions[current];
    const done = checked[current];
    $("number").textContent = `SOAL ${current + 1}/${questions.length}`;
    $("score").textContent = `BENAR ${countCorrect()}`;
    $("progress").style.width = `${((current + 1) / questions.length) * 100}%`;
    $("question").textContent = q.text;
    $("word").textContent = q.word;
    $("answers").innerHTML = "";

    q.options.forEach((label, i) => {
        const button = document.createElement("button");
        button.className = "option";
        button.textContent = label;
        if (done) {
            button.disabled = true;
            if (i === q.answer) button.classList.add("correct");
            else if (i === picks[current]) button.classList.add("wrong");
        } else if (i === picks[current]) {
            button.classList.add("selected");
        }
        button.addEventListener("click", () => { picks[current] = i; loadQuestion(); });
        $("answers").appendChild(button);
    });

    $("feedback").textContent = done
        ? (picks[current] === q.answer
            ? "✔ BENAR! " + q.explain
            : "✘ SALAH. " + q.explain)
        : "";
    $("checkBtn").hidden = !!done;
    $("backQBtn").disabled = current === 0;
    $("nextBtn").textContent = current === questions.length - 1 ? "Lihat Hasil >" : "Next >";
    fit();
}

function check() {
    if (picks[current] === undefined) { $("feedback").textContent = "Pilih jawaban dahulu"; fit(); return; }
    checked[current] = true;
    loadQuestion();
}

function previous() {
    if (current > 0) { current--; loadQuestion(); }
}

function next() {
    if (current < questions.length - 1) { current++; return loadQuestion(); }
    const score = countCorrect();
    current = questions.length; // posisi halaman hasil
    $("final").textContent = `${score} / ${questions.length}`;
    $("message").textContent =
        score === questions.length ? "Sempurna! Kamu sudah paham shiritori." :
            score >= 5 ? "Bagus! Sedikit lagi sempurna." : "Tidak apa-apa, ini hanya latihan. Coba lagi.";
    show("result");
}

function reviewQuestions() {
    current = questions.length - 1;
    loadQuestion();
    show("quiz");
}

// Slide materi
const slides = document.querySelectorAll(".slide");

function goTo(n) {
    page = Math.max(0, Math.min(n, slides.length - 1));
    slides.forEach((s, i) => s.hidden = i !== page);
    $("page").textContent = `${page + 1} / ${slides.length}`;
    $("prevBtn").disabled = page === 0;
    $("forwardBtn").disabled = page === slides.length - 1;
    updateLogo();
    fit();
}

$("prevBtn").addEventListener("click", () => goTo(page - 1));
$("forwardBtn").addEventListener("click", () => goTo(page + 1));
document.addEventListener("keydown", e => {
    if (!$("quiz").hidden) {
        if (e.key === "ArrowRight" || e.key === "PageDown") next();
        if (e.key === "ArrowLeft" || e.key === "PageUp") previous();
        return;
    }
    if (!$("closing").hidden) {
        if (e.key === "ArrowRight" || e.key === "PageDown") goClosing(closingPage + 1);
        if (e.key === "ArrowLeft" || e.key === "PageUp") goClosing(closingPage - 1);
        return;
    }
    if ($("menu").hidden) return;
    if (e.key === "ArrowRight" || e.key === "PageDown") goTo(page + 1);
    if (e.key === "ArrowLeft" || e.key === "PageUp") goTo(page - 1);
});
$("fullBtn").addEventListener("click", () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => { });
});
$("backBtn").addEventListener("click", () => { show("menu"); goTo(0); });
goTo(0);
goClosing(0);
show("menu");
$("tabPenutup").addEventListener("click", () => { show("closing"); goClosing(0); });
$("cPrevBtn").addEventListener("click", () => goClosing(closingPage - 1));
$("cNextBtn").addEventListener("click", () => goClosing(closingPage + 1));

window.addEventListener("resize", fit);
document.fonts?.ready.then(fit);
$("tabMateri").addEventListener("click", () => show("menu"));
$("tabLatihan").addEventListener("click", openPractice);
$("startBtn").addEventListener("click", openPractice);
$("retryBtn").addEventListener("click", start);
$("checkBtn").addEventListener("click", check);
$("nextBtn").addEventListener("click", next);
$("backQBtn").addEventListener("click", previous);
$("reviewBtn").addEventListener("click", reviewQuestions);
