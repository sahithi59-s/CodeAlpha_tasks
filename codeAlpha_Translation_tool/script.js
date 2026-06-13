// DOM Elements
const sourceText = document.getElementById('source-text');
const targetText = document.getElementById('target-text');
const sourceLang = document.getElementById('source-lang');
const targetLang = document.getElementById('target-lang');
const translateBtn = document.getElementById('translate-btn');
const swapBtn = document.getElementById('swap-btn');
const copyBtn = document.getElementById('copy-btn');
const speakBtn = document.getElementById('speak-btn');
const charCounter = document.getElementById('char-counter');
const loading = document.getElementById('loading');
const errorMessage = document.getElementById('error-message');

// API Configuration (MyMemory)
const MYMEMORY_API = "https://api.mymemory.translated.net/get";

// Character counter
sourceText.addEventListener('input', () => {
  const count = sourceText.value.length;
  charCounter.textContent = count;
  charCounter.style.color = count > 5000 ? '#c00' : '#888';
});

// Translate function
async function translateText() {
  const text = sourceText.value.trim();

  if (!text) return showError('Please enter some text to translate.');
  if (text.length > 5000) return showError('Text exceeds 5000 character limit.');

  const source = sourceLang.value === 'auto' ? 'auto' : sourceLang.value;
  const target = targetLang.value;

  if (source === target && source !== 'auto') {
    targetText.value = text;
    return;
  }

  showLoading(true);
  hideError();

  try {
    const langPair = source === 'auto' ? `|${target}` : `${source}|${target}`;
    const url = `${MYMEMORY_API}?q=${encodeURIComponent(text)}&langpair=${langPair}`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.responseStatus === 200) {
      targetText.value = data.responseData.translatedText;

      // Auto-detect language update
      if (source === 'auto' && data.responseData.detectedLanguage) {
        const detected = data.responseData.detectedLanguage;
        if (document.querySelector(`#source-lang option[value="${detected}"]`)) {
          sourceLang.value = detected;
        }
      }
    } else {
      throw new Error(data.responseDetails || 'Translation failed');
    }
  } catch (error) {
    console.error('Translation error:', error);
    showError(`Translation failed: ${error.message}. Please try again.`);
  } finally {
    showLoading(false);
  }
}

// Swap languages
function swapLanguages() {
  if (sourceLang.value === 'auto') {
    showError('Cannot swap when source is set to auto-detect.');
    return;
  }

  [sourceLang.value, targetLang.value] = [targetLang.value, sourceLang.value];
  [sourceText.value, targetText.value] = [targetText.value, sourceText.value];

  charCounter.textContent = sourceText.value.length;
}

// Copy translation
async function copyTranslation() {
  const text = targetText.value;
  if (!text) return showError('No translation to copy.');

  try {
    await navigator.clipboard.writeText(text);
    feedback(copyBtn, '✓ Copied!', '#d4edda');
  } catch {
    showError('Failed to copy. Please select and copy manually.');
  }
}

// Text-to-speech
function speakTranslation() {
  const text = targetText.value;
  if (!text) return showError('No translation to speak.');

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = targetLang.value;
  utterance.rate = 0.9;

  speakBtn.textContent = '🔊 Speaking...';
  utterance.onend = () => (speakBtn.textContent = '🔊 Listen');
  utterance.onerror = () => {
    speakBtn.textContent = '🔊 Listen';
    showError('Speech synthesis not available for this language.');
  };

  window.speechSynthesis.speak(utterance);
}

// UI Helpers
function showLoading(show) {
  loading.classList.toggle('hidden', !show);
  translateBtn.disabled = show;
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.classList.remove('hidden');
}

function hideError() {
  errorMessage.classList.add('hidden');
}

function feedback(button, message, bgColor) {
  const originalText = button.textContent;
  button.textContent = message;
  button.style.background = bgColor;
  setTimeout(() => {
    button.textContent = originalText;
    button.style.background = '';
  }, 2000);
}

// Event Listeners
translateBtn.addEventListener('click', translateText);
swapBtn.addEventListener('click', swapLanguages);
copyBtn.addEventListener('click', copyTranslation);
speakBtn.addEventListener('click', speakTranslation);

// Translate on Ctrl/Cmd + Enter
sourceText.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') translateText();
});

// Auto-translate after typing stops (debounced)
let typingTimer;
sourceText.addEventListener('input', () => {
  clearTimeout(typingTimer);
  if (sourceText.value.trim().length > 0) {
    typingTimer = setTimeout(translateText, 1500);
  }
});
