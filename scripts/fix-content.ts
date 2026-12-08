// One-off content fixes from the 2026-12-08 review (Google Doc "Visszajelzések az oldalról", tabs Gellért + Zsuzsa).
// Spec: docs/superpowers/specs/2026-12-08-review-fixes-design.md
// Applies the same changes to content/*.json and to an already seeded database.
//   JSON only:  node scripts/fix-content.ts --json
//   JSON + DB:  npx payload run scripts/fix-content.ts --disable-transpile   (DATABASE_URL from env)
// Idempotent: a rule that no longer matches is reported and skipped. The CLI cannot bust the Next cache,
// so redeploy after a DB run. ponytail: delete this file once it has run on production.
import { readFileSync, writeFileSync } from "node:fs";

type Locale = "ro" | "en" | "hu";
type Rule = { c: string; l: Locale; find: string | RegExp; to: string; slug?: string };
const LOCALES: Locale[] = ["ro", "en", "hu"];
const ALL = ["team", "services", "conditions", "tests", "faq", "prices", "locations", "legal"];

const RULES: Rule[] = [
  // Founder surname: "Vajda" (the old site's URLs already used it).
  ...ALL.flatMap((c) => LOCALES.map((l) => ({ c, l, find: /Vaida/g, to: "Vajda" }))),

  // ---------- Romanian review 1–20 (+ en/hu of the same texts) ----------
  // 3, 7: autism spectrum terminology
  ...["services", "conditions", "team", "tests"].map((c) => ({ c, l: "ro" as const, find: /(ulbur(?:ării|ări|area|are)) de spectru autist/g, to: "$1 din spectrul autist" })),
  // 12: adult psychiatry summary
  { c: "services", slug: "psihiatrie-adulti", l: "ro", find: "Consultație inițială, control și tratament pentru depresie, anxietate, tulburări de somn și altele.", to: "Consultații inițiale, consultații de control și tratament pentru depresie, anxietate, tulburări de somn și alte afecțiuni psihice." },
  { c: "services", slug: "psihiatrie-adulti", l: "en", find: "Initial consultation, follow-up and treatment for depression, anxiety, sleep disorders and more.", to: "Initial consultations, follow-up consultations and treatment for depression, anxiety, sleep disorders and other mental health conditions." },
  { c: "services", slug: "psihiatrie-adulti", l: "hu", find: "Első konzultáció, kontroll és kezelés depresszió, szorongás, alvászavarok és más problémák esetén.", to: "Első konzultáció, kontrollvizsgálatok és kezelés depresszió, szorongás, alvászavarok és más pszichés zavarok esetén." },
  // 15: adult psychiatry intro
  { c: "services", slug: "psihiatrie-adulti", l: "ro", find: /^Medicii noștri psihiatri evaluează[\s\S]*$/, to: "În cadrul consultațiilor psihiatrice, medicii noștri realizează evaluarea clinică, stabilesc diagnosticul și elaborează un plan de tratament individualizat, în funcție de nevoile fiecărui pacient. Consultațiile se desfășoară într-un mediu sigur și confidențial, în limba română, maghiară sau engleză." },
  { c: "services", slug: "psihiatrie-adulti", l: "en", find: /^Our psychiatrists assess[\s\S]*$/, to: "During psychiatric consultations, our doctors carry out a clinical assessment, establish the diagnosis and draw up an individualised treatment plan based on each patient's needs. Consultations take place in a safe and confidential setting, in Romanian, Hungarian or English." },
  { c: "services", slug: "psihiatrie-adulti", l: "hu", find: /^Pszichiáter szakorvosaink felmérik[\s\S]*$/, to: "A pszichiátriai konzultációk során orvosaink klinikai vizsgálatot végeznek, felállítják a diagnózist, és az egyes páciensek igényeihez igazított, egyéni kezelési tervet dolgoznak ki. A konzultációk biztonságos és bizalmas környezetben zajlanak, magyar, román vagy angol nyelven." },
  // 4: adult psychiatry steps without durations
  { c: "services", slug: "psihiatrie-adulti", l: "ro", find: "Consultația inițială (45 de minute): discutăm istoricul, simptomele și ce vă aduce la noi.", to: "Consultația inițială: discutăm istoricul medical, simptomele și motivele prezentării la consultație." },
  { c: "services", slug: "psihiatrie-adulti", l: "en", find: "Initial consultation (45 minutes): we discuss your history, your symptoms and what brings you to us.", to: "Initial consultation: we discuss your medical history, your symptoms and the reasons for your visit." },
  { c: "services", slug: "psihiatrie-adulti", l: "hu", find: "Első konzultáció (45 perc): megbeszéljük az előzményeket, a tüneteket és azt, hogy mi hozta Önt hozzánk.", to: "Első konzultáció: megbeszéljük a kórelőzményt, a tüneteket és a jelentkezés okát." },
  { c: "services", slug: "psihiatrie-adulti", l: "ro", find: "Control la 30 de zile (30 de minute) pentru a urmări evoluția și a ajusta tratamentul.", to: "Consultația de control: urmărim evoluția și ajustăm tratamentul, dacă este necesar." },
  { c: "services", slug: "psihiatrie-adulti", l: "en", find: "Follow-up after 30 days (30 minutes) to monitor progress and adjust the treatment.", to: "Follow-up consultation: we monitor progress and adjust the treatment if needed." },
  { c: "services", slug: "psihiatrie-adulti", l: "hu", find: "Kontroll 30 nap után (30 perc) a fejlődés nyomon követésére és a kezelés szükség szerinti módosítására.", to: "Kontrollvizsgálat: nyomon követjük a javulást, és szükség esetén módosítjuk a kezelést." },
  // 17: paediatric psychiatry intro
  { c: "services", slug: "psihiatrie-pediatrica", l: "ro", find: /^Copiii sunt primiți[\s\S]*$/, to: "Oferim evaluare și sprijin specializat pentru copii și adolescenți, într-un cadru adaptat nevoilor lor de dezvoltare. Colaborăm cu părinții și, atunci când este necesar, cu instituțiile de învățământ, pentru o abordare cât mai potrivită fiecărui copil." },
  { c: "services", slug: "psihiatrie-pediatrica", l: "en", find: /^Children are welcomed[\s\S]*$/, to: "We offer assessment and specialised support for children and adolescents, in a setting adapted to their developmental needs. We work with parents and, when needed, with schools, to find the most suitable approach for each child." },
  { c: "services", slug: "psihiatrie-pediatrica", l: "hu", find: /^A gyermekeket számukra[\s\S]*$/, to: "Gyermekeknek és serdülőknek nyújtunk vizsgálatot és szakszerű támogatást, a fejlődési szükségleteikhez igazított környezetben. Együttműködünk a szülőkkel, és szükség esetén az oktatási intézményekkel is, hogy minden gyermek a számára legmegfelelőbb ellátást kapja." },
  // 18: clinical psychology intro
  { c: "services", slug: "psihologie-clinica", l: "ro", find: /^Psihologii clinicieni realizează[\s\S]*$/, to: "Realizăm evaluări psihologice complexe, utilizând instrumente și teste standardizate, și redactăm rapoarte psihologice necesare pentru diagnosticul clinic, comisii de expertiză, încadrarea în grad de handicap sau orientarea școlară și profesională. Fiecare evaluare este realizată cu rigoare profesională și adaptată nevoilor persoanei evaluate. Evaluările sunt disponibile în limba română și maghiară." },
  { c: "services", slug: "psihologie-clinica", l: "en", find: /^Our clinical psychologists carry out[\s\S]*$/, to: "We carry out comprehensive psychological assessments using standardised instruments and tests, and write the psychological reports needed for clinical diagnosis, expert committees, disability assessment or school and vocational guidance. Each assessment is carried out with professional rigour and tailored to the needs of the person being assessed. Assessments are available in Romanian and Hungarian." },
  { c: "services", slug: "psihologie-clinica", l: "hu", find: /^Klinikai pszichológusaink standardizált[\s\S]*$/, to: "Átfogó pszichológiai vizsgálatokat végzünk standardizált eszközökkel és tesztekkel, és elkészítjük a klinikai diagnózishoz, a szakértői bizottságokhoz, a fogyatékossági besoroláshoz vagy az iskolai és pályaorientációhoz szükséges pszichológiai szakvéleményt. Minden vizsgálatot szakmai alapossággal, a vizsgált személy igényeihez igazítva végzünk. A vizsgálatok magyar és román nyelven érhetők el." },
  // 8, 10: psychotherapy without durations
  { c: "services", slug: "psihoterapie", l: "ro", find: "Ședințele durează 60 de minute și au loc la cabinet sau online.", to: "Ședințele au loc la cabinet sau online." },
  { c: "services", slug: "psihoterapie", l: "en", find: "Sessions last 60 minutes and take place at the clinic or online.", to: "Sessions take place at the clinic or online." },
  { c: "services", slug: "psihoterapie", l: "hu", find: "és tartós változásokat építsen fel. Az ülések 60 percesek, és a rendelőben vagy online zajlanak.", to: "és tartós változást érjen el. Az ülések a rendelőben vagy online zajlanak." },
  { c: "services", slug: "psihoterapie", l: "ro", find: "Ședințe regulate de 60 de minute, la cabinet sau online.", to: "Ședințe regulate, la cabinet sau online." },
  { c: "services", slug: "psihoterapie", l: "en", find: "Regular 60-minute sessions, at the clinic or online.", to: "Regular sessions, at the clinic or online." },
  { c: "services", slug: "psihoterapie", l: "hu", find: "Rendszeres, 60 perces ülések a rendelőben vagy online.", to: "Rendszeres ülések a rendelőben vagy online." },
  // 4, 10: FAQ answer without durations
  { c: "faq", l: "ro", find: "Consultația inițială durează 45 de minute, controlul 30 de minute, iar o ședință de terapie 60 de minute.", to: "Durata consultațiilor și a ședințelor diferă în funcție de specialist și de tipul serviciului. Vă informăm la programare." },
  { c: "faq", l: "en", find: "The initial consultation lasts 45 minutes, a check-up 30 minutes, and a therapy session 60 minutes.", to: "The length of consultations and sessions depends on the specialist and the type of service. We will tell you when you book." },
  { c: "faq", l: "hu", find: "Az első konzultáció 45 percig, a kontroll 30 percig, egy terápiás ülés pedig 60 percig tart.", to: "A konzultációk és ülések időtartama a szakembertől és a szolgáltatás típusától függ. Bejelentkezéskor tájékoztatjuk." },

  // ---------- Hungarian review (Zsuzsa) ----------
  // Services
  { c: "services", l: "hu", find: /^Felnőtt pszichiátria$/, to: "Felnőttpszichiátria" },
  { c: "services", l: "hu", find: /^Otthon vagy online$/, to: "Otthoni és online konzultáció" },
  { c: "services", l: "hu", find: "Konzultációk az Ön otthonában Kolozsváron és környékén, vagy távolról.", to: "Kolozsváron és környékén házhoz megyünk, de online is konzultálhat velünk." },
  { c: "services", l: "hu", find: "Pszichológiai felmérések, tesztek és jelentések diagnózishoz vagy bizottságok számára.", to: "Pszichológiai vizsgálatok, tesztek és szakvélemények diagnózishoz, iskolai vagy bizottsági eljáráshoz." },
  { c: "services", l: "hu", find: "Gyermekek felmérése és támogatása", to: "Gyermekek vizsgálata és támogatása" },
  { c: "services", l: "hu", find: "Teljes körű felmérés,", to: "Teljes körű vizsgálat," },
  { c: "services", l: "hu", find: "Beavatkozási terv és rendszeres kontrollok; iratok az iskola számára vagy a CES-dosszié részére.", to: "Terápiás terv és rendszeres kontrollok; iratok az iskolának vagy a CES-dossziéhoz." },
  { c: "services", l: "hu", find: "Diagnosztikai célú felmérés orvosi javaslatra", to: "Diagnosztikai célú vizsgálat orvosi javaslatra" },
  { c: "services", l: "hu", find: "A figyelem, a fejlődés vagy a kognitív funkciók felmérése", to: "A figyelem, a fejlődés vagy a kognitív funkciók vizsgálata" },
  { c: "services", l: "hu", find: "akiknek pszichológiai jelentésre van szükségük", to: "akiknek pszichológiai szakvéleményre van szükségük" },
  { c: "services", l: "hu", find: "Kezdeti interjú és a felmérés céljának meghatározása.", to: "Első beszélgetés, amelyen tisztázzuk a vizsgálat célját." },
  { c: "services", l: "hu", find: "az írásos jelentés átadása", to: "az írásos szakvélemény átadása" },
  { c: "services", l: "hu", find: "Azok, akik angol vagy magyar nyelvű ülést részesítenek előnyben", to: "Akik magyarul vagy angolul szeretnének terápiába járni" },
  { c: "services", l: "hu", find: "Beszéd- és nyelvi zavarok felmérése és terápiája.", to: "Beszéd- és nyelvi zavarok vizsgálata és terápiája." },
  { c: "services", l: "hu", find: "A korai beavatkozás sokat számít.", to: "Minél korábban kezdjük, annál jobb." },
  { c: "services", l: "hu", find: "vizsgálnak és terápiáznak a kiejtés, a nyelvi megértés", to: "vizsgálnak és fejlesztenek a kiejtés, a beszédértés" },
  { c: "services", l: "hu", find: /^Nyelvi fejlődés késése$/, to: "Megkésett beszédfejlődés" },
  { c: "services", l: "hu", find: /^Dadogás és a beszédritmus zavarai$/, to: "Dadogás, hadarás" },
  { c: "services", l: "hu", find: "Logopédiai felmérés és beszélgetés a szülőkkel.", to: "Logopédiai vizsgálat és beszélgetés a szülőkkel." },
  { c: "services", l: "hu", find: "Betegek, akik válsághelyzetben nem tudnak utazni", to: "Akik krízishelyzetben nem tudnak eljönni a rendelőbe" },
  { c: "services", l: "hu", find: "Felhív minket, és megbeszéljük a konzultáció típusát, valamint a címet vagy a platformot.", to: "Telefonon megbeszéljük, hogy otthoni vagy online konzultációra van szüksége, és egyeztetjük a címet vagy az online elérhetőséget." },
  { c: "services", l: "hu", find: "Kontrollokkal vagy ülésekkel folytatjuk, otthon, online vagy a rendelőben.", to: "A kontrollok és ülések igény szerint otthon, online vagy a rendelőben folytatódnak." },
  // Prices
  { c: "prices", l: "hu", find: /^Pszichoterápia gyerekeknek$/, to: "Pszichoterápia gyermekeknek" },
  { c: "prices", l: "hu", find: /^A5 igazolás$/, to: "A5-ös igazolás" },
  // Locations
  { c: "locations", l: "hu", find: "Zambilei utca 3., Gheorgheni negyed", to: "Zambilei utca 3. (Györgyfalvi negyed)" },
  // FAQ
  { c: "faq", l: "hu", find: ", és foglaljon a CAS által finanszírozott időpontot.", to: ", és foglaljon időpontot." },
  { c: "faq", l: "hu", find: "Miért halasztják el az Egészségbiztosítási Pénztáron keresztüli időpontokat?", to: "Miért kell néha várni a CAS-os időpontra?" },
  { c: "faq", l: "hu", find: /^Az Egészségbiztosítási Pénztár forrásai korlátozottak[\s\S]*$/, to: "A Pénztár minden hónapban csak korlátozott keretet biztosít a rendelőknek, ezért kevés a térítésmentes időpont. Ha a havi keret elfogyott, a következő hónapra tudunk időpontot adni." },
  { c: "faq", l: "hu", find: "Lehetséges az otthoni konzultáció?", to: "Van lehetőség otthoni konzultációra?" },
  { c: "faq", l: "hu", find: "Lehetséges az online konzultáció?", to: "Lehet online is konzultálni?" },
  { c: "faq", l: "hu", find: "Igen. Az online ülés telefonon vagy interneten keresztül zajlik.", to: "Igen, telefonon vagy videóhívásban." },
  // Conditions
  { c: "conditions", l: "hu", find: "de az, hogy hogyan kezeljük, jelentős különbséget eredményezhet.", to: "de sokat számít, hogyan kezeljük." },
  { c: "conditions", l: "hu", find: "Ha nem kezelik megfelelően, a stressz fokozódhat, és súlyos testi, valamint lelki egészségügyi következményekhez vezethet.", to: "Ha nem foglalkozunk vele, a stressz fokozódhat, és súlyos testi és lelki következményekkel járhat." },
  { c: "conditions", l: "hu", find: /A\smentálhigiéniával foglalkozó szakemberek a fizikai és pszichológiai tünetekkel egyaránt foglalkozva segítenek[^.]*\./, to: "A lelki egészség szakemberei a testi és lelki tünetekre egyaránt figyelve segítenek kezelni a stressz hatásait." },
  { c: "conditions", l: "hu", find: "valamint a szociális élettel vagy szakmai funkciók betöltésével kapcsolatos nehézségek jellemzik.", to: "valamint a társas kapcsolatokban és a munkában jelentkező nehézségek jellemzik." },
  { c: "conditions", l: "hu", find: "olyan mentális állapot, amelyet szélsőséges hangulati ingadozások jellemeznek, az eufória állapotától a mély depresszióig terjedve.", to: "olyan pszichiátriai betegség, amelyben a hangulat szélsőségesen ingadozik: az emelkedett, eufórikus állapottól a mély depresszióig." },
  { c: "conditions", l: "hu", find: "Azonban a megfelelő kezeléssel", to: "Megfelelő kezeléssel azonban" },
  { c: "conditions", l: "hu", find: "a bipoláris zavarban szenvedők", to: "a bipoláris zavarral élők" },
  { c: "conditions", l: "hu", find: "A szkizofrénia egy olyan összetett mentális rendellenesség", to: "A szkizofrénia összetett pszichiátriai betegség" },
  { c: "conditions", l: "hu", find: /de általában magukban foglalnak olyan tüneteket, mint a hallucinációk[^.]*\./, to: "jellemző tünetei a hallucinációk (nem létező dolgok hallása, látása), a téveszmék (téves meggyőződések), a szétesett gondolkodás és viselkedés, valamint a visszahúzódás." },
  { c: "conditions", l: "hu", find: "és az érintettek képesek jobb életet élni.", to: "és az érintettek teljesebb életet élhetnek." },
  { c: "conditions", l: "hu", find: "A szorongás egy összetett érzelem, amely ha krónikussá válik", to: "A szorongás összetett érzelem; ha tartóssá válik" },
  { c: "conditions", l: "hu", find: "és jelentősen javítani a személyes jólétet.", to: "és jelentősen javítja a közérzetet." },
  { c: "conditions", l: "hu", find: "amelyet az intenzív félelem vagy a diszkomfort érzésének intenzív és visszatérő epizódjai jellemeznek, amelyek hirtelen és nyilvánvaló ok nélkül jelentkeznek.", to: "amelyben hirtelen, látható ok nélkül, visszatérően erős félelem- vagy rosszullétrohamok jelentkeznek." },
  { c: "conditions", l: "hu", find: "és félelem az irányítás elvesztésétől vagy a haláltól.", to: "valamint attól való félelem, hogy elveszíti az uralmát önmaga felett, vagy meghal." },
  { c: "conditions", l: "hu", find: "a szenvedélybetegek megtanulhatják", to: "a függőséggel élők megtanulhatják" },
  { c: "conditions", l: "hu", find: "míg mások impulzívak, manipulatívak vagy bizonyos helyzeteket elkerülők.", to: "míg mások impulzívak, manipulatívak vagy kerülő magatartásúak." },
  { c: "conditions", l: "hu", find: "mindegyikben közös, hogy negatív hatással vannak az érintett személy mindennapi életére.", to: "közös bennük, hogy megnehezítik az érintett mindennapjait." },
  { c: "conditions", l: "hu", find: "első vonalbeli kezelésnek", to: "elsődleges kezelésnek" },
  { c: "conditions", l: "hu", find: "Az alvászavarok olyan állapotok széles skáláját jelentik", to: "Az alvászavarok sokféle állapotot foglalnak magukban" },
  { c: "conditions", l: "hu", find: "olyan állapotok széles skáláját jelentik, amelyet", to: "olyan állapotok, amelyeket" },
  { c: "conditions", l: "hu", find: "a közelmúlt eseményeinek emlékezési nehézségeit", to: "a nemrég történt események felidézésének nehézségét" },
  { c: "conditions", l: "hu", find: "A kiejtési nehézségektől a bonyolult nyelvhasználat megértésének problémájáig", to: "A kiejtési nehézségektől az összetettebb mondatok megértésének nehézségéig" },
  { c: "conditions", l: "hu", find: "A beszédterápia segíthet", to: "A logopédiai terápia segíthet" },
  { c: "conditions", l: "hu", find: "bizonyos szocializációs mintákat", to: "a társas viselkedés sajátos mintázatait" },
  { c: "conditions", l: "hu", find: "az autista ember életében", to: "az autizmussal élő ember életében" },
  { c: "conditions", l: "hu", find: "Az ADHD vagy a figyelemhiányos hiperaktivitási zavar egy idegrendszeri fejlődési rendellenesség", to: "Az ADHD (figyelemhiányos hiperaktivitás-zavar) idegfejlődési zavar" },
  { c: "conditions", l: "hu", find: /Az ADHD-val küzdő emberek, legyen szó gyerekről vagy felnőttről, nehézségekbe ütközhetnek/, to: "Az ADHD-val élő gyerekeknek és felnőtteknek gyakran nehézséget okoz" },
  { c: "conditions", l: "hu", find: "az ADHD-s emberek", to: "az érintettek" },
  // Team profiles
  { c: "team", slug: "vaida-ildiko", l: "hu", find: "ahol részt vettem a Covid-ellenes küzdelemben is.", to: "ahol a Covid-járvány idején is dolgoztam." },
  { c: "team", slug: "vaida-ildiko", l: "hu", find: /széles körű kezelési lehetőségeket kínálva, amelyek magukban foglalják a gyógyszeres kezelést, tanácsadást és egyéb terápiás beavatkozásokat\./, to: "a gyógyszeres kezeléstől a tanácsadáson át más terápiás módszerekig." },
  { c: "team", slug: "vaida-ildiko", l: "hu", find: "A beteghez való hozzáállásom az orvosi és pszichológiai szemlélet kombinációján alapul", to: "Betegeimhez az orvosi és a pszichológiai szemléletet ötvözve közelítek" },
  { c: "team", slug: "vaida-ildiko", l: "hu", find: "figyelembe véve életük összes aspektusát.", to: "életük minden fontos területét figyelembe véve." },
  { c: "team", slug: "crecan-suciu-bianca", l: "hu", find: /^Pszichotróp gyógyszeres kezelés$/, to: "Gyógyszeres kezelés" },
  { c: "team", slug: "crecan-suciu-bianca", l: "hu", find: "Napi klinikai gyakorlatomban különféle mentális zavarokat értékelek", to: "Napi munkám során különféle pszichiátriai zavarokat vizsgálok" },
  { c: "team", slug: "crecan-suciu-bianca", l: "hu", find: "Pszichotróp gyógyszeres kezeléseket írok elő", to: "Gyógyszeres kezelést állítok be" },
  { c: "team", slug: "crecan-suciu-bianca", l: "hu", find: "Számomra a betegellátás alapja az egyensúly a pontos pszichiátriai értékelés és az őszinte, érthető kommunikáció között – minden páciens számára személyre szabott kezelést biztosítva.", to: "Számomra a betegellátás alapja a pontos pszichiátriai vizsgálat és az őszinte, érthető kommunikáció – így tudok minden páciensnek személyre szabott kezelést adni." },
  { c: "team", slug: "simonfi-kinga", l: "hu", find: "szorongó, depressziós, autista spektrumú, dekompenzált gyerekekkel", to: "szorongó, depressziós, autizmus spektrumzavarral élő vagy lelkileg kibillent gyerekekkel" },
  { c: "team", slug: "nistor-raluca", l: "hu", find: "hogy együtt fedezhessük fel a létező legjobb megoldásokat.", to: "hogy együtt találjuk meg a legjobb megoldást." },
  { c: "team", slug: "linta-anna-boglarka", l: "hu", find: "Munkám során újra és újra megerősítést nyerek abban", to: "Munkám során újra és újra megtapasztalom" },
  { c: "team", slug: "linta-anna-boglarka", l: "hu", find: "együttesen biztosítják a hosszú távú, valódi gyógyulást", to: "együtt teremtik meg a tartós javulás alapját" },
  { c: "team", slug: "kontes-tunde-beata", l: "hu", find: "amely katartikus élmények megélése által tud közelebb vinni a problémáink feldolgozásához.", to: "amely katartikus élmények révén segíthet feldolgozni a problémáinkat." },
  { c: "team", slug: "kontes-tunde-beata", l: "hu", find: /Minden ember szubjektív saját magával szemben, ezért senki sem képes magát kívülről látni[^.]*\./, to: "Önmagunkat senki sem látja kívülről, ezért nehéz reálisan felmérni a saját lelki állapotunkat." },
  { c: "team", slug: "kontes-tunde-beata", l: "hu", find: "amelyek képessé teszik őt folyamatosan az egészséges, boldog és produktív életre.", to: "amelyek segítségével tartósan egészséges, boldog és tartalmas életet élhet." },
  { c: "team", slug: "kontes-tunde-beata", l: "hu", find: /a kognitív- és viselkedésterápia/gi, to: "a kognitív viselkedésterápia" },
  { c: "team", slug: "kontes-tunde-beata", l: "hu", find: "a jó pszichológust szakmai tudása mellett", to: "a jó terapeutát szakmai tudása mellett" },
  { c: "team", slug: "kontes-tunde-beata", l: "hu", find: "Ebből kifolyólag", to: "Ezért" },
  { c: "team", slug: "kontos-kopal-orsolya", l: "hu", find: "Hiszem, hogy a közös munka egy út, amelyben támogató szerepet vállalok, hogy segítsem a klienseket fejlődésükben.", to: "Hiszem, hogy a közös munka egy út, amelyen kísérőként támogatom a kliens fejlődését." },
  { c: "team", slug: "farcas-sabina", l: "hu", find: "Szenvedélyesen érdekel az emberi lény mélyebb megértése, valamint az, ahogyan az érzelmek, a gondolatok, a viselkedések és a kapcsolatok alakítják mindennapi életünket.", to: "Mindig is foglalkoztatott, hogyan alakítják az érzelmek, a gondolatok, a viselkedések és a kapcsolatok mindennapi életünket." },
  { c: "team", slug: "farcas-sabina", l: "hu", find: /olyan teret hozok létre, ahol az emberek gyengéden befogadva érzik magukat, ahol sietség nélkül meghallgatják őket, és gondosan kísérik őket saját folyamatukban\./, to: "olyan teret teremtek, ahol a hozzám fordulók elfogadást érezhetnek, ahol sietség nélkül meghallgatom őket, és figyelmesen kísérem őket a saját útjukon." },
  { c: "team", slug: "farcas-sabina", l: "hu", find: "nyugtalanságokkal, reményekkel, kérdésekkel", to: "nyugtalanságával, reményeivel, kérdéseivel" },
  { c: "team", slug: "farcas-sabina", l: "hu", find: "hogy azok támogassák a növekedésünket.", to: "hogy azok a fejlődésünket szolgálják." },
  { c: "team", slug: "laszlo-boglarka", l: "hu", find: "serdülőkkel és a szülők-hozzátartozók személyében felnőttekkel.", to: "serdülőkkel, és rajtuk keresztül a szülőkkel, hozzátartozókkal is." },
  { c: "team", slug: "laszlo-boglarka", l: "hu", find: "kiemelt figyelmet fektetek a játékosságra", to: "kiemelt figyelmet fordítok a játékosságra" },
  { c: "team", slug: "laura-barariu", l: "hu", find: "Klinikai szakpszichológus", to: "Klinikai pszichológus" },
  { c: "team", slug: "laura-barariu", l: "hu", find: "neurofejlődési zavarokkal élő", to: "idegfejlődési zavarral élő" },
  { c: "team", slug: "laura-barariu", l: "hu", find: "kiegyensúlyozottabb és működőképesebb életet építhessenek.", to: "kiegyensúlyozottabb, teljesebb életet élhessenek." },
  { c: "team", slug: "vekony-henrietta-eva", l: "hu", find: /^Vizsgálat ADHD- vagy ASD-gyanú esetén$/, to: "Vizsgálat ADHD vagy autizmus gyanújakor" },
  { c: "team", slug: "vekony-henrietta-eva", l: "hu", find: "érzelmi és viselkedéses nehézségek", to: "érzelmi és viselkedési nehézségek" },
  { c: "team", slug: "vekony-henrietta-eva", l: "hu", find: /^Érzelmi és viselkedéses nehézségek$/, to: "Érzelmi és viselkedési nehézségek" },
  { c: "team", slug: "vekony-henrietta-eva", l: "hu", find: "gyakorlati pszichológusi jogosultsággal rendelkezem", to: "szabad gyakorlási joggal rendelkezem" },
  { c: "team", slug: "fodor-noemi", l: "hu", find: /Pszichológusként, elkötelezettségemmel és lelkiismeretességemmel igyekszem[^.]*\./, to: "Pszichológusként elkötelezetten és lelkiismeretesen dolgozom: a képzéseim során szerzett tudást a páciens gyógyulására és fejlődésére fordítom, támogatást, megértést és mindenekelőtt biztonságos környezetet nyújtva." },
  { c: "team", slug: "fodor-noemi", l: "hu", find: /Logopédusként, a gyerekekkel való közös munka során fő célom az, hogy[^.]*\./, to: "Logopédusként az a célom, hogy a gyerekek bizalommal teli, inspiráló környezetben, játékosan tanuljanak, és nap mint nap felfedezzék a bennük rejlő lehetőségeket." },
  { c: "team", slug: "halmagyi-eniko", l: "hu", find: "mert arra építkezve hatalmas fejlődést érhetünk el.", to: "mert erre építve nagy fejlődést érhetünk el." },
  { c: "team", slug: "bunduc-nicoleta", l: "hu", find: /és 2001 óta a bacsi Transilvania Speciális Általános Iskolában dolgozom logopédusként, a mai napig\./, to: "és 2001 óta a bácsi (Baciu) Transilvania Speciális Általános Iskolában dolgozom logopédusként." },
  { c: "team", slug: "bunduc-nicoleta", l: "hu", find: "Időről időre számos konferencián és szakmai képzési eseményen veszek részt, hogy naprakész maradjak a beszédpatológia legújabb gyakorlatait illetően.", to: "Rendszeresen részt veszek konferenciákon és szakmai képzéseken, hogy naprakész maradjak a logopédia legújabb módszereit illetően." },
  { c: "team", l: "hu", find: "a Pszichológusok Kollégiuma akkreditált", to: "a Romániai Pszichológusok Kollégiuma akkreditált" },
  // Legal
  { c: "legal", l: "hu", find: "a 2018. évi 190. számú román törvény", to: "a 190/2018-as román törvény" },
  { c: "legal", l: "hu", find: "2003. évi 46. számú", to: "46/2003-as" },
  { c: "legal", l: "hu", find: "a 2004. évi 506. számú", to: "az 506/2004-es" },
  { c: "legal", l: "hu", find: "tagolt formában", to: "géppel olvasható formában" },
  { c: "legal", l: "hu", find: "Romániai Pszichológusi Kollégiumhoz", to: "Romániai Pszichológusok Kollégiumához" },
];

// Structural changes from Zsuzsa's comparison with the clinic's spreadsheet ("Harmonia csapat infók.xlsx").
type L = Record<Locale, string>;
type Person = { slug?: string; name?: string; role?: L; languages?: Locale[]; locations?: string[] };
const PSY_PT: L = { ro: "Psiholog clinician, psihoterapeut", en: "Clinical psychologist, psychotherapist", hu: "Klinikai pszichológus, pszichoterapeuta" };
const TEAM: Record<string, Person> = {
  "vaida-ildiko": { slug: "vajda-ildiko", name: "Dr. Vajda Ildikó", role: { ro: "Medic primar psihiatrie", en: "Consultant psychiatrist", hu: "Pszichiáter főorvos" } },
  "crecan-suciu-bianca": { languages: ["ro", "en"] },
  "simonfi-kinga": { languages: ["ro", "hu", "en"], locations: ["decembrie"] },
  "linta-anna-boglarka": { locations: ["decembrie"] },
  "cristina-szekely": { languages: ["ro", "hu"] },
  "kontes-tunde-beata": { languages: ["hu"] },
  "kontos-kopal-orsolya": { role: { ro: "Psihoterapeut", en: "Psychotherapist", hu: "Pszichoterapeuta" } },
  "laszlo-boglarka": { slug: "maluczan-boglarka", name: "Maluczán Boglárka", role: PSY_PT, languages: ["ro", "hu"] },
  "laura-barariu": { role: { ro: "Psiholog clinician", en: "Clinical psychologist", hu: "Klinikai pszichológus" }, languages: ["ro", "en"] },
  "vekony-henrietta-eva": { languages: ["ro", "hu"] },
  "fodor-noemi": { languages: ["hu"] },
  "halmagyi-eniko": { languages: ["hu"] },
  "joo-anita": { languages: ["hu"] },
  "farcas-sabina": { role: PSY_PT, locations: ["zambilei", "decembrie"] },
};
const NEW_SLUG = (s: string) => TEAM[s]?.slug ?? s;
// Service -> specialists to add / remove (new slugs).
const MEMBERS: Record<string, { add?: string[]; remove?: string[] }> = {
  psihoterapie: { add: ["linta-anna-boglarka", "nistor-raluca", "cristina-szekely", "kontos-kopal-orsolya", "maluczan-boglarka", "vekony-henrietta-eva", "farcas-sabina"] },
  "consultatii-domiciliu-online": { add: ["nistor-raluca", "cristina-szekely", "fodor-noemi"], remove: ["kontes-tunde-beata"] },
  "psihologie-clinica": { remove: ["kontos-kopal-orsolya"] },
};
// 9: home visits are for people who cannot come in, not for comfort.
const DROP_FOR_WHOM = { service: "consultatii-domiciliu-online", ro: "Persoane care preferă confortul casei" };

const hits = new Map<Rule, number>();
const apply = (s: string, c: string, l: Locale, slug?: string) => {
  for (const r of RULES) {
    if (r.c !== c || r.l !== l || (r.slug && r.slug !== slug && r.slug !== Object.keys(TEAM).find((k) => NEW_SLUG(k) === slug))) continue;
    const re = typeof r.find === "string" ? new RegExp(r.find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g") : r.find;
    const n = s.match(new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g"))?.length ?? 0;
    if (!n) continue;
    hits.set(r, (hits.get(r) ?? 0) + n);
    // String finds replace literally; RegExp finds may use $1.
    s = typeof r.find === "string" ? s.replace(re, () => r.to) : s.replace(re, r.to);
  }
  return s;
};

// 1. content/*.json text. Find changed strings on the parsed rows, then swap their JSON-encoded form in the raw text,
// so the file keeps its own formatting. Every raw occurrence of a changed string must be one of the matched values.
for (const c of [...new Set(RULES.map((r) => r.c))]) {
  const file = `content/${c}.json`;
  let raw = readFileSync(file, "utf8");
  const swaps: [string, string][] = [];
  const walk = (v: unknown, slug?: string): void => {
    if (Array.isArray(v)) return v.forEach((x) => walk(x, slug));
    if (!v || typeof v !== "object") return;
    const o = v as Record<string, unknown>;
    if (LOCALES.every((l) => typeof o[l] === "string"))
      for (const l of LOCALES) {
        const nv = apply(o[l] as string, c, l, slug);
        if (nv !== o[l]) swaps.push([JSON.stringify(o[l]), JSON.stringify(nv)]);
      }
    // oldUrls also has ro/en/hu keys but holds redirect sources, not text.
    else for (const [k, x] of Object.entries(o)) if (k !== "oldUrls") walk(x, slug);
  };
  (JSON.parse(raw) as Record<string, unknown>[]).forEach((row) => walk(row, (row.slug ?? row.id) as string | undefined));
  for (const [a, b] of new Map(swaps)) {
    const n = raw.split(a).length - 1;
    const want = swaps.filter(([x]) => x === a).length;
    if (n !== want) throw new Error(`${file}: ${n} occurrences, ${want} matched: ${a.slice(0, 80)}`);
    raw = raw.replaceAll(a, () => b);
  }
  JSON.parse(raw);
  writeFileSync(file, raw);
}
const report = (where: string) => {
  for (const r of RULES) if (!hits.get(r)) console.log(`${where}: no match  ${r.c}/${r.slug ?? "*"}/${r.l}  ${String(r.find).slice(0, 90)}`);
  console.log(`${where}: ${[...hits.values()].reduce((a, b) => a + b, 0)} replacement(s)`);
  hits.clear();
};
// The Vaida rule is generic (8 collections x 3 locales); only report it as a whole.
const vaida = RULES.filter((r) => String(r.find) === "/Vaida/g");
const reportAll = (where: string) => {
  const n = vaida.reduce((a, r) => a + (hits.get(r) ?? 0), 0);
  vaida.forEach((r) => hits.set(r, 1));
  report(where);
  console.log(`${where}: Vaida -> Vajda ${n}x`);
};
reportAll("json");

// 1b. content/team.json (plain JSON.stringify formatting) and content/services.json (one row per line: raw edits).
{
  const team = JSON.parse(readFileSync("content/team.json", "utf8")) as (Person & { slug: string })[];
  for (const p of team) {
    const e = TEAM[p.slug];
    if (!e) continue;
    if (e.name) p.name = e.name;
    if (e.role) p.role = e.role;
    if (e.languages) p.languages = e.languages;
    if (e.locations) p.locations = e.locations;
    if (e.slug) p.slug = e.slug;
  }
  writeFileSync("content/team.json", JSON.stringify(team, null, 2) + "\n");

  let raw = readFileSync("content/services.json", "utf8");
  const rows = JSON.parse(raw) as { slug: string; team: string[] }[];
  for (const s of rows) {
    const m = MEMBERS[s.slug] ?? {};
    const before = JSON.stringify(s.team);
    const next = [...new Set([...s.team.map(NEW_SLUG), ...(m.add ?? [])])].filter((x) => !m.remove?.includes(x));
    raw = raw.replace(`"team": ${before.replaceAll(",", ", ")}`, `"team": ${JSON.stringify(next).replaceAll(",", ", ")}`);
  }
  raw = raw.replace(new RegExp(`\\r?\\n\\s*\\{ "ro": "${DROP_FOR_WHOM.ro}"[^\\r\\n]*`), "").replace(/,(\r?\n\s*\])/g, "$1");
  JSON.parse(raw);
  writeFileSync("content/services.json", raw);
  console.log("json: team + services structure updated");
}

// 2. Database (only under `payload run`).
if (!process.argv.includes("--json")) {
  const { getPayload } = await import("payload");
  const { default: config } = await import("../payload.config.ts");
  // ponytail: runtime collection names -> loosely typed Local API, as in seed.ts
  type Doc = Record<string, unknown> & { id: number | string };
  const payload = (await getPayload({ config })) as unknown as {
    find: (a: Record<string, unknown>) => Promise<{ docs: Doc[] }>;
    update: (a: Record<string, unknown>) => Promise<Doc>;
  };
  const SKIP = new Set(["id", "slug", "key", "createdAt", "updatedAt"]);
  for (const c of [...new Set(RULES.map((r) => r.c))])
    for (const l of LOCALES) {
      const { docs } = await payload.find({ collection: c, locale: l, fallbackLocale: false, depth: 0, limit: 0, pagination: false });
      for (const doc of docs) {
        const slug = (doc.slug ?? doc.key) as string | undefined;
        const data: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(doc)) {
          if (SKIP.has(k)) continue;
          if (typeof v === "string") {
            const nv = apply(v, c, l, slug);
            if (nv !== v) data[k] = nv;
          } else if (Array.isArray(v) && v.every((row) => row && typeof row === "object" && "id" in row)) {
            let changed = false;
            const rows = v.map((row: Record<string, unknown>) =>
              Object.fromEntries(Object.entries(row).map(([rk, rv]) => {
                if (rk === "id" || typeof rv !== "string") return [rk, rv];
                const nv = apply(rv, c, l, slug);
                if (nv !== rv) changed = true;
                return [rk, nv];
              })),
            );
            if (changed) data[k] = rows;
          }
        }
        if (Object.keys(data).length) {
          await payload.update({ collection: c, id: doc.id, locale: l, data });
          console.log(`db: ${c} ${slug ?? doc.id} (${l}): ${Object.keys(data).join(", ")}`);
        }
      }
    }
  reportAll("db");

  const one = async (collection: string, field: string, value: string) =>
    (await payload.find({ collection, where: { [field]: { equals: value } }, limit: 1, depth: 0 })).docs[0];
  const locationIds = Object.fromEntries(
    await Promise.all(["zambilei", "decembrie"].map(async (k) => [k, (await one("locations", "key", k))?.id])),
  );

  // Team: name, slug, languages, locations (not localized), role (localized).
  for (const [old, e] of Object.entries(TEAM)) {
    const doc = (await one("team", "slug", old)) ?? (e.slug ? await one("team", "slug", e.slug) : undefined);
    if (!doc) throw new Error(`team ${old} not found`);
    const data: Record<string, unknown> = {};
    if (e.slug) data.slug = e.slug;
    if (e.name) data.name = e.name;
    if (e.languages) data.languages = e.languages;
    if (e.locations) data.locations = e.locations.map((k) => locationIds[k]);
    await payload.update({ collection: "team", id: doc.id, locale: "ro", data: { ...data, ...(e.role ? { role: e.role.ro } : {}) } });
    if (e.role) for (const l of ["en", "hu"] as const) await payload.update({ collection: "team", id: doc.id, locale: l, data: { role: e.role[l] } });
    console.log(`db: team ${old}: ${[...Object.keys(data), ...(e.role ? ["role"] : [])].join(", ")}`);
  }

  // Services: specialists and the dropped "for whom" row.
  for (const [slug, m] of Object.entries(MEMBERS)) {
    const s = await one("services", "slug", slug);
    if (!s) throw new Error(`service ${slug} not found`);
    const ids = (s.team as (number | string)[]) ?? [];
    const add = await Promise.all((m.add ?? []).map(async (x) => (await one("team", "slug", x))?.id));
    const remove = await Promise.all((m.remove ?? []).map(async (x) => (await one("team", "slug", x))?.id));
    if (add.some((x) => x === undefined)) throw new Error(`service ${slug}: unknown specialist in ${m.add}`);
    const next = [...new Set([...ids, ...add])].filter((id) => !remove.includes(id as number | string));
    await payload.update({ collection: "services", id: s.id, data: { team: next } });
    console.log(`db: services ${slug}: team ${ids.length} -> ${next.length}`);
  }
  {
    const s = (await payload.find({ collection: "services", where: { slug: { equals: DROP_FOR_WHOM.service } }, locale: "ro", limit: 1, depth: 0 })).docs[0];
    const rows = (s.forWhom ?? []) as { id: string; text: string }[];
    const keep = rows.filter((r) => r.text !== DROP_FOR_WHOM.ro);
    if (keep.length !== rows.length) {
      await payload.update({ collection: "services", id: s.id, locale: "ro", data: { forWhom: keep } });
      console.log(`db: services ${DROP_FOR_WHOM.service}: forWhom ${rows.length} -> ${keep.length}`);
    } else console.log(`db: services ${DROP_FOR_WHOM.service}: forWhom row already gone`);
  }
  process.exit(0);
}
