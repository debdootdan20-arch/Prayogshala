import { LanguageCode } from '../types';

export const BCP47_TAGS: Record<LanguageCode, string[]> = {
  en: ['en-IN', 'en-GB', 'en-US'],
  hi: ['hi-IN', 'hi'],
  bn: ['bn-IN', 'bn-BD', 'bn'],
  mr: ['mr-IN', 'mr'],
  ta: ['ta-IN', 'ta-LK', 'ta'],
  te: ['te-IN', 'te'],
  gu: ['gu-IN', 'gu'],
  kn: ['kn-IN', 'kn']
};

export const LANGUAGE_KEYWORDS: Record<LanguageCode, string[]> = {
  en: ['english', 'en_in', 'en_us', 'en_gb'],
  hi: ['hindi', 'hi_in', 'hi', 'हिन्दी'],
  bn: ['bengali', 'bangla', 'bn_in', 'bn_bd', 'bn', 'বাংলা'],
  mr: ['marathi', 'mr_in', 'mr', 'मराठी'],
  ta: ['tamil', 'ta_in', 'ta', 'தமிழ்'],
  te: ['telugu', 'te_in', 'te', 'తెలుగు'],
  gu: ['gujarati', 'gu_in', 'gu', 'ગુજરાતી'],
  kn: ['kannada', 'kn_in', 'kn', 'ಕನ್ನಡ']
};

export class SpeechService {
  private static synth: SpeechSynthesis | null = typeof window !== 'undefined' ? window.speechSynthesis : null;
  private static recognition: any = null;
  private static cachedVoices: SpeechSynthesisVoice[] = [];

  static initVoices(): void {
    if (!this.synth) return;
    const load = () => {
      if (this.synth) {
        this.cachedVoices = this.synth.getVoices();
      }
    };
    load();
    if (this.synth.onvoiceschanged !== undefined) {
      this.synth.onvoiceschanged = load;
    }
  }

  static isSpeechSynthesisSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  static isSpeechRecognitionSupported(): boolean {
    return typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window);
  }

  static getAvailableVoices(): SpeechSynthesisVoice[] {
    if (!this.synth) return [];
    if (this.cachedVoices.length === 0) {
      this.cachedVoices = this.synth.getVoices();
    }
    return this.cachedVoices;
  }

  static findVoiceForLanguage(lang: LanguageCode): SpeechSynthesisVoice | null {
    const voices = this.getAvailableVoices();
    if (!voices || voices.length === 0) return null;

    const candidateLocales = BCP47_TAGS[lang] || ['en-US'];
    const keywords = LANGUAGE_KEYWORDS[lang] || [];

    // 1. Match exact or prefix BCP-47 language tag
    for (const locale of candidateLocales) {
      const match = voices.find(v => v.lang.toLowerCase().replace('_', '-').startsWith(locale.toLowerCase()));
      if (match) return match;
    }

    // 2. Match voice name containing language keywords
    for (const kw of keywords) {
      const match = voices.find(v => v.name.toLowerCase().includes(kw.toLowerCase()));
      if (match) return match;
    }

    // Return null if no matching voice found for non-English language
    // (do NOT return an English voice for Hindi/Bengali, let the browser's default multilingual engine speak it)
    if (lang === 'en') {
      return voices[0] || null;
    }
    return null;
  }

  static speak(text: string, lang: LanguageCode, onEnd?: () => void, rate = 0.95): void {
    if (!this.synth) {
      if (onEnd) onEnd();
      return;
    }
    this.synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = rate;
    utterance.pitch = 1.0;

    const candidateLocales = BCP47_TAGS[lang] || ['en-US'];
    utterance.lang = candidateLocales[0];

    const matchedVoice = this.findVoiceForLanguage(lang);
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onend = () => {
      if (onEnd) onEnd();
    };

    utterance.onerror = (e) => {
      console.warn('Speech synthesis notice:', e);
      if (onEnd) onEnd();
    };

    try {
      this.synth.speak(utterance);
    } catch (err) {
      console.warn('Failed to speak utterance:', err);
      if (onEnd) onEnd();
    }
  }

  static stopSpeaking(): void {
    if (this.synth) {
      try {
        this.synth.cancel();
      } catch (e) {
        // ignore
      }
    }
  }

  static startListening(
    lang: LanguageCode,
    onResult: (transcript: string) => void,
    onError?: (err: any) => void,
    onEnd?: () => void
  ): any {
    if (!this.isSpeechRecognitionSupported()) {
      if (onError) onError(new Error('Speech recognition not supported in this browser.'));
      return null;
    }

    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const rec = new SpeechRec();
    rec.continuous = false;
    rec.interimResults = true;

    const candidateLocales = BCP47_TAGS[lang] || ['en-IN'];
    rec.lang = candidateLocales[0];

    rec.onresult = (event: any) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; ++i) {
        transcript += event.results[i][0].transcript;
      }
      onResult(transcript);
    };

    if (onError) {
      rec.onerror = (e: any) => onError(e);
    }

    if (onEnd) {
      rec.onend = onEnd;
    }

    try {
      rec.start();
      this.recognition = rec;
      return rec;
    } catch (e) {
      if (onError) onError(e);
      return null;
    }
  }

  static stopListening(): void {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (e) {
        // ignore
      }
      this.recognition = null;
    }
  }

  // Synthesized Sound FX for Physical apparatus interactions
  static playSound(type: 'click' | 'bubble' | 'drop' | 'beep' | 'success' | 'alert') {
    if (typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      const now = ctx.currentTime;

      if (type === 'click') {
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 0.04);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        osc.start(now);
        osc.stop(now + 0.05);
      } else if (type === 'bubble') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(350, now);
        osc.frequency.exponentialRampToValueAtTime(900, now + 0.08);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.09);
      } else if (type === 'drop') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(200, now + 0.07);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.07);
        osc.start(now);
        osc.stop(now + 0.08);
      } else if (type === 'alert') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.setValueAtTime(220, now + 0.15);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.36);
      } else if (type === 'success') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.setValueAtTime(659.25, now + 0.1); // E5
        osc.frequency.setValueAtTime(783.99, now + 0.2); // G5
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
        osc.start(now);
        osc.stop(now + 0.42);
      }
    } catch (err) {
      // audio context may be muted or blocked by browser policy
    }
  }
}

// Initialize voices eagerly on load
if (typeof window !== 'undefined') {
  SpeechService.initVoices();
}
