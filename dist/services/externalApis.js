import { config } from '../config.js';
function stripHtml(input) {
    return input
        .replace(/<sup[^>]*>.*?<\/sup>/gi, '')
        .replace(/<[^>]+>/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}
export function buildAudioUrl(globalAyahNumber, reciterId = 'ar.alafasy') {
    return `${config.alquranAudioCdn}/${reciterId}/${globalAyahNumber}.mp3`;
}
/**
 * Fetches an authentic Indo-Pak Nastaleeq Quran verse from Quran.com v4 API
 * and global Ayah audio metadata from AlQuran.cloud.
 */
export async function fetchQuranVerseIndopak(surah, ayah, reciterId = 'ar.alafasy') {
    const key = `${surah}:${ayah}`;
    const [quranComRes, alquranRes] = await Promise.all([
        fetch(`${config.quranApiBase}/verses/by_key/${key}?fields=text_indopak_nastaleeq,text_indopak,text_uthmani&translations=20&word_fields=text_indopak`),
        fetch(`${config.alquranApiBase}/ayah/${key}/en.sahih`),
    ]);
    if (!quranComRes.ok) {
        throw new Error(`Quran.com API error (${quranComRes.status}) for ${key}`);
    }
    const qcData = (await quranComRes.json());
    let surahName = `Surah ${surah}`;
    let surahArabicName = '';
    let globalAyahNumber = qcData.verse.id;
    let alquranTranslation = '';
    if (alquranRes.ok) {
        const aqData = (await alquranRes.json());
        if (aqData.data) {
            globalAyahNumber = aqData.data.number ?? globalAyahNumber;
            surahName = aqData.data.surah?.englishName ?? surahName;
            surahArabicName = aqData.data.surah?.name ?? '';
            alquranTranslation = aqData.data.text ?? '';
        }
    }
    // Prefer clean Unicode Indo-Pak script (text_indopak) which renders flawlessly
    // across Noorehuda, Al Qalam, and Scheherazade without proprietary PUA glyphs.
    const rawIndopak = qcData.verse.text_indopak?.trim() ||
        qcData.verse.text_indopak_nastaleeq?.trim() ||
        qcData.verse.text_uthmani?.trim() ||
        '';
    const textIndopak = rawIndopak.replace(/[\uE000-\uF8FF]/g, '').trim();
    const qcTranslation = qcData.verse.translations?.[0]?.text
        ? stripHtml(qcData.verse.translations[0].text)
        : '';
    return {
        itemKey: `quran:${key}`,
        surahNumber: surah,
        ayahNumber: ayah,
        globalAyahNumber,
        surahName,
        surahArabicName,
        textIndopak,
        textUthmani: qcData.verse.text_uthmani?.trim() ?? '',
        translation: alquranTranslation || qcTranslation,
        translationSource: 'Saheeh International',
        reference: surahName.startsWith('Surah ') ? `${surahName} · ${key}` : `Surah ${surahName} · ${key}`,
        audioUrl: buildAudioUrl(globalAyahNumber, reciterId),
    };
}
/**
 * Fetches an authentic Hadith (Arabic + English) from the free CDN-backed
 * fawazahmed0/hadith-api (no API key, no rate limits).
 */
export async function fetchHadith(editionSlug, hadithNumber) {
    const collectionMap = {
        bukhari: { label: 'Sahih al-Bukhari', eng: 'eng-bukhari', ara: 'ara-bukhari' },
        muslim: { label: 'Sahih Muslim', eng: 'eng-muslim', ara: 'ara-muslim' },
        tirmidhi: { label: "Jami' at-Tirmidhi", eng: 'eng-tirmidhi', ara: 'ara-tirmidhi' },
        abudawud: { label: 'Sunan Abi Dawud', eng: 'eng-abudawud', ara: 'ara-abudawud' },
        nawawi: { label: 'Forty Hadith an-Nawawi', eng: 'eng-nawawi', ara: 'ara-nawawi' },
    };
    const info = collectionMap[editionSlug];
    if (!info)
        throw new Error(`Unsupported collection: ${editionSlug}`);
    const [engRes, araRes] = await Promise.all([
        fetch(`${config.hadithApiBase}/editions/${info.eng}/${hadithNumber}.min.json`),
        fetch(`${config.hadithApiBase}/editions/${info.ara}/${hadithNumber}.min.json`),
    ]);
    if (!engRes.ok || !araRes.ok) {
        throw new Error(`Hadith API error for ${editionSlug} #${hadithNumber}`);
    }
    const engData = (await engRes.json());
    const araData = (await araRes.json());
    const engEntry = engData.hadiths?.[0];
    const araEntry = araData.hadiths?.[0];
    const grade = engEntry?.grades?.[0]?.grade || (editionSlug === 'bukhari' || editionSlug === 'muslim' || editionSlug === 'nawawi' ? 'Sahih' : 'Authentic');
    const engText = (engEntry?.text ?? '').trim();
    const araText = (araEntry?.text ?? '').trim();
    // Extract narrator heuristically if present ("Narrated Abu Huraira:")
    const narratorMatch = engText.match(/^(Narrated [^:]+:|It was narrated (?:from|that) [^:]+:)/i);
    const narrator = narratorMatch ? narratorMatch[1].replace(/:$/, '') : '';
    const cleanedTranslation = narratorMatch ? engText.slice(narratorMatch[0].length).trim() : engText;
    return {
        itemKey: `hadith:${editionSlug}:${hadithNumber}`,
        hadithCollection: info.label,
        hadithNumber: String(hadithNumber),
        textIndopak: araText,
        translation: cleanedTranslation.replace(/^["'“]+|["'”]+$/g, '').trim(),
        reference: `${info.label} · #${hadithNumber}`,
        narrator,
        grade,
    };
}
//# sourceMappingURL=externalApis.js.map