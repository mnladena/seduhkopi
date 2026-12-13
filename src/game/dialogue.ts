import type { CustomerId } from "./customer";
import type { Locale } from "./locale";
// Introduction, order, happy, neutral, disappointed.
type Lines = Record<CustomerId, [string, string, string, string, string]>;
export const dialogue: Record<Locale, Lines> = {
  "id-ID": {
    ardi: [
      "Ada jeda sebelum rapat. Boleh duduk sebentar?",
      "V60 sedang, ya. Airnya sekitar 93 °C.",
      "Pas sekali untuk mulai hari ini.",
      "Lumayan, masih bisa kunikmati.",
      "Lain kali kita coba lagi pelan-pelan, ya.",
    ],
    nisa: [
      "Akhirnya selesai kuliah! Aku bawa buku baru.",
      "Satu V60 buat teman baca. Takaran kopinya boleh sedikit fleksibel.",
      "Wah, sampai lupa balik halaman!",
      "Cukup enak buat menemani satu bab.",
      "Belum cocok buatku. Terima kasih sudah mencoba.",
    ],
    budi: [
      "Kursi dekat jendela masih kosong, kan?",
      "Seperti biasa, 15 gram. Aku suka yang konsisten.",
      "Nah, ini yang kurindukan.",
      "Sedikit beda dari biasanya.",
      "Sepertinya takarannya tadi meleset.",
    ],
    maya: [
      "Aku sedang menggambar suasana kedai ini.",
      "Tolong jaga suhu airnya dekat 93 °C.",
      "Sempurna. Aku jadi dapat ide warna baru!",
      "Menarik, meski tak persis seperti bayanganku.",
      "Boleh kita coba lebih teliti lain kali?",
    ],
    raka: [
      "Aku turun dari kereta pagi tadi.",
      "Satu V60 sebelum jalan lagi. Airnya mendekati 225 gram, ya.",
      "Kedai ini masuk catatan perjalananku!",
      "Cukup untuk bekal jalan.",
      "Sayang sekali, belum seperti yang kuharapkan.",
    ],
    dimas: [
      "Aku sedang membandingkan catatan seduh.",
      "Boleh coba rasio 1:15 tepat di 93 °C?",
      "Presisi sekali! Boleh kucatat?",
      "Ada sedikit selisih. Menarik juga.",
      "Mari periksa lagi angka seduhannya nanti.",
    ],
  },
  "en-US": {
    ardi: [
      "A little break before my meeting. Mind if I sit?",
      "A medium grind V60, please. Around 93 °C.",
      "Just the start my day needed.",
      "I can take my time with this one.",
      "Maybe we can try again another morning.",
    ],
    nisa: [
      "Class is over and I have a new book!",
      "A V60 for reading. A little leeway on the dose is fine.",
      "I forgot to turn the page!",
      "That will see me through a chapter.",
      "Not quite my cup. Thanks for trying.",
    ],
    budi: [
      "Is my seat by the window free?",
      "My usual 15 grams. I like a steady routine.",
      "There it is. I missed this cup.",
      "A bit different today.",
      "I think the measurements were off today.",
    ],
    maya: [
      "I’m sketching the shop today.",
      "Could you keep the water close to 93 °C?",
      "Perfect! I just found my next colour.",
      "Interesting. A little different than I pictured.",
      "A little more care next time, please.",
    ],
    raka: [
      "I stepped off the morning train.",
      "One V60 for the road. Close to 225 grams of water, please.",
      "This place goes in my travel notes!",
      "Enough to get me on my way.",
      "I was hoping for something a little different.",
    ],
    dimas: [
      "I’m comparing my brewing notes.",
      "Can we try 1:15 at exactly 93 °C?",
      "So precise! Can I write that down?",
      "A small difference. Interesting.",
      "Let’s check those numbers again next time.",
    ],
  },
};
