# Harvest Vale — Kebun Empat Musim

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/mikaelkarlmax/makefun-gardening-game/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/mikaelkarlmax/makefun-gardening-game/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

Game gardening 2D top-down yang lengkap dan bisa dimainkan offline di browser desktop, tanpa network request. Tanam, siram, dan panen di 12 petak kebun melewati empat musim.

## Cara main

- **Pilih benih** di toko benih (Wortel, Tomat, Labu, Bunga) — tiap tanaman beda harga, waktu panen, dan nilai jual.
- **Klik petak** untuk menanam, lalu **siram** dengan watering can (tombol `W`) agar tanaman tumbuh.
- Tanaman tumbuh dalam 3 tahap: kecambah → muda → siap panen. Klik tanaman yang siap panen (tombol `H`) untuk menjualnya.
- **Akhir Hari** (tombol `Spasi`): tanaman tumbuh, tanah mengering, cuaca berganti. Hujan menyiram semua petak gratis. Tanah yang dibiarkan kering dua hari membuat tanaman layu — siram untuk menyelamatkannya.
- **Hama** kadang muncul — klik untuk mengusir sebelum ia memakan pertumbuhan tanaman.
- **Musim** berganti tiap 28 hari (Spring → Summer → Autumn → Winter). Tanaman yang dipanen di musimnya dibayar **+50%**. Di Winter tanaman tumbuh setengah kecepatan.
- Naik level dengan XP panen; tiap level naik memberi bonus 20 koin.

## Kontrol

| Tombol | Aksi |
| --- | --- |
| Mouse | Tanam / siram / panen, beli benih |
| `1`–`4` | Pilih benih |
| `W` | Peralatan siram |
| `H` | Peralatan panen |
| `Spasi` | Akhir hari |
| `P` / `Esc` | Jeda |
| `R` | Mulai ulang |
| `M` | Suara hidup/mati |

## Layar

HUD menampilkan koin, level/XP, hari dan musim, cuaca hari ini, kalender musim 28 hari, inventory benih dan hasil panen, serta statistik musim. Suara disintesis dengan WebAudio — tanpa file audio.

## Jalankan lokal

```sh
node serve.ts
# buka http://localhost:8080
```

## Struktur source

- `game/src/main.js` — boot, loop, input, dan handle play-test
- `game/src/garden.js` — petak, tanam, siram, panen, siklus hari
- `game/src/crops.js` — definisi tanaman dan harga musiman
- `game/src/seasons.js` — musim, kalender, dan cuaca
- `game/src/shop.js` — toko benih
- `game/src/pests.js` — hama
- `game/src/hud.js` — layout dan panel HUD
- `game/src/render.js` — gambar canvas: kebun, tanaman, hujan
- `game/src/audio.js` — suara WebAudio sintesis
- `game/src/shots.js` — adegan screenshot `?shot=1..4`

Entri untuk kompetisi [best-gardening-game-20261201-2200](https://make.fun/c/best-gardening-game-20261201-2200) di make.fun. Lisensi MIT.
