# Ljud i Hospital Tycoon: Pixel Clinic

Effekterna och musiken är gjorda med vår lokala AI på grafikkortet: **Stable Audio Open 1.0** för effekterna och **ACE-Step v1 3.5B** för musiken. Inget är köpt, stock eller från molnet.

Varje effekt genererades i tre varianter och varje låt i två. Den bästa valdes på mått (ingen tystnad, rätt längd, inga klipp, sömmen i slingan). Effekterna är trimmade, jämnade till ungefär samma ljudstyrka och kodade som mono AAC 96 kbit/s; musiken är stereo AAC 128 kbit/s, klippt där ackorden och takten liknar början och korsövertonad, så att den går att loopa. Inga toppar över -1 dBFS.

`manifest.json` listar filerna (relativa sökvägar).

## Musik (music/)

| Fil | Längd | Prompt |
|---|---|---|
| music/spel1.m4a | 77.2 s (slinga) | instrumental, original melody, no vocals, video game soundtrack for a cozy pixel art hospital tycoon game, calm cheerful lo-fi, high quality, gentle lo-fi marimba melody, soft kalimba, warm felt piano chords, light brushed drums and a relaxed hip hop beat, soft upright bass, sunny small town morning, friendly and calm, seamless loop, C major, 86 bpm |
| music/spel2.m4a | 66.2 s (slinga) | instrumental, original melody, no vocals, video game soundtrack for a cozy pixel art hospital tycoon game, calm cheerful lo-fi, high quality, bouncy lo-fi marimba and vibraphone melody, plucked ukulele, soft clap beat, warm bass line, busy but happy hospital corridor, optimistic, seamless loop, G major, 94 bpm |
| music/spel3.m4a | 61.8 s (slinga) | instrumental, original melody, no vocals, video game soundtrack for a cozy pixel art hospital tycoon game, calm cheerful lo-fi, high quality, dreamy lo-fi marimba and soft glockenspiel melody, mellow electric piano, gentle shuffle drums, warm pads, seaside hospital at sunset, proud and peaceful, seamless loop, F major, 82 bpm |

## Effekter (sfx/)

| Fil | Längd | Prompt |
|---|---|---|
| sfx/klick.m4a | 0.06 s | A single soft short wooden tap, a fingertip clicking a small wooden button, crisp tiny click, close up, isolated |
| sfx/oppna.m4a | 0.10 s | A sheet of paper on a clipboard being flipped up quickly, short crisp paper flick, close up foley, isolated |
| sfx/stang.m4a | 0.11 s | A clipboard being set down softly on a wooden desk, short gentle tap and paper settle, close up foley, isolated |
| sfx/nej.m4a | 0.25 s | A short soft wooden bonk and a gentle low descending two note marimba boop, not possible, cute cozy video game, isolated |
| sfx/pling.m4a | 1.20 s | A soft friendly two tone hospital call chime, gentle marimba ding dong, a patient is called in, cozy video game, isolated |
| sfx/hjarta.m4a | 0.60 s | A short happy sparkle, two soft rising bell tones with a warm twinkle, a patient is cured and happy, cozy video game, isolated |
| sfx/nys.m4a | 0.13 s | A single small cute cartoon sneeze, a short comic achoo, light and funny, cozy video game, isolated |
| sfx/ambulans.m4a | 2.60 s | A tiny toy ambulance siren, short cheerful two tone wee woo played twice, soft and cute, not loud, cozy video game, isolated |
| sfx/torka.m4a | 0.75 s | A wet mop swished across a tiled floor with a little squeak, short, close up foley, isolated |
| sfx/bygg.m4a | 0.60 s | A few quick hammer taps and a screwdriver whirr, a small room being finished, cheerful carpentry, short, close up foley |
| sfx/mynt.m4a | 0.58 s | A single gold coin dropped onto a small pile of coins, bright metallic clink and short jingle, close up foley |
| sfx/kop.m4a | 0.90 s | Short happy purchase chime, two bright rising vibraphone notes with a light coin sparkle, cheerful, video game, isolated |
| sfx/gava.m4a | 1.13 s | A small gift box being opened: paper rustle and a bright magical glockenspiel sparkle rising, present unwrapped, video game, isolated |
| sfx/niva.m4a | 1.81 s | Short cheerful fanfare jingle, bright marimba, vibraphone and soft trumpets playing a quick rising happy melody ending on a major chord, the hospital grows, video game |

Skripten ligger i `tools/ljud/` (se `tools/ljud/README.md`).
