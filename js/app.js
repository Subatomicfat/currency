const fromCurrency = document.getElementById("fromCurrency");
const toCurrency = document.getElementById("toCurrency");
const convertBtn = document.getElementById("convert");
const result = document.getElementById("result");
const amount = document.getElementById("amount");
const calcTotal = document.getElementById("calcTotal");
const totalPrice = document.getElementById("totalPrice");
const pricePerNight = document.getElementById("pricePerNight");
const currencyLabel = document.getElementById("currency");

const BASE_PRICE_USD = 100; // preço base fixo em USD

// ======== FUNÇÃO PARA CARREGAR MOEDAS ==========
async function loadCurrencies() {
  try {
    const res = await fetch("https://api.frankfurter.app/currencies");
    const data = await res.json();

    const symbols = Object.keys(data);
    symbols.forEach(sym => {
      const opt1 = document.createElement("option");
      const opt2 = document.createElement("option");
      opt1.value = opt2.value = sym;
      opt1.textContent = opt2.textContent = `${sym} - ${data[sym]}`;
      fromCurrency.appendChild(opt1);
      toCurrency.appendChild(opt2);
    });

    fromCurrency.value = "USD";
    toCurrency.value = "USD"; // começa com USD
  } catch (err) {
    result.textContent = "❌ Erro ao carregar moedas.";
  }
}

// ======== CONVERSÃO MANUAL ==========
async function convertCurrency() {
  const from = fromCurrency.value;
  const to = toCurrency.value;
  const val = parseFloat(amount.value);

  if (!val) {
    result.textContent = "Digite um valor válido.";
    return;
  }

  try {
    const res = await fetch(`https://api.frankfurter.app/latest?amount=${val}&from=${from}&to=${to}`);
    const data = await res.json();
    const rate = data.rates[to];
    result.textContent = `${val} ${from} = ${rate.toFixed(2)} ${to}`;
  } catch {
    result.textContent = "❌ Erro na conversão.";
  }
}

// ======== ATUALIZA O PREÇO POR NOITE ==========
async function updateNightPrice() {
  const selectedCurrency = toCurrency.value;

  if (selectedCurrency === "USD") {
    pricePerNight.textContent = BASE_PRICE_USD.toFixed(2);
    currencyLabel.textContent = "USD";
    return;
  }

  try {
    const res = await fetch(`https://api.frankfurter.app/latest?amount=${BASE_PRICE_USD}&from=USD&to=${selectedCurrency}`);
    const data = await res.json();
    const converted = data.rates[selectedCurrency];

    pricePerNight.textContent = converted.toFixed(2);
    currencyLabel.textContent = selectedCurrency;
  } catch {
    pricePerNight.textContent = BASE_PRICE_USD;
    currencyLabel.textContent = "USD";
  }
}

// ======== CALCULAR TOTAL DA RESERVA ==========
async function calcularReserva() {
  const checkin = new Date(document.getElementById("checkin").value);
  const checkout = new Date(document.getElementById("checkout").value);

  if (!checkin || !checkout || checkout <= checkin) {
    totalPrice.textContent = "⚠️ Selecione datas válidas.";
    return;
  }

  const nights = (checkout - checkin) / (1000 * 60 * 60 * 24);
  const currentCurrency = toCurrency.value;
  const priceNight = parseFloat(pricePerNight.textContent);

  const total = priceNight * nights;
  totalPrice.textContent = `💰 Total (${nights} noites): ${total.toFixed(2)} ${currentCurrency}`;
}

// ======== EVENTOS ==========
convertBtn.addEventListener("click", convertCurrency);
calcTotal.addEventListener("click", calcularReserva);
toCurrency.addEventListener("change", updateNightPrice);

loadCurrencies();
