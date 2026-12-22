export function speak(text, lang = 'te-IN') {
  if (typeof window === 'undefined' || !window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== 'function') {
    return false;
  }
  const u = new window.SpeechSynthesisUtterance(text);
  u.lang = lang;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
  return true;
}

export function listen(onText, lang = 'te-IN') {
  if (typeof window === 'undefined') return false;
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) return false;
  const rec = new Recognition();
  rec.lang = lang;
  rec.onresult = (e) => {
    const transcript = e.results?.[0]?.[0]?.transcript;
    if (transcript) onText(transcript);
  };
  rec.start();
  return true;
}
