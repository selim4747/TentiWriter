export type HelperMode = "sahne" | "betimleme" | "tempo" | "tıkanıklık";

const TEMPLATES: Record<HelperMode, string[]> = {
  sahne: ["Sahneye bir ses, bir koku ve beklenmedik bir hareket bırak.", "Karakter bu odaya girmeden hemen önce neyi kaybetti?"],
  betimleme: ["Mekânı üç ayrıntıyla kur: ışık, yüzey, uzaktaki ses.", "Karakterin gördüğünü değil, görmekten kaçındığını da yaz."],
  tempo: ["Cümleleri kısalt. Bir eylem, bir tepki, bir sonuç sırasını dene.", "Sahneye küçük bir zaman baskısı ekle: kapı, nefes, yaklaşan ses."],
  tıkanıklık: ["Karakterin yanlış karar vermesine izin ver; doğru yol oradan çıkabilir.", "Bu sahneyi karşı karakterin gözünden iki cümleyle başlat."],
};

export function getLocalHelperSuggestion(mode: HelperMode, seed = 0): string {
  const options = TEMPLATES[mode];
  return options[Math.abs(seed) % options.length];
}
