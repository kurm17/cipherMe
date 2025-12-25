const cipherSelect = document.getElementById("cipherSelect");
const modeSelect = document.getElementById("modeSelect");
const shiftInput = document.getElementById("shiftInput");
const morseTypeSelect = document.getElementById("morseType");
const caesarControls = document.getElementById("caesarControls");
const morseControls = document.getElementById("morseControls");

const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");

const loadJokeBtn = document.getElementById("loadJoke");
const processBtn = document.getElementById("processBtn");
// ---------- Update Parameter Controls ----------
function updateParameters() {
  if (cipherSelect.value === "caesar") {
    caesarControls.style.display = "flex";
    morseControls.style.display = "none";
  } else {
    caesarControls.style.display = "none";
    morseControls.style.display = "flex";
  }
}

cipherSelect.addEventListener("change", updateParameters);


// ---------- Caesar Cipher ----------
// Shift can be positive (right) or negative (left)
// Mode can be "encode" or "decode"
// Non-alphabetic characters are not changed
// Case is preserved
// Wraps around the alphabet
// Example: caesarCipher("Hello, World!", 3, "encode") -> "Khoor, Zruog!"
// Example: caesarCipher("Khoor, Zruog!", 3, "decode") -> "Hello, World!"
function caesarCipher(text, shift, mode) {
  if (mode === "decode") shift = -shift;

  return text.replace(/[a-z]/gi, char => {
    const start = char === char.toLowerCase() ? 97 : 65;
    return String.fromCharCode(((char.charCodeAt(0) - start + shift + 26) % 26) + start);
  });
}


// ---------- Morse Code ----------
// Mode can be "normal", "reversed", or "inverted"
// Words are separated by "/"
const morseTable = {
  "a": ".-",   "b": "-...", "c": "-.-.", "d": "-..",
  "e": ".",    "f": "..-.", "g": "--.",  "h": "....",
  "i": "..",   "j": ".---", "k": "-.-",  "l": ".-..",
  "m": "--",   "n": "-.",   "o": "---",  "p": ".--.",
  "q": "--.-", "r": ".-.",  "s": "...",  "t": "-",
  "u": "..-",  "v": "...-", "w": ".--",  "x": "-..-",
  "y": "-.--", "z": "--..",
  "0": "-----","1": ".----","2": "..---","3": "...--",
  "4": "....-","5": ".....","6": "-....","7": "--...",
  "8": "---..","9": "----."
};

// Reverse lookup table for decoding
// e.g., { ".-": "a", "-...": "b", ... }
const reverseLookup = Object.fromEntries(
  Object.entries(morseTable).map(([k,v]) => [v,k])
);
// Transform Morse code based on mode
// "reversed": reverse the order of dots and dashes
// "inverted": swap dots and dashes
// "normal": no change
function transformMorse(symbol, mode) {
  if (mode === "reversed") return symbol.split("").reverse().join("");
  if (mode === "inverted") return symbol.replace(/[.-]/g, c => c === "." ? "-" : ".");
  return symbol;
}
// Main Morse cipher function
// Mode can be "encode" or "decode"
// morseMode can be "normal", "reversed", or "inverted"

function morseCipher(text, mode, morseMode) {

  if (mode === "encode") {
    return text.toLowerCase().split("").map(ch => {
      if (ch === " ") return "/";
      const m = morseTable[ch];
      return m ? transformMorse(m, morseMode) : "";
    }).join(" ");
  }

  // decode
  return text.split(" ").map(code => {
    if (code === "/") return " ";

    if (morseMode === "reversed")
      code = code.split("").reverse().join("");
    else if (morseMode === "inverted")
      code = code.replace(/[.-]/g, c => c === "." ? "-" : ".");

    return reverseLookup[code] || "";
  }).join("");
}


// ---------- Process Button ----------
processBtn.addEventListener("click", () => {
  const cipher = cipherSelect.value;
  const mode = modeSelect.value;
  const text = inputText.value;

  let result = "";

  if (cipher === "caesar") {
    result = caesarCipher(text, parseInt(shiftInput.value), mode);
  } else {
    result = morseCipher(text, mode, morseTypeSelect.value);
  }

  outputText.value = result;
});


// ---------- Joke of the Day ----------
const cipherOptions = ["caesar", "morse"];

loadJokeBtn.addEventListener("click", () => {

  fetch("https://official-joke-api.appspot.com/random_joke")
    .then(res => res.json())
    .then(data => {

      const joke = `${data.setup} ${data.punchline}`;

      const randomCipher = cipherOptions[Math.floor(Math.random() * cipherOptions.length)];
      cipherSelect.value = randomCipher;
      updateParameters();

      let encoded = "";

      if (randomCipher === "caesar") {
        const shift = Math.floor(Math.random() * 25) + 1;
        shiftInput.value = shift;
        encoded = caesarCipher(joke, shift, "encode");
      } 
      else {
        const modes = ["normal","reversed","inverted"];
        morseTypeSelect.value = modes[Math.floor(Math.random()*modes.length)];
        encoded = morseCipher(joke,"encode",morseTypeSelect.value);
      }

      inputText.value = encoded;
      outputText.value = "";
    })
    .catch(() => inputText.value = "Error loading joke.");
});


// ---------- Copy Buttons ----------
// id: button ID
// source: textarea/input element to copy from
// Changes button text to "Copied!" temporarily
function addCopy(id, source) {
  const btn = document.getElementById(id);
  btn.addEventListener("click", async () => {
    await navigator.clipboard.writeText(source.value);
    btn.textContent = "Copied!";
    setTimeout(()=>btn.textContent="Copy " + (id.includes("Input")?"Input":"Output"),1200);
  });
}

addCopy("copyInput", inputText);
addCopy("copyOutput", outputText);
