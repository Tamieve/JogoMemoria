
const tabuleiro = document.getElementById("tabuleiro");
const movimentosElemento = document.getElementById("movimentos");
const paresElemento = document.getElementById("pares");
const tempoElemento = document.getElementById("tempo");
const recordeElemento = document.getElementById("recorde");
const mensagem = document.getElementById("mensagem");

const emojis = [
    "🌸", "🦋", "💜", "🌷",
    "🐱", "🍓", "🌙", "⭐"
];

let cartas = [];
let primeiraCarta = null;
let segundaCarta = null;
let bloqueado = false;

let movimentos = 0;
let paresEncontrados = 0;
let segundos = 0;
let intervalo = null;
let iniciado = false;

let recorde = localStorage.getItem("recordeMemoria");

recordeElemento.textContent = recorde
    ? recorde + " movimentos"
    : "--";

function embaralhar(array) {
    return array.sort(() => Math.random() - 0.5);
}

function criarTabuleiro() {
    tabuleiro.innerHTML = "";

    const pares = embaralhar([...emojis, ...emojis]);

    cartas = pares.map((emoji, index) => ({
        id: index,
        emoji: emoji
    }));

    cartas.forEach(carta => {
        const elemento = document.createElement("div");

        elemento.classList.add("carta");

        elemento.innerHTML = `
            <div class="carta-inner">
                <div class="frente">?</div>
                <div class="verso">${carta.emoji}</div>
            </div>
        `;

        elemento.addEventListener("click", () => virarCarta(elemento, carta));

        tabuleiro.appendChild(elemento);
    });
}

function iniciarCronometro() {
    if (iniciado) return;

    iniciado = true;

    intervalo = setInterval(() => {
        segundos++;

        const minutos = Math.floor(segundos / 60);
        const restante = segundos % 60;

        tempoElemento.textContent =
            String(minutos).padStart(2, "0") + ":" +
            String(restante).padStart(2, "0");

    }, 1000);
}

function virarCarta(elemento, carta) {
    if (
        bloqueado ||
        elemento.classList.contains("virada") ||
        elemento.classList.contains("combinada")
    ) {
        return;
    }

    iniciarCronometro();

    elemento.classList.add("virada");

    if (!primeiraCarta) {
        primeiraCarta = { elemento, carta };
        return;
    }

    segundaCarta = { elemento, carta };

    movimentos++;

    movimentosElemento.textContent = movimentos;

    verificarPar();
}

function verificarPar() {
    if (primeiraCarta.carta.emoji === segundaCarta.carta.emoji) {

        primeiraCarta.elemento.classList.add("combinada");
        segundaCarta.elemento.classList.add("combinada");

        paresEncontrados++;

        paresElemento.textContent = paresEncontrados + "/8";

        limparSelecao();

        if (paresEncontrados === 8) {
            finalizarJogo();
        }

    } else {

        bloqueado = true;

        setTimeout(() => {
            primeiraCarta.elemento.classList.remove("virada");
            segundaCarta.elemento.classList.remove("virada");

            limparSelecao();

        }, 900);
    }
}

function limparSelecao() {
    primeiraCarta = null;
    segundaCarta = null;
    bloqueado = false;
}

function finalizarJogo() {
    clearInterval(intervalo);

    if (!recorde || movimentos < Number(recorde)) {
        localStorage.setItem("recordeMemoria", movimentos);

        recordeElemento.textContent = movimentos + " movimentos";
    }

    document.getElementById("resultado").textContent =
        `Você completou o jogo em ${movimentos} movimentos e ${tempoElemento.textContent}!`;

    setTimeout(() => {
        mensagem.classList.add("ativa");
    }, 500);
}

function reiniciarJogo() {
    clearInterval(intervalo);

    primeiraCarta = null;
    segundaCarta = null;
    bloqueado = false;

    movimentos = 0;
    paresEncontrados = 0;
    segundos = 0;
    iniciado = false;

    movimentosElemento.textContent = "0";
    paresElemento.textContent = "0/8";
    tempoElemento.textContent = "00:00";

    mensagem.classList.remove("ativa");

    criarTabuleiro();
}

document.getElementById("reiniciar")
    .addEventListener("click", reiniciarJogo);

document.getElementById("jogarNovamente")
    .addEventListener("click", reiniciarJogo);

criarTabuleiro();
