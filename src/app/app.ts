import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterOutlet, CommonModule, FormsModule],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('urdu-translator');
  urduText: string = '';
  englishText: string = '';
  isListening: boolean = false;
  recognition: any;
  timer = 0;
  timerInterval: any;
async translate() {
  if (!this.urduText.trim()) return;
  try {
    this.englishText = 'Translating...';
    const url =`https://translate.googleapis.com/translate_a/single?client=gtx&sl=ur&tl=en&dt=t&q=${encodeURIComponent(this.urduText)}`;
    const res = await fetch(url);
    const data = await res.json();
    let result = '';
    for (let i = 0; i < data[0].length; i++) {
      result += data[0][i][0];
    }
    this.englishText = result;
  } catch (e) {
    this.englishText = 'Translate nahi ho saka, dobara try karein';
  }
}

async startListening() {
  if (this.isListening) {
    return;
  }
  const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
  if (!SpeechRecognition) {
    alert('Your browser does not support voice');
    return;
  }
  this.recognition = new SpeechRecognition();
  this.recognition.lang = 'ur-PK';
  this.recognition.continuous = false; // یہ سب سے اہم ہے، بولنا بند کرتے ہی خود رک جائے گا
  this.recognition.interimResults = true;
  this.isListening = true;

  this.recognition.onresult = (event: any) => {
    const transcript = event.results[0][0].transcript;
    this.urduText = transcript;
  };

  // جب آپ 1-2 سیکنڈ چپ ہو جائیں گے تو یہ خود چلے گا
  this.recognition.onend = () => {
    this.isListening = false;
    if (this.urduText) {
      this.translate(); // چپ ہوتے ہی خود Translate ہو جائے گا
    }
  };

  this.recognition.onerror = () => {
    this.isListening = false;
  };

  this.recognition.start();
}
  speak() {
    if (!this.urduText) return;
    const utter = new SpeechSynthesisUtterance(this.urduText);
    utter.lang = 'ur-PK';
    speechSynthesis.speak(utter);
  }

  speakEnglish() {
    if (!this.englishText) return;
    const utter = new SpeechSynthesisUtterance(this.englishText);
    utter.lang = 'en-US';
    speechSynthesis.speak(utter);
  }

  clear() {
    this.urduText = '';
    this.englishText = '';
  }
}