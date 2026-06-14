const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'frontend')));

function analyzeUrl(inputUrl) {
  let score = 0;
  let reasons = [];

  try {
    const url = new URL(inputUrl);
    const hostname = url.hostname.toLowerCase();
    const fullUrl = inputUrl.toLowerCase();

    if (url.protocol !== 'https:') {
      score += 2;
      reasons.push('Website is not using HTTPS');
    }

    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) {
      score += 3;
      reasons.push('URL uses an IP address instead of a domain name');
    }

    if ((hostname.match(/-/g) || []).length >= 2) {
      score += 2;
      reasons.push('Domain contains many hyphens');
    }

    if (fullUrl.length > 75) {
      score += 1;
      reasons.push('URL is unusually long');
    }

    const suspiciousWords = [
      'login', 'verify', 'update', 'secure', 'banking',
      'account', 'free', 'bonus', 'gift', 'wallet', 'signin', 'paypal', 'otp'
    ];

    const foundWords = suspiciousWords.filter(word => fullUrl.includes(word));
    if (foundWords.length > 0) {
      score += Math.min(foundWords.length, 3);
      reasons.push(`Suspicious keywords found: ${foundWords.join(', ')}`);
    }

    if (hostname.split('.').length > 3) {
      score += 2;
      reasons.push('Too many subdomains detected');
    }

    if (fullUrl.includes('@')) {
      score += 3;
      reasons.push('URL contains @ symbol');
    }

    if (fullUrl.includes('//') && fullUrl.indexOf('//') > 8) {
      score += 2;
      reasons.push('URL contains suspicious redirect pattern');
    }

    if (hostname.includes('secure') || hostname.includes('login')) {
      score += 1;
      reasons.push('Domain tries to look trustworthy with sensitive words');
    }

    let verdict = 'Safe';
    if (score >= 7) verdict = 'Phishing';
    else if (score >= 4) verdict = 'Suspicious';

    return {
      verdict,
      score,
      reasons: reasons.length ? reasons : ['No major phishing signs detected']
    };
  } catch (error) {
    return {
      verdict: 'Invalid',
      score: 0,
      reasons: ['Entered text is not a valid URL']
    };
  }
}

app.post('/api/check-url', (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ message: 'URL is required' });
  }

  const result = analyzeUrl(url);
  res.json(result);
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Phishing detector server is running' });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
