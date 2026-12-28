# Uko wasimbuza repository yose ukoresheje ZIP nshya (utakoresheje Codespaces)

## Icyitonderwa cy'umutekano
- Banza ukore backup ya repository yawe iriho ubu.
- Ntusibe repository yose kuri GitHub. Guhindura izina cyangwa gusiba repository bishobora guhagarika ihuriro rya Vercel.
- ZIP igomba gufungurwa mbere yo kohereza. Ntushyire ZIP ubwayo muri root ngo utegereze ko GitHub iyifungura.
- Ntukohereze `.env`, API keys, passwords cyangwa tokens muri repository.

## Uburyo busimbuza ibiri muri repository neza
Ubu buryo bukoresha Termux kuri Android, ntibukoresha Codespaces.

1. Kura backup: kuri GitHub fungura repository `quizmaster-`, ukore branch nshya yitwa `backup-before-5-3-1` uhereye kuri `main`.
2. Bika ZIP nshya ya RoadWise Rwanda muri telefoni, muri `Download`.
3. Fungura Termux. Shyiramo ibikoresho bikenewe:

```bash
pkg update -y && pkg install git unzip -y
termux-setup-storage
```

4. Kora aho gukorera, ufungure ZIP:

```bash
mkdir -p ~/qm-update && cd ~/qm-update
unzip -o ~/storage/downloads/Quiz-Master-Rwanda-5.3.1.zip
```

5. Kuramo repository yawe (hindura URL niba izina rya repo ritandukanye):

```bash
git clone https://github.com/mazimpakaisaie7-eng/quizmaster-.git repo
```

6. Banza usibe ibiri muri working copy ya repository, ariko usige `.git` kugira ngo ihuriro na GitHub rigumeho. Ibi bikorwa kuri folder `repo` gusa, si kuri repository yo kuri GitHub ako kanya:

```bash
cd ~/qm-update
find repo -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -R quizmaster--main/. repo/
cd repo
```

7. Reba ko dosiye nshya ziriho, hanyuma ukore commit:

```bash
git status --short
git add -A
git commit -m "Replace app with RoadWise Rwanda 5.3.1"
git push origin main
```

`git add -A` yongeramo dosiye nshya, ivugurura izisanzwe, ikanategura gukuraho izitari muri ZIP nshya. Reba neza `git status` mbere ya commit. Niba GitHub isabye kwemeza konti, koresha uburyo bwa GitHub bwo kwinjira cyangwa Personal Access Token ifite uburenganzira bwa Contents: Read and write. Ntushyire token muri code cyangwa muri ZIP.

## Nyuma yo kohereza
1. Fungura GitHub repository, urebe ko `index.html`, `questions.json`, `road-signs/`, `learning/`, `road-scenarios/` na `docs/` biriho.
2. Tegereza Vercel kurangiza deployment. Ntuhindure build settings niba deployment itabisabye.
3. Fungura site muri browser, ukore refresh ikomeye cyangwa usibe cache ya site niba igaragaza version ishaje.
4. Gerageza English, Kinyarwanda na Français; ibibazo, ibyapa, amasomo, Learning Centre na offline mode.
5. Gerageza `/ads.txt`, `/robots.txt`, `/sitemap.xml`, Pi sign-in muri Pi Browser, na GA4 Realtime.

## Icyo ugomba kumenya
Kohereza dosiye kuri GitHub ukoresheje `Add file > Upload files` byonyine ntibisiba dosiye za kera zitari muri ZIP. Kugira ngo repository ihure neza na ZIP nshya, koresha uburyo bwa `git add -A` buri hejuru cyangwa ubundi buryo bwa Git bushobora gusiba no kuvugurura dosiye mu commit imwe.
