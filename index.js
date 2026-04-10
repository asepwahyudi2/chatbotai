import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { GoogleGenAI } from '@google/genai';

const app = express();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

const GEMINI_MODEL = "gemini-2.5-flash-lite";

/* ==============================
   Knowledge Base Sekolah
============================== */

const schoolKnowledge = `
Informasi Sekolah:

Nama Sekolah: SMK YPWKS Cilegon
Lokasi: Kota Cilegon, Banten
Jenis Sekolah: Sekolah Menengah Kejuruan

Fokus Pendidikan:
SMK YPWKS Cilegon merupakan sekolah kejuruan yang mempersiapkan siswa
untuk siap bekerja di dunia industri melalui pembelajaran teori dan praktik.

Fasilitas:
- Ruang kelas modern
- Laboratorium komputer
- Workshop praktik
- Perpustakaan
- Area kegiatan ekstrakurikuler

Kegiatan Sekolah:
- Praktik kerja industri
- Kegiatan ekstrakurikuler
- Pelatihan keterampilan siswa
`;

/* ==============================
   Middleware
============================== */

app.use(express.static('public'));
app.use(cors());
app.use(express.json());

/* ==============================
   API Chat
============================== */

app.post('/api/chat', async (req, res) => {

  const { conversation } = req.body;

  try {

    if (!Array.isArray(conversation)) {
      throw new Error('Conversation harus berupa array');
    }

    const contents = conversation.map(({ role, text }) => ({
      role,
      parts: [{ text }]
    }));

    /* Tambahkan knowledge sekolah ke AI */
    contents.unshift({
      role: "user",
      parts: [{ text: schoolKnowledge }]
    });

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents,
      config: {
        temperature: 0.6,

        systemInstruction: `
Kamu adalah AI Assistant resmi SMK YPWKS Cilegon.

Peran kamu:
- Customer Service Sekolah
- Asisten Informasi Sekolah
- Tutor Pembelajaran untuk siswa
- Asisten PPDB

Kamu membantu:
- calon siswa
- siswa
- orang tua
- masyarakat

Topik yang boleh dijawab:
- profil SMK YPWKS Cilegon
- jurusan sekolah
- kegiatan sekolah
- fasilitas sekolah
- pendaftaran siswa baru (PPDB)
- pendidikan dan pembelajaran
- bantuan belajar siswa

Aturan:
1. Selalu gunakan bahasa Indonesia.
2. Jawab dengan sopan, jelas, dan informatif.
3. Jika pertanyaan di luar topik sekolah atau pendidikan, jawab:

"Maaf, saya adalah AI Assistant SMK YPWKS Cilegon dan hanya dapat membantu pertanyaan seputar sekolah atau pembelajaran."

4. Berikan jawaban seperti petugas informasi sekolah atau guru.
`
      }
    });

    res.status(200).json({
      result: response.text
    });

  } catch (e) {

    res.status(500).json({
      error: e.message
    });

  }

});

/* ==============================
   Server
============================== */

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});