const checkBtn = document.getElementById('checkBtn');
const urlInput = document.getElementById('urlInput');
const resultBox = document.getElementById('resultBox');
const verdictEl = document.getElementById('verdict');
const scoreEl = document.getElementById('score');
const reasonsEl = document.getElementById('reasons');
const sampleButtons = document.querySelectorAll('.sample-btn');

sampleButtons.forEach(button => {
  button.addEventListener('click', () => {
    urlInput.value = button.dataset.url;
  });
});

checkBtn.addEventListener('click', checkUrl);
urlInput.addEventListener('keypress', event => {
  if (event.key === 'Enter') {
    checkUrl();
  }
});

async function checkUrl() {
  const url = urlInput.value.trim();

  if (!url) {
    alert('Please enter a URL');
    return;
  }

  try {
    const response = await fetch('/api/check-url', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ url })
    });

    const data = await response.json();

    resultBox.classList.remove('hidden');
    verdictEl.textContent = `Verdict: ${data.verdict}`;
    scoreEl.textContent = data.score;
    reasonsEl.innerHTML = '';

    verdictEl.className = '';
    if (data.verdict === 'Safe') verdictEl.classList.add('safe');
    if (data.verdict === 'Suspicious') verdictEl.classList.add('suspicious');
    if (data.verdict === 'Phishing') verdictEl.classList.add('phishing');
    if (data.verdict === 'Invalid') verdictEl.classList.add('invalid');

    data.reasons.forEach(reason => {
      const li = document.createElement('li');
      li.textContent = reason;
      reasonsEl.appendChild(li);
    });
  } catch (error) {
    alert('Server is not running. Start backend/server.js first.');
  }
}
