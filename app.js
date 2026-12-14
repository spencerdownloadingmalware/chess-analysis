/* CHESSBOARD */

const startingPosition = [
    "bR","bN","bB","bQ","bK","bB","bN","bR",
    "bP","bP","bP","bP","bP","bP","bP","bP",
    "","","","","","","","",
    "","","","","","","","",
    "","","","","","","","",
    "","","","","","","","",
    "wP","wP","wP","wP","wP","wP","wP","wP",
    "wR","wN","wB","wQ","wK","wB","wN","wR"
];

const board = document.getElementById("board");

const symbols = {
    wK:"♔", wQ:"♕", wR:"♖", wB:"♗", wN:"♘", wP:"♙",
    bK:"♚", bQ:"♛", bR:"♜", bB:"♝", bN:"♞", bP:"♟"
};

startingPosition.forEach((piece, i) => {

    const square = document.createElement("div");
    const row = Math.floor(i / 8);
    const col = i % 8;

    square.className = "square " +
        ((row + col) % 2 === 0 ? "light" : "dark");

    if (piece) {
        const img = document.createElement("img");

        img.className = "piece";
        img.alt = piece;
        img.draggable = false;

        img.src = `https://cdn.jsdelivr.net/gh/lichess-org/lila@master/public/piece/cburnett/${piece}.svg`;

        img.onerror = function() {
            this.onerror = null;
            this.remove();

            const fallback = document.createElement("span");
            fallback.textContent = symbols[piece];
            fallback.style.fontSize = "clamp(22px, 4vw, 48px)";
            fallback.style.color = piece.startsWith("w") ? "#fff" : "#171717";

            square.appendChild(fallback);
        };

        square.appendChild(img);
    }

    board.appendChild(square);
});

/* THEME SETTINGS */

const DEFAULT_COLOR = "#f39a42";
const STORAGE_KEY = "chess-main-color";

function isValidColor(color) {
    return /^#[0-9a-fA-F]{6}$/.test(color);
}

function applyColor(color, save = true) {

    if (!isValidColor(color)) return;

    document.documentElement.style.setProperty("--accent", color);

    document.getElementById("customColor").value = color;

    document.querySelectorAll(".color-option").forEach(button => {
        button.classList.toggle(
            "selected",
            button.dataset.color.toLowerCase() === color.toLowerCase()
        );
    });

    if (save) {
        try {
            localStorage.setItem(STORAGE_KEY, color);
            document.getElementById("savedStatus").textContent =
                "Changes saved automatically";
        } catch (error) {
            document.getElementById("savedStatus").textContent =
                "Could not save settings";
        }
    }
}

/* LOAD SAVED COLOR */

try {
    const savedColor = localStorage.getItem(STORAGE_KEY);

    if (savedColor && isValidColor(savedColor)) {
        applyColor(savedColor, false);
    } else {
        applyColor(DEFAULT_COLOR, false);
    }
} catch (error) {
    applyColor(DEFAULT_COLOR, false);
}

/* PRESET COLORS */

document.querySelectorAll(".color-option").forEach(button => {

    button.addEventListener("click", () => {
        applyColor(button.dataset.color);
    });

});

/* CUSTOM COLOR */

document.getElementById("customColor").addEventListener("input", event => {
    applyColor(event.target.value);
});

/* RESET COLOR */

function resetColor() {
    applyColor(DEFAULT_COLOR);
}

/* SETTINGS WINDOW */

function openSettings() {
    document.getElementById("settingsOverlay").classList.add("show");
    document.getElementById("settingsButton").classList.add("active");
}

function closeSettings() {
    document.getElementById("settingsOverlay").classList.remove("show");
    document.getElementById("settingsButton").classList.remove("active");
}

function overlayClick(event) {
    if (event.target.id === "settingsOverlay") {
        closeSettings();
    }
}

document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeSettings();
});

/* OTHER BUTTONS */

function comingSoon() {
    alert("This feature is coming soon!");
}

function scrollToSection(id) {
    document.getElementById(id).scrollIntoView({
        behavior: "smooth"
    });
}

/* SCROLL ANIMATIONS */

const observer = new IntersectionObserver(entries => {

    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
        }
    });

}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach(element => {
    observer.observe(element);
});

/* SIDEBAR NAVIGATION */

document.querySelectorAll('.sidebar a[href^="#"]').forEach(link => {

    link.addEventListener("click", () => {
        document.querySelectorAll(".sidebar .nav-item")
            .forEach(item => item.classList.remove("active"));

        link.classList.add("active");
    });

});

/* PAGE SWITCHING */

function setActiveNav(id) {
    document.querySelectorAll(".sidebar .nav-item").forEach(item => item.classList.remove("active"));
    const target = document.getElementById(id);
    if (target) target.classList.add("active");
}

function goToPage(page, navId) {
    document.getElementById("homePage").classList.toggle("hidden", page !== "home");
    document.getElementById("myGamesPage").classList.toggle("show", page === "games");
    document.getElementById("analysisPage").classList.toggle("show", page === "analysis");
    setActiveNav(navId);
}

function showMyGames() {
    goToPage("games", "myGamesNav");
    window.scrollTo({top:0,behavior:"smooth"});
}

function showAnalysis() {
    goToPage("analysis", "analysisNav");
    if (!fens.length) {
        fens = [new Chess().fen()];
        moves = [];
        ev = [];
        cl = [];
        loss = [];
        idx = 0;
        renderMoveList();
        renderBoard();
        $("currentMoveInfo").textContent = "Free analysis board. Make moves on the board to explore positions.";
        $("analysisMoveList").innerHTML = '<span style="color:var(--muted);font-size:11px">No game imported — use the board freely.</span>';
        $("accuracyBox").innerHTML = "";
        $("classTable").innerHTML = "";
    }
    window.scrollTo({top:0,behavior:"smooth"});
}

function showHome(activeId = "homeNav") {
    goToPage("home", activeId);
}

// Homepage links switch back from other pages before scrolling to their section.
document.querySelectorAll('.sidebar a[href="#home"], .sidebar a[href="#features"], .sidebar a[href="#about"]').forEach(link => {
    link.addEventListener("click", event => {
        event.preventDefault();
        showHome(link.id || "homeNav");
        const target = link.getAttribute("href").slice(1);
        if (target !== "home") setTimeout(() => document.getElementById(target)?.scrollIntoView({behavior:"smooth"}), 30);
        else window.scrollTo({top:0,behavior:"smooth"});
    });
});

/* Names shown at the top (Black) and bottom (White) of the analysis board. */
let analysisPlayers = { white: { name: "White", rating: "" }, black: { name: "Black", rating: "" } };
function setAnalysisPlayers(white, black) {
    analysisPlayers = {
        white: { name: (white && white.name) || "White", rating: white && white.rating ? String(white.rating) : "" },
        black: { name: (black && black.name) || "Black", rating: black && black.rating ? String(black.rating) : "" }
    };
    // Use the DOM directly here: this function is called during startup,
    // before the shared `$` helper is initialized later in the script.
    document.getElementById("whitePlayerName").textContent = analysisPlayers.white.name;
    document.getElementById("blackPlayerName").textContent = analysisPlayers.black.name;
    document.getElementById("whitePlayerRating").textContent = analysisPlayers.white.rating ? `(${analysisPlayers.white.rating})` : "";
    document.getElementById("blackPlayerRating").textContent = analysisPlayers.black.rating ? `(${analysisPlayers.black.rating})` : "";
}
function pgnPlayerHeaders(pgn) {
    const read = key => {
        const match = pgn.match(new RegExp('^\\s*\\[' + key + '\\s+"((?:\\\\.|[^"])*)"\\s*\\]', "mi"));
        return match ? match[1].replace(/\\\\([\\\\"])/g, "$1") : "";
    };
    return { white: read("White"), black: read("Black") };
}
setAnalysisPlayers(null, null);

/* CHESS.COM GAME IMPORT */
let importedGames = [];
let archiveMonths = [];
let archiveIndex = 0;
let importedUsername = "";
const GAMES_PER_BATCH = 3;

function importMessage(message, type="info") {
    const box = document.getElementById("importStatus");
    box.textContent = message;
    box.className = "import-status show " + type;
}

function formatGameDate(timestamp) {
    if (!timestamp) return "Date unavailable";
    return new Date(timestamp * 1000).toLocaleDateString(undefined, {year:"numeric",month:"short",day:"numeric"});
}

function getOpponent(game, username) {
    const white = game.white || {};
    const black = game.black || {};
    const isWhite = (white.username || "").toLowerCase() === username.toLowerCase();
    const opponent = isWhite ? black : white;
    return { name: opponent.username || "Unknown opponent", rating: opponent.rating || null, side: isWhite ? "White" : "Black", player: isWhite ? white : black };
}

function getPlayerResult(game, username) {
    const white = game.white || {};
    const black = game.black || {};
    const isWhite = (white.username || "").toLowerCase() === username.toLowerCase();
    const result = (isWhite ? white.result : black.result) || "";
    if (result === "win") return {label:"WIN",className:"win"};
    if (result === "checkmated" || result === "resigned" || result === "timeout" || result === "lose" || result === "abandoned" || result === "kingofthehill" || result === "threecheck") return {label:"LOSS",className:"loss"};
    if (result === "agreed" || result === "repetition" || result === "stalemate" || result === "insufficient" || result === "50move" || result === "timevsinsufficient" || result === "draw") return {label:"DRAW",className:"draw"};
    if (result === "n") return {label:"DRAW",className:"draw"};
    return {label:result ? result.replace(/_/g," ").toUpperCase() : "FINISHED",className:"draw"};
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}

function renderGames() {
    const list = document.getElementById("gamesList");
    document.getElementById("gamesHeading").textContent = importedUsername ? `Games by ${importedUsername}` : "Recent Games";
    document.getElementById("gamesCount").textContent = `${importedGames.length} games loaded`;
    if (!importedGames.length) {
        list.innerHTML = '<div class="empty-games">No games were found in the loaded archives.</div>';
        return;
    }
    list.innerHTML = importedGames.map((game,index) => {
        const opponent = getOpponent(game, importedUsername);
        const result = getPlayerResult(game, importedUsername);
        const date = formatGameDate(game.end_time || game.start_time);
        const mode = (game.time_class || game.rules || "Chess").replace(/^./, c => c.toUpperCase());
        const rating = opponent.rating ? ` · ${opponent.rating}` : "";
        return `<article class="game-row"><div class="game-players"><div class="game-opponent">vs. ${escapeHTML(opponent.name)}${escapeHTML(rating)}</div><div class="game-subtitle">${escapeHTML(date)} · ${escapeHTML(mode)} · ${escapeHTML(game.time_control || "Time control unavailable")}</div></div><span class="game-result ${result.className}">${escapeHTML(result.label)}</span><button class="game-open" type="button" data-game-index="${index}">Analyze →</button></article>`;
    }).join("");
    list.querySelectorAll("[data-game-index]").forEach(button => button.addEventListener("click", () => analyzeImportedGame(Number(button.dataset.gameIndex))));
}

async function fetchChessJson(url) {
    // Chess.com's public API does not provide browser CORS headers. Keep this
    // page as one HTML file and try independent public GET relays.
    const encoded = encodeURIComponent(url);
    const proxyUrls = [
        `https://proxy.cors.dev/${url}`,
        `https://api.allorigins.win/raw?url=${encoded}`
    ];
    const failures = [];

    for (const proxyUrl of proxyUrls) {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 25000);
        try {
            const response = await fetch(proxyUrl, {
                method: "GET",
                mode: "cors",
                credentials: "omit",
                cache: "no-store",
                headers: { "Accept": "application/json" },
                signal: controller.signal
            });

            // A relay can return its own 404 page. Do not stop here: let the
            // next relay try the same Chess.com URL.
            if (response.status === 404) {
                const body = await response.text();
                try {
                    const parsed = JSON.parse(body);
                    if (parsed && (parsed.code === 0 || parsed.status === 404 || parsed.error === "Not Found")) {
                        return null; // Chess.com account/archive really was not found.
                    }
                } catch (_) {}
                failures.push("A relay returned 404.");
                continue;
            }
            if (response.status === 429) {
                failures.push("A relay or Chess.com is rate-limiting requests.");
                continue;
            }
            if (!response.ok) {
                failures.push(`Relay returned HTTP ${response.status}.`);
                continue;
            }

            const body = await response.text();
            try {
                const data = JSON.parse(body);
                if (data && (data.code === 0 || data.status === 404) && !data.archives && !data.games) return null;
                return data;
            } catch (_) {
                failures.push("A relay returned a response that was not valid JSON.");
            }
        } catch (error) {
            failures.push(error.name === "AbortError"
                ? "A relay request timed out."
                : "A relay could not be reached (network or browser restriction).");
        } finally {
            clearTimeout(timeout);
        }
    }

    throw new Error(
        "Chess.com import could not connect through the available browser relays. " +
        "Check your connection and try again later. Details: " + failures.join(" ")
    );
}
async function fetchMonth(url) {
    const data = await fetchChessJson(url);
    if (data === null) return [];
    if (!Array.isArray(data.games)) throw new Error("Chess.com returned an unexpected game archive format.");
    return data.games;
}

async function loadNextBatch() {
    const button = document.getElementById("loadMoreButton");
    const wrap = document.getElementById("loadMoreWrap");
    if (archiveIndex >= archiveMonths.length) { wrap.style.display = "none"; return; }
    button.disabled = true;
    button.textContent = "Loading…";
    try {
        let loadedMonths = 0;
        while (archiveIndex < archiveMonths.length && loadedMonths < GAMES_PER_BATCH) {
            // Only advance after a successful response so a failed month can be retried.
            const monthUrl = archiveMonths[archiveIndex];
            const monthGames = await fetchMonth(monthUrl);
            importedGames.push(...monthGames);
            archiveIndex++;
            loadedMonths++;
        }
        importedGames.sort((a,b) => (b.end_time || b.start_time || 0) - (a.end_time || a.start_time || 0));
        renderGames();
        wrap.style.display = archiveIndex < archiveMonths.length ? "flex" : "none";
        if (!importedGames.length && archiveIndex >= archiveMonths.length) {
            importMessage("The account has public archives, but no games were returned in those archives.", "info");
        }
    } finally {
        button.disabled = false;
        button.textContent = "Load Older Games";
    }
}

async function importChessGames(event) {
    event.preventDefault();
    const input = document.getElementById("chessUsername");
    const button = document.getElementById("importButton");
    const username = input.value.trim();
    if (!/^[a-zA-Z0-9_-]{3,25}$/.test(username)) {
        importMessage("Enter a valid Chess.com username (3–25 letters, numbers, underscores, or hyphens).","error");
        return;
    }
    importedUsername = username;
    importedGames = [];
    archiveMonths = [];
    archiveIndex = 0;
    document.getElementById("gamesList").innerHTML = '<div class="empty-games">Connecting to Chess.com and finding public game archives…</div>';
    document.getElementById("loadMoreWrap").style.display = "none";
    button.disabled = true;
    button.textContent = "Searching…";
    try {
        const data = await fetchChessJson(`https://api.chess.com/pub/player/${encodeURIComponent(username.toLowerCase())}/games/archives`);
        if (data === null) throw new Error("That username could not be found, or its public game archive is unavailable.");
        if (!Array.isArray(data.archives) || !data.archives.length) {
            document.getElementById("gamesList").innerHTML = '<div class="empty-games">No public game archives were found for this username.</div>';
            document.getElementById("gamesHeading").textContent = `Games by ${username}`;
            document.getElementById("gamesCount").textContent = "0 games";
            importMessage("We found the account, but it has no available public game archives.","info");
            return;
        }
        archiveMonths = data.archives.slice().reverse();
        importMessage(`Found ${archiveMonths.length} monthly archive${archiveMonths.length === 1 ? "" : "s"}. Loading the newest games…`,"success");
        await loadNextBatch();
        if (importedGames.length) importMessage(`Successfully imported ${importedGames.length} recent games from ${username}. Load older games to see more.`,"success");
    } catch (error) {
        document.getElementById("gamesList").innerHTML = '<div class="empty-games">Could not import games. Check the username and try again.</div>';
        importMessage(error.message || "Could not connect to Chess.com. Check your internet connection and try again.","error");
    } finally {
        button.disabled = false;
        button.textContent = "Find Games →";
    }
}

document.getElementById("chessImportForm").addEventListener("submit", importChessGames);
document.getElementById("loadMoreButton").addEventListener("click", async () => {
    try {
        await loadNextBatch();
        if (importedGames.length) importMessage(`Loaded ${importedGames.length} games from ${importedUsername}.`, "success");
    } catch (error) {
        importMessage((error.message || "Unable to load more games. Please try again.") + " Your already-loaded games are still available; you can retry.", "error");
    }
});

function analyzeImportedGame(index) {
    const game = importedGames[index];
    if (!game) return;

    const pgn = (game.pgn || "").trim();
    $("analysisPgn").value = pgn;
    setAnalysisPlayers(
        { name: (game.white && game.white.username) || "White", rating: game.white && game.white.rating },
        { name: (game.black && game.black.username) || "Black", rating: game.black && game.black.rating }
    );
    showAnalysis();

    if (pgn) {
        runAnalysis();
    } else {
        setStatus("This game record does not include a PGN to analyze.", "error");
    }
}

function closeGameDetail() { document.getElementById("gameDetailOverlay").classList.remove("show"); }
function closeGameDetailFromOverlay(event) { if (event.target.id === "gameDetailOverlay") closeGameDetail(); }
async function copyGamePgn() {
    const pgn = document.getElementById("gamePgn").value;
    try {
        await navigator.clipboard.writeText(pgn);
        const button = document.getElementById("copyPgnButton");
        button.textContent = "Copied!";
        setTimeout(() => button.textContent = "Copy PGN", 1500);
    } catch {
        document.getElementById("gamePgn").select();
        document.execCommand("copy");
    }
}

function analyzeFromDetail() {
    document.getElementById("analysisPgn").value = document.getElementById("gamePgn").value;
    closeGameDetail();
    showAnalysis();
    runAnalysis();
}

document.addEventListener("keydown", event => { if (event.key === "Escape") closeGameDetail(); });


/* =====================================================
   GAME ANALYSIS (Stockfish + chess.js)
   ===================================================== */

const $ = id => document.getElementById(id);
const ANALYSIS_DEPTH = 12;   // higher = stronger but slower
const CDN = "https://cdnjs.cloudflare.com/ajax/libs/";
const PIECE_URL = "https://cdn.jsdelivr.net/gh/lichess-org/lila@master/public/piece/cburnett/";

const CLS = {
    brilliant:  {icon:"!!", label:"Brilliant",  color:"#26c2a3"},
    great:      {icon:"!",  label:"Great",      color:"#5b8baf"},
    best:       {icon:"⭐", label:"Best",       color:"#96bc4b"},
    excellent:  {icon:"👍", label:"Excellent",  color:"#96bc4b"},
    good:       {icon:"✅", label:"Good",       color:"#7ea65a"},
    book:       {icon:"📖", label:"Book",       color:"#a88865"},
    inaccuracy: {icon:"?!", label:"Inaccuracy", color:"#f7c631"},
    mistake:    {icon:"?",  label:"Mistake",    color:"#e58f2a"},
    miss:       {icon:"X",  label:"Miss",       color:"#ff7769"},
    blunder:    {icon:"??", label:"Blunder",    color:"#ca3431"}
};
const CLS_ORDER = Object.keys(CLS);

let fens = [], moves = [], ev = [], cl = [], loss = [], idx = 0, runId = 0, sf = null;
let testHistory = [], testMoves = [], testCursor = 0, testBaseIdx = 0;
let selectedTestSquare = null, pendingTestPromotion = null;
let liveEval = null, liveEvalFen = "", liveEvalRequest = 0;

function setStatus(text, type = "") {
    $("analysisStatus").textContent = text;
    $("analysisStatus").className = "analysis-status " + type;
}

/* ---- engine ---- */

async function getEngine() {
    if (sf) return sf;
    const code = await (await fetch(CDN + "stockfish.js/10.0.2/stockfish.js")).text();
    sf = new Worker(URL.createObjectURL(new Blob([code], {type: "text/javascript"})));
    sf.postMessage("uci");
    sf.postMessage("setoption name MultiPV value 2");
    return sf;
}

function searchFen(fen) {
    return new Promise(resolve => {
        const sign = fen.split(" ")[1] === "w" ? 1 : -1;
        const lines = {};
        sf.onmessage = e => {
            const l = typeof e.data === "string" ? e.data : "";
            if (l.startsWith("info") && l.includes(" pv ") && /score (cp|mate)/.test(l)) {
                const i = +(l.match(/multipv (\d+)/)?.[1] || 1);
                const [, type, v] = l.match(/score (cp|mate) (-?\d+)/);
                const n = +v;
                const uci = l.split(" pv ")[1].split(" ")[0];
                lines[i] = type === "cp"
                    ? {cp: sign * n, mate: null, uci}
                    : {cp: sign * (n > 0 ? 1 : -1) * (10000 - Math.abs(n) * 10), mate: sign * n, uci};
            }
            if (l.startsWith("bestmove")) resolve(lines);
        };
        sf.postMessage("position fen " + fen);
        sf.postMessage("go depth " + ANALYSIS_DEPTH);
    });
}

async function evalPosition(fen) {
    const c = new Chess(fen);
    if (c.game_over()) {
        const mate = c.in_checkmate();
        return {cp: mate ? (c.turn() === "w" ? -10000 : 10000) : 0, mate: mate ? 0 : null, best: null, second: null};
    }
    const L = await searchFen(fen);
    return {cp: L[1].cp, mate: L[1].mate, best: L[1].uci, second: L[2] ? L[2].cp : null};
}

async function analyzeLivePosition(fen) {
    if (liveEvalFen === fen) return;
    liveEvalFen = fen;
    liveEval = null;
    const request = ++liveEvalRequest;
    try {
        await getEngine();
        const result = await evalPosition(fen);
        if (request !== liveEvalRequest || liveEvalFen !== fen) return;
        liveEval = result;
        renderBoard();
        if (!moves.length) {
            const best = result.best ? sanFromUci(fen, result.best) : null;
            setStatus(
                best
                    ? `Position analyzed · Evaluation ${formatEval(result)} · Best move: ${best}`
                    : `Position analyzed · ${formatEval(result)}`,
                ""
            );
        }
    } catch (error) {
        if (request !== liveEvalRequest) return;
        setStatus("Could not start the chess engine. Check your internet connection and try again.", "error");
    }
}

/* ---- classification ---- */

const winPct = cp => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);   // White's win %
const PIECE_VALUE = {p: 1, n: 3, b: 3, r: 5, q: 9, k: 0};

function isSacrifice(i) {
    const m = moves[i];
    if (m.piece === "p" || m.piece === "k") return false;
    const moved = PIECE_VALUE[m.piece];
    const captured = m.captured ? PIECE_VALUE[m.captured] : 0;
    if (moved - captured < 2) return false;
    const value = p => p === "k" ? 100 : PIECE_VALUE[p];
    const attackers = new Chess(fens[i + 1]).moves({verbose: true})
        .filter(x => x.to === m.to && x.captured)
        .sort((a, b) => value(a.piece) - value(b.piece));
    if (!attackers.length) return false;
    const after = new Chess(fens[i + 1]);
    after.move(attackers[0]);
    const recapture = after.moves({verbose: true}).some(x => x.to === m.to);
    return value(attackers[0].piece) < moved || !recapture;
}

function classifyAll() {
    cl = []; loss = [];
    let prevLoss = 0;
    moves.forEach((m, i) => {
        const white = m.color === "w";
        const A = ev[i], B = ev[i + 1];
        const pov = cp => white ? winPct(cp) : 100 - winPct(cp);
        const before = pov(A.cp), after = pov(B.cp);
        const l = Math.max(0, before - after);
        const uci = m.from + m.to + (m.promotion || "");
        const isBest = uci === A.best;
        const gap = A.second == null ? 0 : before - pov(A.second);
        let c;
        if (i + 1 <= 12 && l < 3) c = "book";
        else if (l < 1.5 && before < 90 && after >= 45 && isSacrifice(i)) c = "brilliant";
        else if (isBest || l < 0.5) c = (gap >= 15 && before < 90) ? "great" : "best";
        else if (l < 2) c = "excellent";
        else if (l < 5) c = "good";
        else if (l >= 20) c = "blunder";
        else if (prevLoss >= 12) c = "miss";
        else if (l >= 10) c = "mistake";
        else c = "inaccuracy";
        cl.push(c); loss.push(l); prevLoss = l;
    });
}

/* ---- rendering ---- */

function formatEval(e) {
    if (e.mate !== null) {
        if (e.mate === 0) return e.cp > 0 ? "1-0" : "0-1";
        return (e.mate < 0 ? "-" : "") + "M" + Math.abs(e.mate);
    }
    return (e.cp >= 0 ? "+" : "") + (e.cp / 100).toFixed(1);
}

function sanFromUci(fen, uci) {
    try {
        return new Chess(fen).move({from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4]})?.san || uci;
    } catch { return uci; }
}

const squareCenter = sq => ["abcdefgh".indexOf(sq[0]) * 100 + 50, (8 - +sq[1]) * 100 + 50];

function currentTestGame() {
    return testHistory.length ? new Chess(testHistory[testCursor]) : null;
}

function updateAnalysisNavigation() {
    const testing = testHistory.length > 0;
    const length = testing ? testHistory.length - 1 : moves.length;
    const position = testing ? testCursor : idx;
    $("firstMove").disabled = $("previousMove").disabled = position === 0;
    $("nextMove").disabled = $("lastMove").disabled = position >= length;
    $("returnToGame").hidden = !testing;
}

function clearTestVariation() {
    testHistory = [];
    testMoves = [];
    testCursor = 0;
    selectedTestSquare = null;
    pendingTestPromotion = null;
    $("analysisPromotion").hidden = true;
}

function startTestVariation() {
    if (testHistory.length) return;
    testBaseIdx = idx;
    testHistory = [fens[idx] || new Chess().fen()];
    testMoves = [];
    testCursor = 0;
}

function renderBoard() {
    const testing = testHistory.length > 0;
    const c = testing ? currentTestGame() : new Chess(fens[idx] || new Chess().fen());
    const b = c.board();
    const last = testing
        ? (testCursor ? testMoves[testCursor - 1] : null)
        : (idx ? moves[idx - 1] : null);
    const selectedMoves = selectedTestSquare
        ? c.moves({square: selectedTestSquare, verbose: true})
        : [];
    const legalTargets = new Set(selectedMoves.map(m => m.to));
    let html = "";

    for (let r = 0; r < 8; r++) {
        for (let f = 0; f < 8; f++) {
            const sq = "abcdefgh"[f] + (8 - r);
            const p = b[r][f];
            const isLast = last && (sq === last.from || sq === last.to);
            const selected = selectedTestSquare === sq;
            const legalTarget = legalTargets.has(sq);
            const captureTarget = legalTarget && !!p;
            const k = !testing && idx && last && sq === last.to ? cl[idx - 1] : null;
            html += `<div data-square="${sq}" class="analysis-square ${(r + f) % 2 ? "dark" : "light"}${isLast ? " last-move" : ""}${selected ? " selected" : ""}${legalTarget ? (captureTarget ? " legal-capture" : " legal-target") : ""}">`
                + (p ? `<img draggable="false" alt="" src="${PIECE_URL}${p.color}${p.type.toUpperCase()}.svg">` : "")
                + (k ? `<i class="badge" style="background:${CLS[k].color}">${CLS[k].icon}</i>` : "")
                + `</div>`;
        }
    }
    $("analysisBoard").innerHTML = html;

    const svg = $("analysisArrows");
    svg.querySelectorAll(".bestarrow").forEach(el => el.remove());
    const currentFen = c.fen();
    const liveMode = testing || !moves.length;
    const e = liveMode
        ? (liveEvalFen === currentFen ? liveEval : null)
        : ev[idx];
    if (liveMode && liveEvalFen !== currentFen) analyzeLivePosition(currentFen);
    if (e && e.best) {
        const [x1, y1] = squareCenter(e.best.slice(0, 2));
        const [x2, y2] = squareCenter(e.best.slice(2, 4));
        const d = Math.hypot(x2 - x1, y2 - y1) || 1;
        svg.insertAdjacentHTML("beforeend",
            `<line class="bestarrow" x1="${x1}" y1="${y1}" x2="${x2 - (x2 - x1) / d * 30}" y2="${y2 - (y2 - y1) / d * 30}" stroke="#35d47a" stroke-width="14" opacity=".8" stroke-linecap="round" marker-end="url(#analysisArrowHead)"/>`);
    }

    if (e) {
        $("evalFill").style.height = winPct(e.cp) + "%";
        $("analysisEval").textContent = formatEval(e);
        $("evalTop").textContent = e.cp < 0 ? formatEval(e).replace("-", "") : "";
        $("evalBot").textContent = e.cp >= 0 ? formatEval(e).replace("+", "") : "";
    } else if (testing || !ev.length) {
        $("evalFill").style.height = "50%";
        $("analysisEval").textContent = "—";
        $("evalTop").textContent = "";
        $("evalBot").textContent = "";
    }

    $("analysisTurn").textContent = (c.turn() === "w" ? "White" : "Black") + " to move";
    if (testing) {
        const played = testMoves.slice(0, testCursor).map(m => m.san).join(" ");
        $("analysisPosition").textContent = `Test position · ${testCursor} ${testCursor === 1 ? "move" : "moves"} played`;
        $("analysisInteractionStatus").textContent = testCursor
            ? `Testing from game position ${testBaseIdx}: ${played}`
            : `Testing moves from game position ${testBaseIdx}.`;
        $("currentMoveInfo").innerHTML = e
            ? `Sandbox evaluation: <b>${formatEval(e)}</b>${e.best ? `<br>Engine best move: <b style="color:#35d47a">${sanFromUci(currentFen, e.best)}</b>` : ""}<br><span style="color:var(--muted)">Test moves do not change the imported game.</span>`
            : "Analyzing this test position with the chess engine…";
    } else {
        $("analysisPosition").textContent = idx
            ? `Move ${Math.ceil(idx / 2)} · ${last.color === "w" ? "White" : "Black"} played ${last.san}`
            : "Starting position · Move 0";
        $("analysisInteractionStatus").textContent = moves.length
            ? "Click a piece and a highlighted square to test a variation."
            : (e ? "Engine analysis ready — play moves to analyze new positions."
                 : "Engine is analyzing this position — you can still play moves.");
        let info = liveMode
            ? (e
                ? `Position evaluation: <b>${formatEval(e)}</b>${e.best ? `<br>Engine best move: <b style="color:#35d47a">${sanFromUci(currentFen, e.best)}</b>` : ""}`
                : "Analyzing this position with the chess engine…")
            : "Free analysis board. Make moves to explore positions.";
        if (!liveMode && last && cl[idx - 1]) {
            const k = cl[idx - 1], K = CLS[k];
            info = `<b style="color:${K.color};font-size:14px">${K.icon} ${last.san} is ${/^[aeiou]/i.test(K.label) ? "an" : "a"} ${K.label.toLowerCase()} move</b><br>Win chance lost: ${loss[idx - 1].toFixed(1)}%`;
            const best = ev[idx - 1]?.best;
            if (best && !["best", "great", "brilliant", "book", "excellent"].includes(k)) {
                info += `<br>Better was <b style="color:#35d47a">${sanFromUci(fens[idx - 1], best)}</b>`;
            }
        } else if (last) {
            info = `${last.san} — analyzing…`;
        }
        $("currentMoveInfo").innerHTML = info;
    }

    document.querySelectorAll(".analysis-move").forEach(el =>
        el.classList.toggle("active", !testing && +el.dataset.i === idx));
    updateAnalysisNavigation();
}

function handleAnalysisBoardClick(event) {
    const squareEl = event.target.closest("[data-square]");
    if (!squareEl || pendingTestPromotion) return;
    const target = squareEl.dataset.square;
    startTestVariation();
    const game = currentTestGame();
    const piece = game.get(target);

    if (selectedTestSquare) {
        const options = game.moves({square: selectedTestSquare, verbose: true})
            .filter(m => m.to === target);
        if (options.length) {
            if (options.some(m => m.promotion)) {
                pendingTestPromotion = {from: selectedTestSquare, to: target};
                selectedTestSquare = null;
                $("analysisPromotion").hidden = false;
                renderBoard();
                return;
            }
            makeTestMove(options[0]);
            return;
        }
    }

    selectedTestSquare = piece && piece.color === game.turn() ? target : null;
    renderBoard();
}

function makeTestMove(move) {
    const game = currentTestGame();
    const played = game.move({
        from: move.from,
        to: move.to,
        promotion: move.promotion || "q"
    });
    if (!played) return;
    testHistory = testHistory.slice(0, testCursor + 1);
    testMoves = testMoves.slice(0, testCursor);
    testHistory.push(game.fen());
    testMoves.push(played);
    testCursor++;
    selectedTestSquare = null;
    pendingTestPromotion = null;
    $("analysisPromotion").hidden = true;
    renderBoard();
}

$("analysisBoard").addEventListener("click", handleAnalysisBoardClick);
$("analysisPromotion").querySelectorAll("[data-promotion]").forEach(button => {
    button.addEventListener("click", () => {
        if (pendingTestPromotion) makeTestMove({...pendingTestPromotion, promotion: button.dataset.promotion});
    });
});
$("cancelPromotion").addEventListener("click", () => {
    pendingTestPromotion = null;
    $("analysisPromotion").hidden = true;
    renderBoard();
});
$("returnToGame").addEventListener("click", () => {
    clearTestVariation();
    idx = testBaseIdx;
    renderBoard();
});

function renderMoveList() {
    $("analysisMoveList").innerHTML = moves.map((m, i) => {
        const K = cl[i] && CLS[cl[i]];
        const num = m.color === "w" ? `${Math.floor(i / 2) + 1}. ` : "";
        return `<div class="analysis-move" data-i="${i + 1}" style="${K ? `border-left-color:${K.color}` : ""}">`
            + `<span>${num}${m.san}</span><small style="${K ? `color:${K.color}` : ""}">${K ? K.icon : ""}</small></div>`;
    }).join("");
    document.querySelectorAll(".analysis-move").forEach(el =>
        el.addEventListener("click", () => { idx = +el.dataset.i; renderBoard(); }));
}

function renderSummary() {
    const counts = {w: {}, b: {}}, sum = {w: 0, b: 0}, n = {w: 0, b: 0};
    moves.forEach((m, i) => {
        counts[m.color][cl[i]] = (counts[m.color][cl[i]] || 0) + 1;
        sum[m.color] += Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * loss[i]) - 3.1669));
        n[m.color]++;
    });
    const acc = c => n[c] ? (sum[c] / n[c]).toFixed(1) : "–";
    $("accuracyBox").innerHTML =
        `<div class="acc"><div><strong>${acc("w")}</strong>White accuracy</div><div><strong>${acc("b")}</strong>Black accuracy</div></div>`;
    $("classTable").innerHTML =
        `<table><tr><th>Move type</th><th>White</th><th>Black</th></tr>`
        + CLS_ORDER.map(k => `<tr><td style="color:${CLS[k].color}">${CLS[k].icon} ${CLS[k].label}</td><td>${counts.w[k] || 0}</td><td>${counts.b[k] || 0}</td></tr>`).join("")
        + `</table>`;
}

/* ---- main ---- */

async function runAnalysis() {
    const pgn = $("analysisPgn").value.trim();
    if (!pgn) return setStatus("Paste a PGN first.", "error");
    if (typeof Chess === "undefined") return setStatus("chess.js failed to load. Check your internet connection and reload.", "error");

    const g = new Chess();
    if (!g.load_pgn(pgn)) return setStatus("Could not read that PGN.", "error");
    const headers = pgnPlayerHeaders(pgn);
    setAnalysisPlayers(
        { name: headers.white || analysisPlayers.white.name, rating: analysisPlayers.white.rating },
        { name: headers.black || analysisPlayers.black.name, rating: analysisPlayers.black.rating }
    );
    moves = g.history({verbose: true});
    if (!moves.length) return setStatus("That PGN has no moves.", "error");

    const replay = new Chess();
    fens = [replay.fen()];
    moves.forEach(m => { replay.move({from: m.from, to: m.to, promotion: m.promotion}); fens.push(replay.fen()); });

    ev = []; cl = []; loss = []; idx = 0;
    liveEval = null; liveEvalFen = ""; liveEvalRequest++;
    clearTestVariation();
    $("accuracyBox").innerHTML = "";
    $("classTable").innerHTML = "";
    const my = ++runId, btn = $("analyzeButton");
    btn.disabled = true;
    renderMoveList();
    renderBoard();

    try {
        setStatus("Loading engine…");
        await getEngine();
        for (let i = 0; i < fens.length; i++) {
            if (my !== runId) return;
            ev[i] = await evalPosition(fens[i]);
            setStatus(`Analyzing position ${i + 1} / ${fens.length}…`);
            if (i === idx) renderBoard();
        }
        classifyAll();
        renderMoveList();
        renderSummary();
        idx = moves.length;
        renderBoard();
        setStatus(`Analysis complete (depth ${ANALYSIS_DEPTH}). Use ← → to step through.`, "success");
    } catch (err) {
        setStatus("Engine failed to load: " + (err.message || err), "error");
    } finally {
        if (my === runId) btn.disabled = false;
    }
}

$("analyzeButton").addEventListener("click", runAnalysis);
$("firstMove").addEventListener("click", () => {
    if (testHistory.length) testCursor = 0;
    else idx = 0;
    selectedTestSquare = null; renderBoard();
});
$("previousMove").addEventListener("click", () => {
    if (testHistory.length) testCursor = Math.max(0, testCursor - 1);
    else idx = Math.max(0, idx - 1);
    selectedTestSquare = null; renderBoard();
});
$("nextMove").addEventListener("click", () => {
    if (testHistory.length) testCursor = Math.min(testHistory.length - 1, testCursor + 1);
    else idx = Math.min(moves.length, idx + 1);
    selectedTestSquare = null; renderBoard();
});
$("lastMove").addEventListener("click", () => {
    if (testHistory.length) testCursor = testHistory.length - 1;
    else idx = moves.length;
    selectedTestSquare = null; renderBoard();
});

document.addEventListener("keydown", e => {
    if (!$("analysisPage").classList.contains("show") || e.target.tagName === "TEXTAREA" || (!moves.length && !testHistory.length)) return;
    if (e.key === "ArrowLeft") $("previousMove").click();
    if (e.key === "ArrowRight") $("nextMove").click();
    if (e.key === "ArrowUp") $("firstMove").click();
    if (e.key === "ArrowDown") $("lastMove").click();
});