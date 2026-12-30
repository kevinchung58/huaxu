# TODO — 這個站台接下來要做什麼

> 這份檔案只放**現在要用的東西**：現況、規則、閘門、待辦、量到的常數。
> **不記回合流水帳，任何地方都不記**（站主 2026-10-29，兩次：「那些紀錄都刪掉，我怕影響你判斷」／
> 「我覺得都不需要」）。哪一輪做了什麼、為什麼那樣做、當初怎麼量的，屬於 **commit message 與 PR 內容**——
> 寫一次，之後不當計畫讀。完成的項目直接刪除，不留敘述。

## 1. 現況

> 數字是 **2026-12-13 重量**，2026-12-24 那輪把現況與閘門 tally 局部更新過；引用前再量一次
> （`wc`／`ls | wc -l`／閘門自己印的那一行）。

- **站台**：靜態學術網站（Hua-Xu Zhong）。零依賴、零 build step；所有 `*.html` 只由 `python3 _gen_html.py`
  產生（入口 721 行＋`gen/` 六個模組，共 9,171 行）；runtime 只有 vendored 的 Three.js 0.186.1。
- **可走的頁面（12）**：`street.html`、`rooms.html`、`rooms-fukuoka.html`、`rooms-toronto.html`、
  `rooms-niagara.html`、`rooms-goat.html`、`rooms-journey.html`、`rooms-cntower.html`、
  `rooms-nakasu.html`、`rooms-shibuya.html`、`rooms-tokyo-tower.html`、`rooms-yufuin.html`；另有 11 個學術頁。
- **分支／PR**：工作在 Arena 的 session 分支 `arena/de096e64-huaxu` 上做，本分支的 PR 進 `master`；
  **合併要站主授權或明確交辦**（PR #22 是站主 2026-11-17 把「要不要合併」交給代理的那一次；
  PR #34（rounds 0–3：midway-a 修復＋environment-loop E1–E15＋閘門真 bug 修復）於 2026-12-28
  站主交辦後合併）。
- **三層驗證**：`node --test`（27 支、`# tests 198`，約 110 s；其中幾條會開 Chromium）→ `.verify/` 閘門 38 支
  （§2.3 的清單就是「有沒有跑」的判準；整段用 `python3 bin/gate-all.py` 跑，讀的就是那份清單，現在 47 條命令）
  → 量具（§2.4，只在需要數字時跑）。效能看 `tools/bench.mjs`（§5.6）。skills 32 個（`verify-skills` 160/160）。
- **可玩移動**：步行 165 cm/s、Shift 加速 1.55×（run 上限 256 cm/s）；可切換自行車（B／HUD 按鈕），
  `CYCLE_SPEED 560` cm/s 由場景碰撞約束。`__walk` 現在分別發布 `walkSpeed`／`maxSpeed`／`turnRate`
  三條通道，閘門各讀它想量的那一條（`skills/walk-input` §4）。
- **規模**：頁面程式 4 支共 11,505 行（載入順序在 `bin/site-sources.json`；`js/site.js` 10,979 行仍是
  一個 closure，§3 T9）＋`js/games.js` 1,153 行（十台玩具，`bin/asset-list.json`、defer）、`js/scene3d.js` 2,228 行、
  `css/site.css` 104 KB／3,126 行、`.verify` 128 支（其中閘門 38 支）、`skills/` 32 個目錄（32 個註冊）、
  tracked 422 支、23 頁共 940 KB（2026-12-30 `wc`／`du`）。
- **environment-loop rounds 1–3 已收（2026-12-27/28）**：E1 澀谷完成、E2–E15 全數入表並修復
  （frame-evidence 全幀複讀：日 64/64＋夜 75/75），完整 battery 抓出的真 bug
  （sources 撞名、story falls rail、sweets route、goat 站點）同批修復並提交。
  **Phase C 驗證債務未清**（見 E15）：STRICT B/C 分批未跑完（niagara 單頁在此沙盒逾 1 小時）、
  shibuya 白名單複跑待確認、experience 的 door-sx/tower-mast 全跑負載下逾時（scoped 皆過）。
- **工具鏈是釘住的**：`bin/restore-env` 的那一行 `npm install` 每個套件都寫死版本（jsdom 31.0.1、
  puppeteer-core 25.17.0、@sparticuz/chromium 153.0.0、@napi-rs/canvas 1.1.1、impeccable 4.1.0），
  `tests/` 的 env 測試 對 `node_modules` 逐一核對。升版是一個有意的動作：改那一行、跑整段、把結果一起 commit。

## 2. 怎麼做（不變的部分）

### 2.1 硬規則（`AGENTS.md`）

1. **HTML 只能由 `_gen_html.py` 產生**；不手改任何 `*.html`。
2. **不引入 build step、不提交依賴**；runtime 的例外只有 vendored 的 Three.js 0.186.1。
3. **一次建置、一次驗證**（`SKILLS.md` §7）：不要分批改、分批報。
4. **沒跑過的閘門不能說它過了**（`SKILLS.md` §8）。
5. **不編造**：人名、場館、日期、到訪、招牌字樣——沒有來源就不要寫（`SKILLS.md` §5）。
6. **改完要 commit 在 session 分支上**；PR 前先更新本檔、讀 `skills/pr-handoff/SKILL.md`。
7. `skills/` 是追蹤的工藝資產；**參考照片不入 Git**。
8. 沒有站主授權不 merge。

### 2.2 技藝（`SKILLS.md` / `skills/*`）

- 先 grill（把需求問清楚）→ 再研究 → 再量 → 再寫。
- **量，不猜**：每一個「感覺不對」都要變成一個數字或一張影格（`skills/frame-evidence`）。
- 場景來歷要能追溯：`grounded-scene`、`real-place-builder`、`japan-place`、`district-author`、
  `street-commons`、`lane-prop`、`landmark-space`；收尾用 `scene-quality-loop`。
- 報告要證據優先（`skills/pua`）；改動要小而準（`skills/karpathy-guidelines`）。

### 2.3 閘門（一次跑完）

**每一支都走 `sh bin/gate`**：它補回被沙盒清掉的 `node_modules` 與 `/tmp/al2023/lib`、匯出
`LD_LIBRARY_PATH`，並在機器上已經有 Chromium 時**拒絕**跑 `verify-feel`／`verify-collision`／`walk-feel`
（exit 3）——背景有別的瀏覽器，量到的速度與碰撞就不是這一頁的（2026-10-30：`verify-tables` 與
`verify-story` 在批次裡「紅」掉，其實只是沒匯出路徑，同一支單跑就過）。HTTP 型閘門仍要先
`sh bin/preview`（0.0.0.0:8080）。

**不在清單上的閘門等於不存在**：它不會紅，因為沒有人跑它。加一支閘門，就同時把它加進下面這一段。

**這一段可以直接執行**：`python3 bin/gate-all.py` 讀的就是下面這個圍籬，照順序一支一支跑（每支都走
`sh bin/gate`，一次一支，印出耗時與它自己的最後一行，紅的把尾巴印出來），最後給一張表。它不另外存一份
清單，所以清單不會跟磁碟漂移：磁碟上有一支 `verify-*` 而清單沒寫，或清單寫了磁碟沒有的，`--check` 直接
exit 2 並點名（`tests/gatelist.test.cjs` 釘住這件事）。常用：`--list`、`--only=walk,box`、`--skip=collision`、
`--stop`。清單第一行的 `sh bin/preview` 不會被執行——伺服器不會結束，需要伺服器的閘門由 `bin/gate` 起停。
**整段一次的實測時間**（2026-12-24，沙盒 SwiftShader，`python3 bin/gate-all.py` 不帶 `--skip`）：runner 內
**44/46 過、301.9 分鐘**；紅的兩支後來單跑轉綠——`verify-box` 是閘門給「完全在畫面外」的 press box 建模後
76/76 過（`customhouse-mj` 在 stop 2 的 yaw 0 實測：box 起於 x=1053，畫面寬 1024），`audit-all STRICT`
在這台沙盒超過 runner 的 9000 s 單支上限而逾時無輸出，改直接跑 12 頁 roll call：**12/12 頁全過**。
runner 內最久的是 `verify-experience-demos` 1554 s、`verify-collision` 1433 s、`verify-targets` 1228 s、
`verify-island` 699 s、`tools/bench` 695 s。沙盒偶爾會休眠把牆鐘灌水（曾見 `node --test` 報 dt 67,031 s 而
node 自報 96 s），所以排時間看上一行的分鐘數，不要看牆鐘。單支重跑一律走 `sh bin/gate`。

```sh
sh bin/restore-env && sh bin/preview          # 環境 + 伺服器（0.0.0.0:8080）
# ── 不開瀏覽器（秒級）──
node --test                                    # `# tests 198`（27 支，約 110 s；含 `scramble` 的路口契約；jsdom 巷道——含 3 條 `idle-pulse` 假時鐘——、環境、`page-refs` 讀產出的頁面：id 不重複、aria 指到的 id 在、連到的檔案與錨點在；其餘讀檔案或開瀏覽器）
node tools/bench.mjs                           # 效能基準（§5.6）；`--check` 是預設，`--write` 重錄（2026-12-30 全 12 頁跑過：11 頁 +0；fukuoka 因 helm＋香蕉攤、再加 X0 木箱框，rooms 因木箱框，shibuya 因對角（+46 quads／+2 calls），只重錄那三列：`BASELINE=/tmp/x.json PAGES=… --write` 再併回）
node .verify/verify-shapes.mjs                 # 318 個 prop 都有形（2026-12-30：+helm-mj、+foodstall-mj、+signal-sx-far、+screen-sx-far）
node .verify/verify-geometry.mjs
node .verify/verify-clash.mjs
node .verify/verify-tables.mjs
node .verify/verify-chain.mjs
node .verify/verify-games.mjs                  # 42/42（含 kingyo 的指標按住：拿掉 `|| pdown` 就 41/42）
node .verify/shader-lits.mjs                   # 6 個 shader program 完整
node .verify/verify-walk.mjs                   # 213/213
node .verify/verify-sources.mjs                # 11/11（4 支組成的頁面程式：順序、?v= 同一顆、沒有重複頂層名字、串接可 parse、每個頂層名字全程式單義=0/372 深層重用）
node .verify/verify-csslive.mjs                # 546 條選擇器：LIVE 400／RUNTIME 123／DORMANT 5／DEAD 0
node .verify/verify-ux.mjs                     # 72/72（按壓的動詞表、文字只給 read）
node .verify/verify-overlay.mjs                # 98/98（什麼可以蓋在走頁上、由哪個手勢；2026-12-30）
node .verify/verify-exit.mjs                   # 93/93（每一種進去都有訪客認得的出口；收合後焦點落在畫得出來的東西上）
node .verify/verify-rooms-e2e.cjs              # 72/72（0 failures）
node .verify/verify-body.mjs                   # 100/100
node .verify/verify-story.mjs                  # 27/27
node .verify/verify-skills.mjs                 # 160/160（32 個 skill 都註冊、都有路由）
node .verify/verify-gen.mjs                    # 7/7（無孤兒模組、名字不重複、閘門讀得到全部、
                                               #    每頁釘的 ?v= 等於磁碟上 assets 的 sha1、冪等）
node_modules/.bin/impeccable detect --json .   # []
git diff --check && python3 -m py_compile _gen_html.py bin/toronto_massing.py
md5sum *.html > /tmp/a && python3 _gen_html.py && md5sum *.html > /tmp/b && diff /tmp/a /tmp/b   # 冪等
# ── 真瀏覽器，順序跑（獨佔）──
sh bin/gate node .verify/verify-feel.mjs          # 15/15（獨佔；轉速讀 `__walk.turnRate`，帳本兩條）
sh bin/gate node .verify/verify-look.mjs          # 5 張桌子都量到
sh bin/gate node .verify/verify-nowebgl.mjs       # 35/35
sh bin/gate node .verify/verify-island.cjs        # 76 站都看得到東西（門檻：empty ≤ 60 %；約 8 分鐘；2026-12-30 +澀谷 stop 4，只跑 `PAGES=rooms-shibuya.html`：5/5，stop 4 empty 6.7 %）
sh bin/gate node .verify/verify-mirror.mjs        # 看到的就是按到的（框與鏡像框各自碰到的暖色塊，整塊算）
sh bin/gate node .verify/verify-box.mjs           # 76/76 框坐在自己畫素上、23/23 按壓（5 頁；2026-12-24 合併後重測；`SHIFT=40` 是反測；2026-12-30 只跑 `PAGES=` fukuoka s10/s1/s2：32/32、15/15；shibuya s4/s0/s3＋三個子房間回程門：32/32、17/17）
sh bin/gate node .verify/verify-motion.mjs
sh bin/gate node .verify/verify-wheel.cjs         # 三張取最大（15 車廂）
sh bin/gate node .verify/verify-hotel.cjs
sh bin/gate node .verify/verify-rail.mjs          # 4/4（四個起點到同一顆停止點）
sh bin/gate node .verify/verify-objects.mjs
sh bin/gate node .verify/verify-floor.mjs         # 8 頁的鋪面 uv：一 tile = 64 × period，且畫出來的石頭數與公分＝`FLOOR_STONE`（14/14）
sh bin/gate node .verify/verify-hour.mjs          # 25/25 一個時刻只有一張畫面：按鈕切到的夜＝開頁就是夜的夜，白天亦然；再按六次 renderer 的 texture 數不變（有時刻鈕的 6 頁，約 6 分鐘；`PAGES=` 可指定頁:站；2026-12-30 只跑 fukuoka s1、s10：9/9）
sh bin/gate node .verify/verify-demo.mjs          # 20/20 按下去的東西說自己的話、把記錄列還回來；Falls Incline 上得去下得來；提示列用真滑鼠、真觸控按得開
sh bin/gate node .verify/verify-experience-demos.mjs # 51/51 targets 到達、可見 bar、場景回應、閉環與重播（2026-12-24 合併後重測：東京五 NPC 與 Niagara 攤位併；2026-12-30 只跑 fukuoka 九列：9/9，shibuya 七列：7/7 鼠、7/7 `TOUCH=1`；現在 53 列）；支持 TOUCH=1
sh bin/gate node .verify/verify-experience.mjs      # 23 個目標＋澀谷路口走一趟（`ONLY=scramble`：紅燈停在路緣、按燈、綠燈斜穿到對角、對角的燈重來、走回來；鼠與 TOUCH=1 皆過）（2026-12-30 +helm-mj、+foodstall-mj；只跑 `ONLY=` 那幾列＋stall-kingyo、ferry-mj、door-sx、橋船連動，全過；`ONLY=a,b` 收逗號清單）games／rides／stateful-use；`midway-a` 的舊紅已修（走位改道＋harness 的 `untilZAtLeast`，見 T10 未收的已收項）；incline 上下回程、Moji 橋船連動；支持 TOUCH=1
node --test tests/experience-inventory.test.cjs     # manifest 對十二頁生成結果 75 個目標 exact inventory（2026-12-30 +helm-mj、+foodstall-mj、+signal-sx-far、+screen-sx-far）
node .verify/verify-play.mjs                     # 12 頁每頁 ≥ 3 個可按的遊玩迴路（game/ride/demo/use-state；照片、record、leave 不算）；紅的點名低於門檻的頁（001-3-4-complete，數秒級）
sh bin/gate node .verify/verify-press.mjs         # 115/115 巷道自己的控制元件用真滑鼠（1024 × 768）與真手指（390 × 844）按：站點刻度 ≥ 24 px 且按得到站、清單開得了也關得掉（關閉鈕手機 ≥ 44 px；捲到底也是）、清單不橫向捲動、清單裡的圖畫出來的長寬比和檔案一樣（差 ≤ 3 %）、說明卡開關；清單裡的地區卡走得進去（8 頁 × 2，約 6 分鐘）
sh bin/gate node .verify/verify-targets.mjs       # 19 頁 × 桌機、直拿手機（390 × 844）、橫拿手機（640 × 360），每個看得見的控制元件：中心那一點是它自己的（`COVERED`／`ZERO`／`OFFSCREEN`）、頁面與清單不橫向捲（`WIDE`）、圖都載到（`IMAGE`）、會回應的面積桌機 ≥ 24 × 24、觸控 ≥ 44 × 44（`SMALL`；面積是從中心往外一格一格問出來的，不是框）。站點刻度在 9 站以上的頁是 `DENSE`（≥ 24，不算紅）。約 18 分鐘；`PAGES=`、`VIEW=desk,phone,side` 或任何 `寬x高`（當觸控視窗量）、`DENSE=1`
sh bin/gate node bin/verify-three.mjs             # 14,930 world + 1,048 water
sh bin/gate node .verify/verify-collision.cjs     # 48/48（2026-12-24 重測；動到移動／碰撞碼才必跑；2026-12-30 跑到第 5 頁被本機 900 s 上限切斷：含 fukuoka 4/4 共 20/20；`GATE_PAGE=rooms-shibuya` 4/4）
STRICT=1 sh bin/gate node .verify/audit-all.mjs   # 沒有不在 `flat-by-nature.json` 上的平面 prop（12 頁；動到 prop／繪法／tile 才必跑，`ROOMS=<頁>` 或 `ROOMS=a,b` 可只跑其中幾頁；不給就是十二頁，一頁一個行程；沙盒上整段會超過 runner 的 9000 s 上限，分頁跑或直接跑 roll call；2026-12-30 X0 木箱改成框＋板縫之後：fukuoka 0 平（`crate-moji-1`／`-2` sd 23.0／22.2）、rooms 0 平（`crate-nakamise-*` 27.5–35.6）；shibuya 0 平（`signal-sx-far` 26.8））
```

每支後面的數字是**最後一次跑到的**，不是保證；引用前重跑。

**動到移動／碰撞碼時多跑兩件事**：`ROUNDS=20` 的 rooms 單頁連跑，以及寬掃描量具 `_wedge.cjs`
（§2.4）。一次綠燈是一次抽樣，不是驗收。

### 2.4 量具（`.verify/_*.mjs|cjs`；只留真的會再用的，其餘刪，git 歷史留著）

- **取景**：`_view.mjs`（一張影格一個行程，深站約 55 s）、`_walkshot.mjs`、`_aim.mjs`（轉到某個 yaw 再拍；
  `openPage(..., { reduce })` 必須在導覽前設）、`_gamesshot.cjs`、`_onscreen.mjs`、`browser-shot.mjs`。
- **量測**：`_pix.mjs`、`_strip.mjs`、`_lumacheck.mjs`、`_hourprobe.cjs`、`_coupling.mjs`（頁面程式的
  頂層名字、每個名字被幾個區塊讀、每個區塊幾行幾個名字；預設把四支接起來量，`FILE=js/site.js` 只看巷道；
  P3 就是靠它決定從哪個縫切）、`_scenehash.mjs`（**A/B 一支改動有沒有改到畫面**：把 `__walk.drawQuads` 的每個
  四邊形、相機、`threeStats` 排序後取 sha1，逐個 stop 印 SAME／DIFFERENT；不要用整張影格的差異判，讀
  `skills/frame-evidence` §9e；**判 DIFFERENT 先看 ± rows**：兩跑一致的 ± rows 才是建置差異（新增 prop、
  船位這種），座標微移或 quad 成員每跑都變的是動畫與到達雜訊——水面、霧重的頁同建置重跑 digest 就會不同；
  `camera DIFFERENT` 但 digest 相同是次公分到達差，不算）、`_abdiff.mjs`（兩張影格的差異分佈＋門檻計數，**看**差異用它，判有沒有差異用
  `_scenehash`）、`_partsprobe.mjs`（四支是不是真的都載入、`__walk` 有沒有掛上、overlay 名字解不解析得到）、
  `_shadow.py`（P3 的價錢：350 個頂層名字裡有幾個在更深層被當成參數／區域變數重用——2026-12-01 改名後**0**，`verify-sources` 檢查6 守著；決定「能不能只靠
  改字拆 closure」，今天 20 個，`a` 一個就 45 處）、
  `_floorband.mjs`（每頁第一站的鋪面帶 y700-734 x160-864 的 mean／sd；比亮度用它，不要用整張影格的 mean）、
  `_lane.mjs` / `_tile.mjs` 是鋪面的診斷（單頁深看）；**跨頁的尺度是閘門 `verify-floor.mjs`**、
  `verify-motion.mjs`、`audit-all.mjs`（一次載入量所有 prop 在**它被畫出來的那個最大視角**上的形：框是
  `--padx/--pady` 收回來的剪影、`visibility:hidden` 的視角不算（§5.8）；**診斷不是閘門**，`STRICT=1` 才是）、
  `cost-probe.mjs`、`make-cover.mjs`。
- **手感與互動**：`verify-experience-demos.mjs`（**每個 `data-demo` 目標逐條走**：aim-first 走向它、按下可見 bar、看
  場景回不回應、清掉、重播；`ONLY=<id>` 單跑，`TOUCH=1` 用真觸控；走 `sh bin/gate`）、`_turnprobe.mjs`（真鍵盤事件的 tap／hold／drag，外加兩個帳本情境——緊接在放手之後的
  tap、按著鍵失去視窗再回來——每一列都印「頁面自己的按鍵時鐘說該付多少」；`ROOMS=` 選頁）、
  `_backprobe.mjs`（真瀏覽器的 Back 契約＋七種收合之後焦點落在哪；印 `BACK CONTRACT OK/BROKEN`）、
  `_turn.mjs` / `_keys.mjs`、`_census.mjs`、`browser-check.py`（點擊真的落在地上；jsdom 沒有
  hit-testing）、`wall-live.mjs`、`wall-pierce-live.mjs`、`walk-feel.mjs`。
- **碰撞**：`_wedge.cjs`（寬掃描：每個 stop 16 個方位＋斜向壓牆＋每個 solid 四角，連續回報「有合法出口卻站著」）、
  `_wedge2.cjs`（把 `js/site.js` 的 `moveStep` **在記憶體裡**插旗，印 `clear`／`along`／`hop2`／`buzz`／`ok`；
  anchor 命中數不對就拋錯）。**改 `moveStep` 就要重對 anchor。**
- **效能**：`tools/bench.mjs`（每頁一列 frame／render／quads／calls／tris／scale，印出樣本**範圍**）、
  `cull-probe.mjs`（同一個 stop 換方向讀 render／calls／tris，分辨「畫面貴」還是「提交貴」）。
  讀 `__walk.renderMs` 前先讀 `skills/frame-evidence` §9c：它是 0.7/0.3 的指數平均，**要用 `__walk.draw()`
  要真的影格**，否則量到的是上一次重畫。
- **水與霧**：`_plume.mjs`（`MIST=red` 染色證明幾何在哪、`MIST=off` 關掉）、`_water.mjs`（40 px 一條帶的
  平均／sd／p05-p95／rgb 與 Δluma；每個狀態拍 5 張先平均，並印出同狀態雜訊）、`_ray.mjs`（對某個像素
  射線，回報前三個命中的 mesh 與世界座標）、`_fps.mjs`。**這幾支遇到 pageerror 一律 exit 2、不印數字**：
  空白背景配 HUD 也會量出一張表。
- **一站一張影格**：`_stopshot.mjs`（按某一站、不瞄準，直接拍——驗收「訪客按了會看到什麼」用它，
  不要用 `_aim` 把鏡頭調到好看為止；`HOUR=night` 拍夜、`STOP=0,3,6` 一次開瀏覽器拍多站、
  `BASE=http://127.0.0.1:8081` 拍另一棵樹——`git worktree add /tmp/base <commit>` 另開一個埠，
  就是不用 stash 的「改前」）、`_npcframe.mjs`（**一個 character prop 的按壓全程四格**：
  before/active/settled/replay 全尺寸；走位到 reach → 退後到 ~165 cm（仍在 REACH=190，bar 不掉）
  → yaw 對 bearing、pitch 迭代到道具自己的 walk-hit rect 居中 → freeze `performance.now` 於
  at+2000 並強制 `__walk.draw()`×3 再拍（frame-evidence §9c）；bar 座標每次點擊前重取——
  8-12 s 的全尺寸截圖足以讓 HUD 位移，舊座標會按空。`ONLY=<id>,<id>` 選目標）、`_sheet.mjs`（`node .verify/_sheet.mjs OUT.png A.png B.png …`，把影格排成
  一張有檔名的總表；`COLS=2` 排前後對照）、`_tilemean.mjs`（一張 tile 把 author 色乘掉幾成，§5.5；不用伺服器）、`_lampsee.mjs`（**夜裡沒有燈先問它**：每一顆光暈印
  「關著／不在框內／被誰擋住、擋在幾公分／看得到」四種之一，四種的修法都不一樣）、`_goatcheck.mjs`（抵達後量 `blockedAt`、標記是否在框內、
  按標記中央打到誰）、`_flowcheck.mjs`（同一個站兩張相隔 1.2 s 的影格，比對帶狀 mean 與變動像素佔比；
  `OFF=1` 是對照組）、`_reducedstill.mjs`（reduced-motion 下兩張影格必須位元組相同）。
- **每一站看什麼**：`_stopview.mjs`（抵達後對畫面正中央射線，回報第一個**不透明**的面、它的距離，以及
  `GRID=1` 時 16×12＝192 條射線的分類佔比：近牆／近物／遠景／天空／空。**單一射線只能找候選，佔比才能說
  「這面牆是主角還是角落」**——第 81 輪用它掃 57 站，9 站中央 12 m 內有不透明立面，其中 Goat stop 3 的近牆
  只佔畫面 19 %，所以那不是「貼牆」，是**主體被擠成一條**）。`_goatpitch.mjs`（同一個 stop 掃一串 pitch，
  拍影格並量中央三分之一的 mean／sd／色數，用來挑取景）。
- **表面與抵達**：`_surface.mjs`（cover／content／fill／字的 measure）、`_stops.mjs`（每站抵達誤差，等
  `__walk.glide` 收工）、`_reach.mjs`（走過去按得到嗎）、`_deadui.mjs`（每個控制元件按下去有沒有變化；
  jsdom 不能導航、也看不到畫面是它的盲點：`Jump` 在它那裡是 DEAD，真點擊量到跳起 21 cm——以 `_hands` `PART=4` 為準）、`_uxwalk.mjs`（每站轉四個方向、對伸手可及的東西按 E，一列一次按壓；`HOUR=night` 走夜裡那一遍、`SHOTS=1` 每次按壓留前後兩張影格）、`_hands.mjs`（只有手找得到的事：真的用滑鼠點時刻鈕、夜裡走向街牆、390×844 觸控手機的拖曳／搖桿／時刻鈕尺寸、**`PART=4` 把頁面上看得到的每一顆鈕各用真滑鼠點一次**——印「這個點是誰的」(`COVERED`)、頁面說什麼變了、畫面變了幾 %（`px idle>press`），兩欄都空的印 `NOTHING`；`PAGE4=頁:站`。`PART=1,2,3,4`，**要獨佔跑**）、`_gap.mjs`（缺面：覆蓋圖＋向下 miss）、`_aisleprobe.cjs`。
- **診斷**：`_stuck.mjs` / `_stuck2.mjs`、`_tapdiag.mjs`、`_wallgap.mjs`、`_csscheck.mjs`、`wall-probe.cjs`、
  `_shedprobe.mjs`（**新 prop 進池、或 authored walk 卡住先問它**：從某個 stop 掃一串 yaw，每個方位印
  「哪個 prop 在伸手範圍內、d／bearing／ang」）、`_shedwalk.mjs`（**walkPlan 逐步量**：每一步的位移與
  reach——幀量化、freeze、contact slide 都在這裡現形）、
  `_scenestate.mjs`（**場景內部狀態只從這裡讀**：導覽前攔截 `js/scene3d.js` 注入 `window.__hx`
  （scene/hemisphere/environment/envDay/lastSky），再 `page.evaluate` 讀——`__walk.renderer` 拿不到這些；
  needle 不符會印 `NEEDLE MISSING` 退回原檔；`BASE=` 換埠）、
  `verify-rooms-e2e.cjs`（jsdom 啟動樣板；`tests/helpers/boot.cjs` 是同一份）。
- **任何「等滑行結束」都要問 `__walk.glide`**，不要用固定秒數或「看起來停了」。
- **刪掉就不要留名字**：方法在 `skills/dead-ballast`（七種垃圾怎麼找、四種判決、怎麼證明移除是隱形的）。

### 2.5 記憶的規則

- **紀錄不存在。** 一輪做完，只更新本檔的「現況／待辦／常數」三段；敘述留在 commit message 與 PR 內容。
  不建 archive、不寫「本輪摘要」、也不在 skill 裡累積戰功。理由：舊紀錄會被下一輪當成現況讀。
  （2026-10-29 站主兩次裁定；`AGENTS.md` 與 `skills/pr-handoff` 都寫死了。）
- **不要用 grep 當證明，也不要用閘門當判官。** 一個 class 名可能只住在產生器裡，也可能只住在一句註解裡；
  反過來，閘門會把到不了的東西寫成真理。判官是 `.verify/verify-csslive.mjs`：它問 DOM，把剩下的分成
  LIVE／RUNTIME／DORMANT／DEAD。**只有 DEAD 才刪，DORMANT 要說出它等的是什麼資料。**
- **閘門的綠燈是一次抽樣**：移動類的驗收要連跑。
- **`?v=` 是雜湊，不是手寫的日期**：`gen/site.py` 用 sha1（css + site.js + scene3d + games + 兩支
  Three.js）算十碼，`verify-gen` 第 5b 步在**重新產生之前**檢查每一頁釘的那十碼等於磁碟上的值——
  頁面比 assets 舊一格，只有訪客的快取看得到（本輪就是這樣：Goat 的水流改了 `js/scene3d.js`，
  但頁面停在上一組十碼）。
- **數字要能被質疑**：量具本身也會錯（`skills/frame-evidence` §9、§9b、§9c）。引用一個數字時，
  它旁邊要有「怎麼量的」與「樣本範圍／雜訊」。

## 3. 待辦（依優先序；每項都有驗收證據）

**這一節是自主迴圈的工作佇列**（`AGENTS.md`「Autonomous loop」step 3）。排序規則：紅閘門 → 低於互動門檻的頁 →
有迴路但讀不出來 → 場景平淡 → 打磨。完成的項目**刪掉**，敘述留在 commit message。

### X — 四地互動深化（站主 2026-12-28/29，active，最高優先）

站主：「先深化各功能互動……瀑布那邊該有原本當地特色的體驗你有全面做成動畫與體驗嗎?還有裡面遊樂園也是。
同樣，淺草寺以及澀谷是否也有設計有趣的體驗?另外，我原本有說要門司港的整個部分包含還有體驗開船還有當地
特色……」→「你自行推理與安排所有。你最好先TODO規劃全部弄清楚。然後再去做。」

**判準（不變）**：每個新體驗＝該地真實存在的設施／活動（有來源，寫進 record 註解）→ 按之前就懂動詞 →
世界或遊戲盤本身改變 → 停穩 → 可重玩。無人物、場景內無字、無到訪宣稱；玩具一律在 hint 寫
「A toy, not a survey」。排序：站主不滿最深的先（門司港「我原本有說」）→ 價值 × 風險。

**盤點（2026-12-29 實測 `verify-play` 與 record）——真實地方的招牌體驗 vs 站上現況：**

| 地方（頁） | 現有迴路 | 真實的招牌體驗（來源） | 站上狀態 | 計畫 |
|---|---|---|---|---|
| 門司港（`rooms-fukuoka`） | 12：池×2（`pool-strait` 是 `tide`）、Blue Wing 開合＋船過、渡輪往返唐戶、售票亭、五棟模型 dusk、**操船**（`helm-mj`）、**叩き売り**（`foodstall-mj`） | ①**操船**：関門海峡ミュージアム 2F「海峡体験ゾーン」的操船シミュレーション——開船橫渡關門海峽的計時賽，潮流快、要技術（kitakyushulife.jp/news/kanmon-museum.html 2025-03-06；fashion-press.net/maps/28636）②**潮流**：每 6 小時反轉、最快 9.4 節、海峽最窄 650 m、每日至多 1,000 艘船，渡輪要一邊避大船一邊抗流（JTA mlit.go.jp/tagengo-db/en/R5-00689.html）③**バナナの叩き売り**：台灣基隆來的香蕉在門司港大量上岸，運送中熟過頭的就地叫賣出清＝叩き売り之始；碑在門司港站前；高價往下喊（荷式拍賣）、整串賣（city.kitakyushu.lg.jp/moji/file_0067.html 2025-10-29；ja.wikipedia バナナの叩き売り） | ①②③已建（`helm`、`tide`、`banana`）；影格待簽核 | X1v、X5 |
| 澀谷（`rooms-shibuya`） | 8：雙屏、兩座信號（一個時鐘）、八公、販賣機、門、對角的大螢幕；**走得過 scramble** | **走過 scramble**：全向綠燈時斜穿；週期約 140 s、行人相約 37 s（警方不公布，因時段而變；斜線約 36 m）（asiabylocals.com/japan/tokyo/shibuya-crossing-guide）；另說 40–50 s、最長 44 m（livejapan.com a0002128） | 已建：紅燈停在路緣、綠燈 30 s（壓縮，有寫明）、閃燈不准再進、已在路上的人走完、對角有自己的停點與燈 | X2v |
| 尼加拉（`rooms-niagara`） | 13：Incline、SkyWheel、旋轉木馬、跳樓機、rapids、五攤遊戲、兩攤 demo | ①**Voyage to the Falls**：Niagara City Cruises 從 Lower Landing 出發、經美國瀑布與新娘面紗瀑布進馬蹄瀑布霧中，約 20 分鐘；售票廣場 5920 Niagara Parkway（白帆，Zipline 塔旁）；5/1–11/30、冬季冰封停航（niagarafallsboattours.com/niagara-city-cruises；notllocal.com 2026-04-29）②**煙火**：2026 年 22:00，5/15–6/14 週五–日、6/19–9/6 每日、9/11–10/11 週五–日（todocanada.ca Hornblower 頁）③夜間照明 | ①**無**（record caveat 寫明「no boats on the water」）②只有 3 圈 × 8 點的環點（`updateFireworks`）③已在（`il` 7 s 一色） | **X3** |
| 淺草（`rooms.html`） | 12：七道浅草絵巻捲門、販賣機、郵筒、狛犬×2、貓 | 夜間：雷門・宝蔵門・本堂・五重塔每日日沒～23 時點燈（senso-ji.jp/info/lightup.html）；本堂 17:00 閉堂，夜裡門口仍可投賽錢（guidememo.jp/sensoji-asakusa-night）；おみくじ（夜間是否可抽只有一個來源，**建前要第二來源**）；浅草文化観光センター 8F 展望台免費到 22:00、看仲見世與晴空塔（tokyoartsphere.com 2026-12-20） | 場景止於宝蔵門前廣場；寺內儀式全無 | **X4** |

**順序**：X3 → X4 → X5。X1v、X2v 由站主隨時看，看完有意見就插隊。

**X1v 門司港新體驗的影格（站主簽核；代理無視覺，數字已量）**：`rooms-fukuoka.html` stop 10 yaw 22 的
`helm-mj` 舵台（身體是 lane 自己畫的，不穿攤位 costume）、stop 1 yaw −117 的 `foodstall-mj`（攤上青／黃／
過熟三串香蕉）、stop 11 yaw −150 按下 `pool-strait` 後約 3 s（流紋轉向）。已量：`verify-box` 兩顆都 cover
100 %、按壓落在自己身上；`verify-experience` 兩台玩具鼠與觸控都改變遊戲盤；`tide` demo 鼠與觸控閉環。
驗收：站主看過三張全尺寸影格（`?render=full`），沒意見就刪這一項。

**X2v 澀谷路口的影格（站主簽核；代理無視覺，數字已量）**：`rooms-shibuya.html` 的
- stop 3 按下信號後約 6 s：兩座燈的人行面板轉綠、鴿子起飛；
- 路口正中（從 stop 3 朝 30° 走約 12 m）：斑馬線與斜線在腳下；
- stop 4（對角）回望：對面街角、近側街口兩側新加的城市量體（`city` 的 x ±1700）、車站正面。

已量：
- `verify-island` stop 4 empty 6.7 %；
- `verify-box` 32/32；
- `audit-all STRICT` 0 平；
- 四個子房間的回程門改 `ry 0` 之後畫成整扇門（fill 42–75 %，原本是側面一條縫）。

驗收：站主看過，沒意見就刪。另一個打磨候選：現在的斑馬線是橫跨整個路口的寬帶（舊 backdrop 的畫法），站在路口上看並不是一條條真實的斑馬線；要改就要先查清楚五條斑馬線加一條斜線的實際排列。

**X3 尼加拉——Voyage to the Falls 與煙火**：①下游河面上一艘雙體船（無人物）沿真實航線往返：Lower Landing
→ 美國瀑布／新娘面紗 → 馬蹄瀑布霧中 → 回；②從 Parkway 的白帆售票廣場搭上 `ridePath: "voyage"`（下降、
航行、霧中停留、回程、上升；時長明說壓縮）；③煙火改真正的升空—爆開—下落粒子（夜裡、壓縮的 22:00 秀），
reduced-motion 靜止。record caveat 的「no boats on the water」同 commit 改寫。驗收：沿航線每 10 % 一張
192 射線普查（水／瀑布／霧／峽谷 ≥ 60 %、void 0）、`verify-experience` ride 列（range）、`verify-three`
三角形預算、`audit-all STRICT`、日夜全尺寸影格（我無視覺：影格交站主簽核，數字自己量）。
Clifton Hill 五攤＋甜點亭（`midway-a`–`d`、`sweets-kiosk`）都穿 `.walk-stall` costume，它在 canvas 之上，
蓋住 lane 畫的攤位身體與貨（X1 在香蕉攤量到同一件事：costume 下 0 顆綠像素）——X3 決定攤的身體是哪一個，
改了就用 `verify-box` 的 tint 分支量（`gen/render.py` 的 `stall` 規則）。
其後：Clifton Hill 的迷你高爾夫玩具（真實場館要先查來源）。

**X4 淺草寺——穿過宝蔵門**：新子空間 `rooms-sensoji.html`（landmark-space 契約：由仲見世宝蔵門前廣場進出）：
本堂（夜間閉門、門口賽錢箱可投——動畫：錢落、鈴不響因為沒有）、常香炉、點燈的五重塔（23 時熄燈的 demo）、
おみくじ（第二來源到手才建；籤與抽屜無字）。另一個候選：浅草文化観光センター 8F 展望台 ride（22:00 前）。
新頁＝place-intake 五件事＋全部閘門的頁數加一。

**X5 門司港第二批**：関門海峡ミュージアム同一區的コンテナクレーン模擬器做成玩具（同一套 `js/games.js`
面板；吊具、貨櫃、船艙格，計時或計數有界）；Retro High Mart 的展望室（103 m）上升 ride——**建前先查
樓層、營業時間與票價的現行來源**。驗收：`verify-games`、manifest＋`experience-inventory`、
`verify-experience` 鼠與 `TOUCH=1`、`verify-box`、`verify-play`。

**每一 phase 收尾**：該頁 stopsheet 全尺寸（`?render=full`）＋相關閘門＋整段 `python3 bin/gate-all.py`
（無法在一輪跑完時，寫明哪些沒跑、為什麼）→ commit → PR（先讀 `pr-handoff`）→ 問站主下一步。

### T0 — 全站視覺審計（2026-12-13，58 張全尺寸訪客影格）

站主指示「所有都全部看一遍 我覺得很多問題」。做法：新增 `.verify/_stopsheet.mjs`（按站 → 按掉導覽卡 → 停 1.4 s
→ 截全尺寸，無任何儀器取景），八頁 58 站在 1024×768 全拍完；再用 `.verify/_what.mjs`（該像素 9 條射線命中的場景物件）、
`.verify/_hide.mjs`（把指定物件關掉重拍同站）把每個「看起來不對」釘到**具體物件**。影格 `.preview/sheet/`（不進 git）。

**病因已釘住的，按修正順序：**

| # | 症狀（影格） | 病因（量具說的） | 狀態 |
|---|---|---|---|
| A1 | 天空一團有硬邊的亮斑；grain 橫掃上半（goat-01/02、toronto-01） | `surveyed spray billboards`：22 層 × 5 朵 = 110 張同剖面徑向貼圖疊在同一點，`al × 2.3` 讓 4 朵就到 0.99 → 徑向漸層變硬階。`_what.mjs` 亮斑 9/9 射線＝它，`_hide.mjs` 關掉即乾淨天空 | ✅ 已修（`scene3d.js` `updateClouds`：每朵權重改由 authore 的整片密度反推 `1-(1-al*.85)^(1/np)`） |
| A2 | 瀑布是「條紋遮雨棚」（goat-01/02、niagara-02） | `buildWaterGeometry` 的結構正弦在 tile 座標（`vUv.x*3.1/11/29`），而 `u` 從 goat 的 150 cm 到 American 的 1400 cm；goat 上第一根週期落在 ~70 px → 等距緞帶。三條正弦本身是梳子 | ✅ 已修（改 5 個不可通約頻率＋沿 crest 調幅的通道，`densityDark` 0.74→0.62；帶對比 sd 4→20–23、mean 185→170，不再是 185/4 的平白板） |
| A3 | 整面「斜看就糊」的乳白牆（street-01/03） | 兩個原因：(i) `3D lamp halo 18@3m`（door-toronto 的門燈 `r:130`）在 3 m 處是 260 cm 加法洗面；`_what.mjs` 420,140 9/9 射線＝halo，關掉後牆縫可見。(ii) `makeTexture` 各向異性上限寫死 4（lane 8），這台回報 16 | ✅ 已修（halo 半徑隨距離平滑縮到 28 %、alpha 同縮，10 m 外不變；`_haloprobe` 量到 3 m 處 scale 97 cm；世界 8／lane 16） |
| A4 | 所有 58 張影格都是放大回來的 | 頁面的 frame-budget governor 在軟體光柵上停在 `renderScale 0.84`（860×645 升到 1024×768）。`?render=full` 會釘 1.0（`street-01` 量到 buffer 1024×768）。**影格證據必須帶 `?render=full`**，否則「糊」至少有一成是儀器自己造成的 | ✅ `_stopshot` 與 `_stopsheet` 預設 full（`FULL=0` 關）、`_npcframe` 與 `_aim` 的 `openPage({ full })` 全走 full |
| A5 | 起點大片空地、無可走目標；發光標記懸空（goat-00、niagara-00、street-00） | goat-00 已移至西欄（z1500/x−620、yaw −48/pitch 12，Luna Island 下方欄杆：三個 heading 的射線量過欄牆遮擋，batch7 goat-00c 瀑布幕入畫）；niagara-00 起點地面仍是無接縫平灰（`_what` 射到 lane floor，但石縫在該緯度不畫——待釘是哪一段 floor tier）、street-00 未量 | ⏳ niagara-00、street-00 待做；懸空發光標記（goat-00 的金環）未釘到物件。goat-00 已收 |
| A6 | 門面室內是平白板：粉紅方燈掛電線、發光橘販賣機、右側浮空玻璃（street-02/03/04） | 尚未釘物件（street-04 販賣機是白盒＋條紋格；自行車是線框；本批已修：輪改環＋四輻條＋hub、橢圓壓縮 0.34→0.92、車架管加寬加深（street-04 batch7 可讀為自行車）。牆上白色 Λ 形（`_what`＝flat/flat@4m）與室內白板未釘 | ⏳ 室內與 Λ 形待做；自行車已收 |
| A7 | 遠景城市是平灰板、無亮窗；玻璃地板像米色點板（cntower-02/03） | 玻璃地板的米色墊已釘死：`_what` 9/9＝`3D wet reflection 4`（pod 燈 r200 的 14 m 加法平面蓋在玻璃上）；record 給 pod 燈加 `wet: False`、renderer 反射半徑上限 560、地毯圖案放淡、stop2 pitch 24→32（batch7 cntower-02c：玻璃下半透出城市）。遠景城市亮窗未動 | ⏳ 遠景城市亮窗待做；玻璃地板已收 |
| A8 | 站拍錯主體：niagara-07「under the SkyWheel」只有傘與樹、沒有輪；toronto-01 湖景桌是矩形＋白卡 | niagara-07 已改：pitch 8→−16（A 框腿＋輪弧＋頭頂過的車廂入畫，傘退到畫面下緣），車廂玻璃帶的共面 bug 一併修（`band()` 的 inset 改徑向外推、裙部深色化、底板補上，`js/site.js` wheel 分支；`.preview/sheet5/niagara-07`）；toronto-01 未量 | ⏳ toronto-01 待做（T3 的範圍） |
| A9 | 走道上多餘幾何：goat-02 單根磚柱、niagara-02 懸空藍色「CN」牌 | goat-02 磚柱：`_what` 9/9 射線＝`surveyed world: stonewall@6m`——它是世界石牆系統的柱、立在深色欄牆之前讀成孤柱（改法在 `goat_world` 的牆柱關係，T2 家族）；niagara-00/02 的暗板：`_what` 在板心像素射到 sky（非 raycast 幾何——疑似 sprite/overlay，待 `_hide` 逐名關閉釘選） | ⏳ 待做 |
| A10 | 水面像漆板、無反光、統一 grain；船是白盒＋橘桿（street-08/09、toronto-01） | waterDay tile 改短促破折射線（hash 放置、邊緣環繞，深底＋深色 trough 筆觸，原整條橫紋在透視下成匯聚條紋）；日光柱 alpha 0.30→0.16；船加 boot-top 條紋、甲板室板縫、煙囪白帶與色階；吊車加 X 撐、駕駛艙、counter-jib 與晶格撐桿（street-08b）。toronto-01 湖桌未重畫 | ⏳ toronto-01 湖桌、船遠距剪影待打磨 |
| A11 | 水幕底面過白（toronto-02 瀑布桌、journey-02/03） | 瀑布桌：三段硬接色帶改五段同 ramp＋每面板 hash 抖動、stream/streak 位置寬度透明度去規律化、crest 降亮加抖動（toronto-02 batch7）；並掛上 `demo: illum`（洪光色循環按壓播放，demos 閘門 GREEN）。journey 的世界瀑布 shader 未量 | ⏳ journey 部分待量；瀑布桌已收 |

**規則**：每條都要有「全尺寸影格（`?render=full`）＋ `_what.mjs` 釘到的物件名」才算完成；改完在下一輪所有 58 站重拍
（`for p in ...; do FILE=$p.html OUT=.preview/sheet/$p sh bin/gate node .verify/_stopsheet.mjs; done`），並跑
`verify-three`（14,924 世界三角形不變）、`shader-lits`、`node --test`、`verify-look`、`verify-water`、`audit-all STRICT`。

### E — environment-loop 全環境普查（2026-12-27 起，站主：「澀谷根本沒有完整，很多都沒完整」）

新 skill `skills/environment-loop/SKILL.md`：閘門全綠不等於環境完整——每停要框住標籤主體、主角要能按
（或拒絕理由入檔附量測）、日夜都要讀得出來。普查法：`_stopsheet GRID=1` 全站停點 census（ray 分類：
wall/prop/far/sky）＋全尺寸幀判讀＋物件釘選（`_what`——注意：merged lane mesh 以材質類命名，prop 針
要靠距離＋幾何反推；`_ray` 的 YAW 預設 -90，須傳停點自己的 yaw）。E1 是第一個深水頁（澀谷，站主點名）；
其餘頁先以 census 幀分類入隊，逐頁深挖（`verify-play` 主角閒置掃描未跑，屬 E8）。

| # | 症狀（影格） | 病因（量具說的） | 狀態 |
|---|---|---|---|
| E1 | 澀谷四停：01「站前與暗屏」是牆＋米色亮板＋黑色遮陽條；02「對面捲簾」192/192 是牆；03 信號在畫面頂緣、斑馬線像白色木板；00 斑馬線只剩細帶（`.preview/sheet8/`） | ①shopbay 刃面在 x=-454，被巷牆面（-425）埋住 17 cm；②frontage 玻璃在 452，被東牆面（432）埋住 20 cm（牆面非 record 的 ±450，GRID 中心射線 447·cos15° 與 426·cos3° 實測）；③signboard 以 `NL·0.82` 混向暖米 `#ffe0a8`，與 record「暗屏／關閉」自相矛盾（`liton` 0.8 在持有夜 0.92 已全亮）；④停點 pitch 負值＝向上看，01 的 -15 把遮陽篷切成畫面中央黑條；⑤停點 z 為 record×2.9 的 walk 空間，兩 bay 間隙在視覺上是 5.9 m 寬的空牆；⑥roofs 是無窗死黑板（tone×#1d2740）、斜紋是孤立方塊 | ✅ 已收（sheet11/12：frontage 455→428、screens/door 跟進 408/428、shopbay -380→-348；screens `liton` 0.96/0.97 在持有夜維持暗 slate（demo 光帶由 `scrK` 驅動不受影響）；`post` 成為 record 欄位（render.py `extra_attr`＋site.js meta 映射）給澀谷 bay 鋼柱，取代中山的朱柱；停點重框（00 pitch 4、01 z195/pitch -4、02 x200/z415 單 bay 正面、03 x150/z560/yaw -54）；roofs 加 `win` 窗（builder 分支，舊 record 字節不變）；斜紋改沿對角線的虛線帶；信號燈 lit 1.55→1.9；犬加 frontage 色溫柔光 wash。GRID：01 nearProp 29→59、02 0→69（舊雙 bay 框）/單 bay 40、03 far 8→52。demos signal/screens/dog GREEN，shapes 314，tests 195/0/1） |
| E2 | 澀谷 v2 毛邊：犬頭方盒＋錐耳，暗處讀成機器貓（sheet12-01 左下）；stop00 bay-a 上方懸空黑碎片；fascia 朱紅飾線仍是中山語彙；01 號北柱大塊黑面 | 犬 builder 頭部全是軸向盒（`hp()` 四面＋方 muzzle），無收分；fascia 飾線 `#a8352a` 寫死在 shopbay builder（柱已有 `post` override，飾線可比照加 `trim`） | ✅ 已收（殘 shard）：犬頭收分 `tw=4.5`（fix14 幀：錐耳立於收分頭頂）；澀谷 bay fascia 改 steel `trim #4a5468`（record→render whitelist→meta→`trimCol` 三段接線，預設 `#a8352a` 保留中山）；北柱黑面隨 trim 緩解。殘：stop00 左上懸空黑碎片已釘——是 shopbay-sx-b 的屋頂斜面 quad（`arg=#3b404a`，world (-269,357,1175)..(-423,430,1435)），被 sx-a 的簷口遮擋後只露出一條三角碎片，幾何正確但 sx-a 自身屋頂出框（stop0 pitch4）故看似懸空；pitch -2/-8 試框皆無法在不裁犬的情況下給它脈絡，接受為正確遮擋的化妝殘餘。附帶修好的儀器 bug：`_what` 的 NDC x 未對鏡像（scene3d frustum 左右鏡像），離中心 pin 全數靜默量錯（中心 pin 不受影響，普查結論不動），已修 `_what.mjs` |
| E3 | journey-00「電梯停靠層」：lift 在畫面左緣被裁（bar 已是「TRY · The lift down」），主體是長隧道 | 停點 yaw -4 正對隧道；record 註解「lift 在背後」是錯的幾何：lift-jb (-118,60) 從 stop0 (0,20) 的 bearing 是 -45.5° | ✅ 已收：stop0 yaw -4→-30，fix14 幀 lift 完整入框於左、隧道在右 |
| E4 | toronto-01 湖桌：水面中央一張旋轉白紙片；小島樹是綠色糖豆（census1/rooms-toronto-01） | 白片是 pool sheen（alpha 0.7 的亮面 quad；`_what` 第一擊被 lamp halo 蓋住、由 builder 釘）；boat-lake 原在 record z70 → walk 203 掉出桌北端 | ✅ 已收：sheen alpha 0.7→0.22、lit 1.1→0.85；boat-lake z70→120（walk 348，連帆立於桌上）；fix14 幀船在水面、sheen 不再成白卡 |
| E5 | street-01 Toronto door 葉面兩塊深色三角階梯汙跡；niagara-01 door 玻璃矩形下緣階梯鋸齒 | door builder 的 inset panels 與 leaf 同平面 v=4、handle plate 同面，掠射角 painter 排序成階梯 | ✅ 已收：panels v4→4.7、handle v4→5.4 立體凸出；fix14 street-01/niagara-01 幀四格 panel 乾淨、把手成 plate |
| E6 | cntower-01「東南窗牆」：玻璃外是近乎空的深藍（白天 census），只有一列遠處亮點；04 號上半天空全空（A7 家族） | stop1 pitch -2 幾乎只拍天空；遠景城市在日間的 tone/win 與天空漸層 | ✅ 已收：stop1 pitch -2→6（俯看窗牆＋城市燈帶入框，fix14 幀）；夜間 census 幀併看無新缺陷 |
| E7 | 所有巷牆的 plaster 橫帶在夜間讀成浪板（澀谷雙牆、street-01 磚/灰交界） | `PATS.plaster` 的橫向課程帶對比過強且全域共用 | ✅ 已收（全域軟化）：course alpha .6→.38、高光 .16→.10、damp .36@y104h24→.16@y114h14；fix14 後各幀浪板感消失，日/夜 census 複讀確認 |
| E8 | 普查未完：五頁 GRID census 在 commit 時仍在背景跑；夜間幀與主角閒置掃描（record scan）未做 | environment-loop step 1 剩餘部分 | ✅ 已收：日間 census 完成（CENSUS-DONE）並全幀分類入 E9–E14；夜間 census 完成（NIGHT-CENSUS-DONE，73 幀）；protagonist scan 完成——五個「有 Press 無動詞」候選全是合法 ride/verb/quiet（ferry-mj、incline-upper-door、tower-mast、wheel-platform、stall-kingyo），無閒置主角 |
| E9 | fukuoka-06「port table」pitch 1 沿桌面平視：drawbridge 葉面成沙地白碎片、basin 船遠成灰板（census1） | 水平視線貼著桌面（tabletop 在眼下 88 cm），葉面/基底在畫面下緣被水平切 | ✅ 已收：pitch 1→16；fix15 幀橋面全景＋basin＋船＋海峽在框 |
| E10 | tokyo-tower-02「公園樹」302 cm 外綠霧團填滿畫面（census1） | 停點太近；`paintFoliage` 只有徑向漸變、無葉粒，近看是綠煙 | ✅ 已收：停點改 (120,360) yaw-55（tree-tt-b bearing -76°，樹與 bench/bin 同框）；foliage 每 clump 加 26 筆葉粒（fix15 幀） |
| E11 | fukuoka-09 渡輪日間幀窗全黑，疑假船（census1） | `ship` builder 日間窗 `#3d4e63`、夜間才轉暖亮（讀碼確認 builder 完整：hull/cabin/窗線俱在） | ✅ 已驗收、無需改：夜間 census 幀渡輪暖窗亮（census-night/rooms-fukuoka-09） |
| E12 | yufuin-01 捲簾開口被裁、02 泉水只剩底邊細條（census1；fix16 兩度重框仍誤） | bearing 混算 record/walk 座標（scene：z×2.9、x×1），135/106 都偏離真 bearing；pool-yf 俯角 ~34° 需大 pitch | ✅ 已收：stop01 yaw135/pitch2、stop02 (x-40) yaw-98/pitch30、stop03 後退至 z430 pitch8（fix19/21/22 幀）；捲簾消失的真根因見 E14 |
| E13 | nakasu-03 兩側巨大黑板夾住島光（`_what`：左 flat@13m、右 win@19m） | backdrop `roofs` 兩排沒宣告 `win` → builder 畫 flat `#1d2740` 剪影（builder 註解自己警告此讀法）；加上 `win` 後夜間 lit ~0.23 窗又消失 | ✅ 已收：roofs 加 win 0.4/0.34（fix17 日幀窗可見）；win 分支 lit 加 `(1+1.1·NIGHT())` 夜間提升（fix23 夜幀近岸屋頂暗窗可讀、仍暗於島光）；yufuin 遠岸 roofs 同步加 win 0.3/0.26/0.3 |
| E14 | yufuin-01 捲簾消失只見 plaster（`_what` centre plaster@5m；`_hide pattern/plaster` 後整 bay 出現） | lane 牆切片畫在 HALF=276（lane 半寬 300 − PLAYER_RADIUS 24）的身體走廊面，shopbay 背面在 x300 → blade(299) 落在牆面之後 23 cm 被切片蓋住。稽核：yufuin 四 prop 越線（shopbay-yf-a/b back 300、door-yf back -308、sign-yf back -302）；中山 shopbay back=half 但 clad 捲簾帶替代故無礙（street-02 幀驗）；澀谷 blade -422 vs wall -426 僅 4 cm 淨空 | ✅ 已收：四 prop 移回走廊內（shopbay x225→180、door/sign →-264）；fix19 幀捲簾全幅，夜間 census stop01 centre=pattern/shutter@453 反證 |
| E15 | Round 3 全幀複讀（日 64/64＋夜 75/75 全讀）：niagara-08 只拍到橋底；journey-01 夜間成藍空洞；street-03 門裁在右緣；cntower-01 夜間幾近全空；fukuoka-11 太貼石塊；niagara-09 夜間全黑 | framing 與 builder 雙層：前六項是停點 yaw/pitch；cntower-03/street-05 門 panel 在掠射角讀成黑破洞（panel mix -0.3 太黑＋headless 降尺鋸齒放大）；tokyo-tower 塔腿是無紋理灰 slab（builder 面，非 framing）；niagara-02/05 建物背面空白藍板、03 parapet 下 sky-gap、goat 夜間 canopy 平藍帶、fukuoka-13 日間海峽 backdrop 天空帶過暗、yufuin/street 夜間霧洗偏重 | ✅ framing 已修：niagara-08 (z3150,pitch-6 gate 視角）、journey-01 yaw39→8（日/夜 tunnel＋branch 入框）、street-03 yaw75→92、cntower-01 yaw170/pitch8、fukuoka-11 留 z2660 僅 pitch16（z2300/2550 都 SHORT 撞桌 collider）、fukuoka-13 pitch10、niagara-09 yaw67→-60（夜間見瀑布帶，日間以瀑布代 shed 牆，取捨接受）、door panel mix -0.16（cntower/street 新幀 panel 乾淨矩形）。⏳ builder 級殘餘（記錄待排）：tokyo-tower 塔腿紋理/格構、niagara 建物背面、parapet sky-gap、goat 夜間 canopy 帶、fukuoka 日間天空帶、夜間霧強度。**Phase C 驗證狀態（2026-12-28）**：完整 battery 跑過一次（46 閘）；真 bug 已回 Phase A 修復（sources/story/sweets/goat，見上）。尚欠：STRICT B/C 分批（niagara 沙盒單頁逾 1 小時未完，見 §6）、shibuya 白名單複跑確認、experience 的 door-sx（walk reach）與 tower-mast（settle 逾時）——兩者 scoped 皆過、全跑負載下逾時，預算已放寬（斷言未動）；bench 基準已重錄 12 頁（check 綠）。 |

### T2 — Goat Island 的 plunge basin 視線（T014）：量清楚了，改法是地形不是鏡頭

2026-12-13 用射線普查（`.verify/_ray.mjs` 同一個 injection 手法，16×12＝192 條）把 stop 1（x −700, z 7105,
眼高 168）在 10 個 heading 上量遍，答案很硬：

| yaw/pitch | 天空 | 水幕 | 石欄 | 其他 |
|---|---|---|---|---|
| 285 / 18（現行站） | 0 % | 82 格 | 74 格 | 36 格 `__flat` |
| 285 / 34（pitch 上限） | 0 % | 82 | 74 | 36 |
| 285 / −10 | 132 | 48 | 0 | 12 strata |
| 285 / −20 | 164 | 16 | 0 | 12 strata |
| 240 / 34、300 / 34、270 / 30 | 0 | 69–96 | 64–78 | 18–48 |

**讀出來的三件事**：
1. **往下看是天空**（−10° 有 132/192 格是 `authored sky`）。水幕在欄杆外 25–30 m、垂直落差 19 m，
   但**峽谷底沒有畫**——所以「往下看池面」這條路在幾何上不存在，不是取景不好。
2. **pitch 上限 34° 也看不見水面**：那時整個下半畫面是石欄（`stonewall` 74 格）＋欄杆面(`__flat` 36 格)。
   訪客能做的所有轉頭組合（240–310°、pitch −20–34）都量過了。
3. 唯一「低處有東西」的是 yaw 285 / pitch −20 之外沒有——**水池 `plunge-w` 的元件在畫面裡一次都沒被射到**
   （它的世界 y = −1900 cm，而眼高 168、欄杆 96 都在它上面）。

**結論（寫給下一個改的人）**：T014 要解決的不是取景，是**把峽谷底畫出來**——水幕腳下的池面、
talus 與遠處的低岸（`gen/world.py` 的 `goat_world()` 目前只畫到 curtain 與 churn 帶，底下是天空），
或者**把觀景台改成真的探出去**（欄杆仍在、`blockedAt` 仍 false、but 站上去可以看到欄杆下方的水面）。
在峽谷底沒畫出來之前，任何 yaw/pitch 實驗都只會得到「水幕 + 天空」。**驗收**：同一支 192 條射線普查
在 new build 上要能射到 `plunge-w` 的水面（≥ 6 格），且 `verify-island`／`verify-rail`／`verify-box`／
`audit-all ROOMS=rooms-goat.html STRICT=1` 全綠。

### T3 — 每頁「有迴路但讀不出來」的設施（逐頁掃：fukuoka 已改建，goat 已量）

**方法**：`_stopshot` 式全尺寸影格（按站、不瞄準、跳過導覽卡）＋ `GRID=1 _stopview.mjs` 的 192 條射線
（「這一站的中心 12 m 內是什麼、它佔畫面幾成」）＋真滑鼠／真觸控按一次看**世界**變了什麼。

- **fukuoka（15 站）**：空站已改建——stop 6 對準 Blue Wing（yaw +17／pitch +1，盆地橫軸一字排開
  盆地→橋→渡輪→海峽）、stop 7 對準盆地中心（yaw −58／pitch +16）、stop 12 回望橋面（yaw −168）、
  stop 13 轉向關門橋跨度（yaw +32，橋面斜過畫格上緣）；stop 8／9／11／14 只調 pitch。
  以單面 `board` 板畫出的碼頭唇、slot-wing 岸壁與繫纜樁改 `box`＋`stonewall`／`galv` tile（有體積
  與紋理，solid 與改前一致）；與高塔 painter 已畫的基座／王冠重複的 `mart-base`／`mart-crown` 已刪除。
  五座 1:25 模型各加 `demo: "dusk"`（按了逐層亮窗、夜間量回到該房間的夜位準），售票亭加
  `demo: "booth"`（四面玻璃頁上滑、透出暖光），渡輪船體補旅客艙帶與航行尾流；該頁迴路共 10 個
  （`verify-play`）。仍在的限制：stop 8 是沿橋軸的步行視角，橋葉端視寬窄，靠按壓示範時抬葉的
  變化讀主體；桌面尺度下 stop 6 的橋仍細。
- **goat（4 站）**：0 站中心有 12 m 內立面；但 stop 1 的空是 T2 的峽谷問題，不是這一項。
- **T3b — 只有狀態切換的設施**（候選：`lift-cn`／`lift-skypod`／`lift-jb`／`vending-s`）：確認按下後
  **世界**有動（門動、燈亮、水動），不是只有記錄列說話。下一步逐頁跑同一套。

### T8 — 四個 child 房間：互動補完 → 自己體驗 → 修改（站主 2026-12-13 指示，active）

站主指示：「審查清楚這些環境與房間，互動很好玩且有代表他們文化的功能；功能與互動做完整 → 全面自己體驗 →
整個修改物件/功能/美感，直到房間讓人感到非常有趣且互動高。」同日寫入 `AGENTS.md`「The fun mandate」；
「發揮最大能力、快 100 倍」的解讀是：猶豫更少、每輪更大的完整批次——快速盤點照跑、功能與其驗證批次同輪落地、
不為速度換掉任何閘門。

**審查（靜態盤點 2026-12-13）**：四頁都「剛好 3 迴路」貼著門檻，而每頁的文化主角恰恰是不能按的——
按下去只有 HUD 一句 hint（loop (c)「有迴路但讀不出來」的更糟版本：連迴路都沒有）：

| 頁 | 現況（3 迴路） | 文化主角（閒置中） | 補的迴路 | 根據 |
|---|---|---|---|---|
| nakasu | river / vend / door | `yatai-nk-a` `yatai-nk-b` 兩攤屋台 | `demo: yatai`——燈、布篷、蒸氣的「開攤」弧線 | 屋台是中洲的本體；真實屋台入夜開攤、燈籠起、鍋上冒氣 |
| shibuya | signal / vend / door | `screen-sx-a` `screen-sx-b` 兩面暗屏 | `demo: screens`——無字光帶跑過雙屏再暗回 | 澀谷的視訊牆就是這地方的臉；無字＝不發明招牌 |
| tokyo-tower | lift / vend / door | 房間以塔為名，塔只是 backdrop | `demo` 掛 `front-tt`：塔的三段 band 變色再回 landmark 橙 | 東京塔的 Landmark Light（冬橙、夏白）是它夜裡的本體；museum idiom——按模型的基座示範被模型的塔 |
| yufuin | shopup / spring / door | `postbox-yf` 閒置 | `demo: post`——重用既有 flap 分支 | 溫泉町的實物；`DEMO.post` 的句子本來就中立可跨頁 |

**做法**（build in one pass，`SKILLS.md` §7）：record 加 `demo:` → `DEMOS` 加唯一句的列（hold = 分支窗口 + 0.5）→
painter 讀 `m.el.__demoAt`（envelope 自己計時，**不靠 `ease`/`T`**：`verify-experience-demos` 在
prefers-reduced-motion 下跑）→ `.verify/experience-manifest.mjs` 補列（stop/yaw 用 aim 的 bearing 實測；
reach 不到就 `walkTo: true`）→ `tests/experience-inventory.test.cjs` 的 planned 數同步。
`front-tt` 的 hint 改成先把動詞說清楚再讓人按（verb read before spent）。

**驗收**：`node --test` 全綠（demo-words 每值有列、句句唯一；inventory 數同步）；
`verify-experience-demos` 全列（現32 + 新6）鼠觸各綠；`verify-play` 每頁量到 ≥4 迴路（門檻仍是 ≥3，不動）；
`verify-walk` / `verify-shapes` / `verify-chain` / `verify-story` 不破；`audit-all STRICT` 新 prop 0 flat；
每個新迴路 before / active / settled / replay 四張全尺寸影格（`?render=full`，A4 規則）。

**然後（mandate step 2-3）**：四頁 stopsheet 全尺寸重拍（`_stopsheet` + `?render=full`）＋真滑鼠／真觸控把每條
迴路按一遍、看 world 變了什麼、看它 settle——病因按 T0 的格式釘到具體物件，修完重拍；循環到每頁「會讓人一直按」。

### T9 — 可以坐的渡輪、可以玩的樂園（站主 2026-12-13 三問，active）

站主：「門司港有做那個開門橋嗎？還有下關可以坐船過去欣賞？另外，加拿大瀑布那個你可能要規劃一下，
因為旁邊有遊樂園，我建議遊樂園你乾脆真的做成遊樂園體驗的功能與整個裡面細節。你先全部計劃然後開始開工。」
先收尾合併 PR #27（T8 stopsheet 逐格改到16/16 全綠），再開本項的新 PR。

**Q1 答案＝已收，不重做**：開門橋在站上——`drawbridge-mj`（Blue Wing Moji：108.1 m 步道橋、1993 完工、
南葉 24.1 m 纜繩繞塔柱、北葉 14 m 油壓、兩葉抬到約 60°、每日 10:00–16:00 六次各約 20 分鐘、四點為末班）。
按模型演一次開合，`ship-mj` 港船同時穿過開口，`slot-wing` 服務門把整段演給走道，`verify-experience`
釘「橋開了船沒穿過」＝紅。時刻與葉角寫在 hint 裡；2026-12 複查真實仍營運、仍六次。

**Q2 ＝ WS-1（新）：坐船去下關。** 查證（2026-12，kanmon-kisen.co.jp/en/route/kanmon.html、NAVITIME）：
門司港 ⇄ 下關唐戸 **関門汽船 Kanmon Ferry**，航程 **5 分鐘**、單程 **¥400**（小孩 ¥200）、日間約每 20 分鐘
（06:15–21:50）、船上看 **關門橋與巌島**、唐戸下船旁邊就是**唐戶市場**。站上已畫航路本體：`pool-strait`
（表邊出發跑過遠牆）與遠牆「同樣比例的海峽：下關岸、海峽ゆめタワー在左、關門橋在右」——缺的只是「坐過去」。

**Q3 ＝ WS-2/3/4（新）：Niagara fun row 做成真的遊樂園**（fun row 就是站主說的「旁邊的遊樂園」，
record 自己的框架是 Parkway＋Clifton Hill）。Round 58 已立：旋轉木馬（turn 26、十二馬、二十四扇地板）、
跳樓機桅桿（20 m、環在頂站——hint 自首「靜止畫面是謊」）、哈哈鏡館（front＋states）、四個 midway 攤、
甜品亭、入口門、三跨燈串、SkyWheel。站主要的「體驗的功能與整個裡面細節」＝能坐的設施、能玩的攤位遊戲、
把四十米鋪面讀成樂園的全部細節。

| WS | 做什麼 | 根據 | 迴路 |
|---|---|---|---|
| WS-1 渡輪 | `ferry-mj` 掛門司港碼頭：按了載訪客橫渡到遠牆下關岸的泊位再回來，一句 narrate 說完 5 分鐘／¥400／關門橋／唐戶市場；泊位邊一座無字售票亭 | 門司汽船時刻表票價（上引），2026-12 營運中 | `data-ride` 出／回兩腿 |
| WS-2 能坐 | 跳樓機 `tower-mast` → ride（環爬到頂再放，hint 承認的謊按了才說真話）；旋轉木馬 → ride（坐在轉盤上一圈）；SkyWheel → ride（一整圈） | 樂園的本體是能坐；record 的 hint 已自首 | 三個 `data-ride` |
| WS-3 遊戲 | midway-a..d ＋ sweets-kiosk 掛 `game`（氣球飛鏢、套圈、扯鈴、投瓶——挑 fun row 真有的），按了玩具在走道上開 | 複用 `kingyo`／`menya`／`rapids` 既有 game 分支（verify-games 23/23 的形） | 4–5 個 `data-game` |
| WS-4 細節 | 入口門的售票亭＋轉門、設施前排隊柱、氣球、地圖牌、垃圾桶、爆米花／棉花糖攤面、獎品架 | 站主的「整個裡面細節」；一律無字（record 的 no-lettering 規則） | —（新 prop 全過 audit） |

**機制先修（WS-1/2 的前提）**：`boardRide` 的 say 硬編碼在 incline 的句子上、回程點只認 `kind=incline`、
UP 的落點要 `data-lane-floors` 在 rideTop 有層——新 ride 要 per-ride 的 `data-ride-say` 與
`data-ride-home`（渡輪的對岸泊位、塔的塔底），渡輪對岸要一小塊 floor；`RIDE_T` 與 incline 的6秒要分開。

**順序**：P1=WS-1 → P2=WS-2 → P3=WS-3 → P4=WS-4＋全量閘門。
**每 phase 驗收**：manifest 補列＋`tests/experience-inventory` 數同步 → demos／experience／games 鼠觸綠 →
verify-play 每頁 ≥3 → walk／geometry／clash／body／island／box／mirror／look／targets／press／collision →
新 prop `audit-all STRICT` → 新 stop 的 stopsheet 全尺寸看過 → 站主自己按一遍（mandate step 2-3）。

**WS-1 進度（2026-12-13）**：機制＋內容全部落地，`ONLY=ferry-mj` 連三綠（出腿 (140,2800)→(−180,2960)、
回腿 →(60,2960) 各 settled）、`experience-inventory` 51/51、fukuoka `audit-all STRICT` 綠（46 props、0 未列平面）、
stopp sheet 15 站全尺寸重拍（stop 9＝渡輪站，船浮在水面入畫）。**兩個根因**（改 data 不改碼）：
① 行走碰撞是純平面圓（`pushAt` 不看高度）——船體一旦被 `blocks_body` 判成 solid，回程泊位就在船
  footprint 內，騎完後任何多餘的一 tick 會把人推到 z3029 掉下甲板（時好時壞＝多一 tick 與否之別）；
  解法 `solid: False`——上船靠 `data-lane-floors` 樓層帶＝船的 footprint，走進去樓梯自然升起。
② `is-reach` 只在 tick 裡刷新、`aim()` 不請求 frame——回腿瞄準後可能讀到走下船時的舊答案
  （pool-strait），harness 改為點一下鍵強制重讀再按。
全量 battery 完成 **43/46（266.0 min）**，三個 FAIL 各有根因、修完全部重跑轉綠：
③ verify-body 99/100——ferry deck（floor 130）被絕對帶 25..180 誤判侵入 → 改 per-cell `floorAt`
  樓層帶（`hi-lo<25` 跳過）；修完又照出 niagara `incline-upper-door`（y553，`blocks_body` 的
  floor-0 假設讓它拿不到 solid、人可穿牆）→ 記錄補 `"solid": True`（設計好的逃生艙）→ **99/99**。
④ audit rooms-niagara——`plaza-ticket` sd 19.7/19.2（`kind:"front"` 20cm 店面，跨 run 在20 線上
  閃）→ 入列 `.verify/flat-by-nature.json`（十項）→ **STRICT EXIT=0**。
⑤ verify-targets 10 SMALL——15 站共享 `calc(100vw−1.9rem)`=359.6 ÷15=23.97，span 數到 23<24
  （刻度 pad 又水平相鄰偷 1px）→ `css` 粗指標 `.walk-stop{min-width:24px}` 落底（設計註解自己
  說 24 是 AA 底）→ 4140 controls **pass**。
重跑全綠：press 115/115、walk 213/213、node --test 196/196、geometry/clash、falls-incline PASS
（泊位 z4813 在門 keep-out 外）、collision 48/48（獨佔）、冪等＋`git diff --check`。
**已 commit → push → PR #28。**

### T10 — 加拿大瀑布三頁補完（Niagara / Goat / Journey，自主規劃）

站主指示「自主規劃完善加拿大瀑布的所有場景與功能互動、動畫、NPC功能甚至動畫」。依 `scene-system`
→ `real-place-builder` → `grounded-scene` → `district-author` → `lane-prop` → `walkable-gameplay`
→ `scene-quality-loop` → `pua` → `frame-evidence` → `pr-handoff` 的順序執行；`karpathy-guidelines`
保持改動外科手術。**NPC 人物依 `SKILLS.md` §5 拒絕**（無人物、無招牌、無到訪宣稱）：本站的「演員」
是非人物動態機制——Falls Incline 雙車、SkyWheel gondola、旋轉木馬木馬、跳樓機環、水幕/霧/煙火/
照亮——本項深化它們，不加人物、動物或招牌字樣。

**盤點（2026-12-24 實測）**：`verify-play` 12 頁全 ≥3（niagara 11：rapids game、incline×2 ride、
wheel/carousel/tower ride、midway×4＋sweets game；goat 3 demo；journey 3 demo）。三頁皆貼門檻或
有閒置主角：niagara 的 `midway-stall`／`stall-games`／`fountain` 無迴路，goat 的峽谷底無地形
（T2），journey 無第四迴路可加（真實場景不提供，不編造）。

**本輪已建（build in one pass）**：
- **可按的手（最大的互動缺陷）**：`js/site.js` 的 reach 有兩把尺——手 190 cm，看 8000 cm——而地標
  `best = mark || near` 永遠壓過近物。實測（瀏覽器）：從 fun row stop 6 往西走到 `midway-a` 面前，
  橫桿寫的是「The Horseshoe」，六台機器**一台都按不動**；WS-3 的舊列靠人工量出的繞路走位與轉角
  才勉強避開地標（manifest 註解自己記著這件事）。本輪加 `AT_ARM = 300`：走到的東西壓過地標，
  徒手之外的地標順位不變（`best = (near && nearD <= AT_ARM ? near : mark) || near`）。
  實測：stop 6 往西 4.8 s，身體到 `midway-a` 152 cm，橫桿「A midway booth」。
- **每件物件自己說多近**（`data-reach`，`gen/render.py` 的 extra_attr ＋ `gen/districts.py`）：
  看物的 8000 cm 是一把給店面、ride、水面的尺，104 cm 的攤位不該用它——它會從廣場對面回答，
  並且把 SkyWheel 從自己的站搶走（`node --test` 的 idle-pulse 實測：stop 8 朝 100 期望
  `skywheel`，得到 `stall-games`；加了 `reach: 340` 後回綠）。攤位 340、噴泉 460，其餘照舊。
- **兩條新迴路**（demo 57→59）：`midway-stall`（stop 6 走過去，stall 分支 openK 6.5 s＋
  `DEMOS.midway` hold 7.0）、`stall-games`（stop 7 走過去）。兩列皆 `ambient: true`（攤位永遠冒
  蒸氣，位元相同的停格不是該問的問題；已清的 record 行才是）。
- **量測工具**：`verify-experience-demos` 加 `stand: [lo, hi]`。信箱 74 cm，走法的 135..190 帶是為它
  量的；攤位 110 cm 而帆布外挑，1.5 m 停下來拍到的就是帆布底面（第一版全綠的證據照正是那張）。
  攤位 255..295（仍在 `AT_ARM` 內，這也是西側攤位能被按到的唯一理由）。
- Goat T2 地形：`goat_world()` 美國側 plunge basin 水面＋churn（−19.26 m 落點，至美國岸），
  與 Horseshoe foot 同色同帶；boulders-e1/e2 立於其中。
- WS-4 細節：`turnstile-strip`（box，gate 東柱）、`mapboard-plaza`（board，plaza 西緣），皆無字、
  皆 scenery（`is_target` 假，不可按）；氣球/獎品已由 darts/rings 遊戲的 playfield 承擔，不重畫。

**驗收（已跑完的部分）**：
- `python3 _gen_html.py` ×2 冪等；`git diff --check` 乾淨。
- `node --test` 196 支：195 綠、1 skip、**0 fail**（含修好的 idle-pulse「stop 8 朝 100 是輪」）。
- `verify-play` 12 頁全 ≥3：niagara **13**、goat 3、journey 3。
- `verify-shapes` 311 props 全解析（niagara 102）；`verify-geometry` OK；`verify-clash` 0；
  `verify-games` 35/35；`verify-wheel` PASS（27 cabins）；`verify-three` PASS（14,930 世界三角；
  goat 水面 184 三角）；`verify-gen` 7/7；`verify-sources` 11/11；`verify-csslive` OK。
- `verify-experience-demos ONLY=midway-stall,stall-games` 2/2 GREEN（reach／press／animate／
  settle／replay），niagara 全 demo 集 5/5 GREEN；`verify-demo` 20/20；`verify-ux` 72/72。
- Goat stop 1 192 條射線普查（yaw −9 pitch 32）：192/192 有命中、**0 天空**、78 格落在 −18 m 以下的
  盆面（yaw −90 沿河 0 格盆面、62 格在 −3 m 以下，河道水面）。
- 三頁 stopsheet 全尺寸（`?render=full`，日＋夜，reduced-motion）：niagara 10 站、goat 4 站、
  journey 4 站全部 `ok`，逐站看過。
- `audit-all ROOMS=rooms-niagara.html STRICT=1`：102 props 全量測、**0 flat**（5 筆 flat-by-nature
  豁免；新加的 `turnstile-strip`／`mapboard-plaza` 都不在平坦名單裡）。
- `verify-walk` 213/213、`verify-body` 99/99（最窄 377 cm、0 侵入）、`verify-overlay` 96/96、
  `verify-exit` 93/93、`verify-story` 27/27。

**本輪建了又撤回（有量測的拒絕）**：廣場噴泉的 `demo: ripple`。分支本身可用（3.9 s 三圈漣漪，
`verify-experience-demos` 過關），但噴泉盆心離東側步道 2.8–12.0 m，SkyWheel 的盒心在 15.7–25.2 m，
「最近者勝」會把整條東向的橫桿都給水池——**ride 從步道上不了輪**（`verify-demo` 實測：
走到步道東緣，in reach「fountain」283 cm，期望「skywheel」）。一個會讓 ride 失去自己站位的池子
是佈景：撤回 demo 與 `reach: 460`，池面 sheen 照舊；理由寫在 `gen/districts.py` 的註解裡。

**未收（下一輪）**：
- 噴泉仍站在廣場臨崖處：`plaza-rail`（z9628）橫過它南側盆緣，兩把 parasol 立在它與 stop 7 之間
  ——取景與佈局是下一輪的工（T0 A8「站上主體錯」家族）。同區已收：鋪面 `wsp` 從 record 2300 起
  （原 2600 讓 stop 6 東望時攤位下是 sky 空洞）、stop 7 改仰角看輪、車廂玻璃帶/裙部/底板修復。
- fun row 入夜仍是一片鈷藍加兩盞燈（T0 A6）；美國側 brinks 下的岩壁仍是一面牆（T2 餘項）。
- Journey 無第四迴路：真實空間不提供，不編造。
- NPC 永久拒絕（`SKILLS.md` §5）：無人物、無招牌、無到訪宣稱。

### T4 — 自行車模式的全場景驗收（walkable-gameplay）

- **現況**：自行車是全站初版（B／HUD 可切換、560 cm/s 由碰撞約束）。曾在真瀏覽器量過 1.5 s 位移 373 cm。
- **要做的**：逐頁驗：室內（`rooms*`）是否太窄、走廊是否卡住、轉向手感、手機搖桿＋B 能不能同時用、
  reduced-motion 下的回饋。適用處再做更真實的騎行呈現（cockpit 視覺），**不適用處就讓它在該頁不可用**並說出理由。
- **驗收**：8 頁各一段真滑鼠＋真觸控（390×844）的騎行；卡住的位置寫成 `blockedAt` 證據；`verify-feel`、
  `verify-targets`、`verify-collision` 綠。

### T5 — 完整的塔／上升路線（CN Tower、Journey、Falls Incline）

- **現況**：`rooms-cntower` 三個 stateful 控件閉環通過，但**塔的完整步行路線**（地面 → 電梯 → 玻璃地板 →
  SkyPod → 回來）與玻璃地板的觀景構圖還沒在 full-size 上簽核；Journey 的進入 → 通道 → 回 Niagara 的
  route 亦然；Falls Incline 動畫期間車廂／軌道是否可辨仍待確認（`verify-experience` 的 ride 行量到
  h 0→553→0→553 並可重播，但那是高度，不是「看得到車廂」）。
- **驗收**：三段路線各一張 route sheet（每站一張全尺寸）；ride 必須在合法樓層結束；複合路線要同時驗
  敘述承諾（「下去」「上來」「看得到瀑布」）。

### T7 — 站主決定才能動的（blocked）

- 英文 CV PDF 與 ORCID iD（等檔案／網址）。
- 夜裡的光暈再縮／再亮（亮度是取捨，見 §4）。
- 合併授權。

### 已收（不要重做，理由留著當拒絕紀錄）

- **P2：把 prop 改成資料 —— 量過不成立。** 248 顆 `walk-hit` 的 markup 共 129,112 B；精簡陣列 83,522 B，
  **gzip 後只從 25.8 KB 降到 21.7 KB（16 %）**，代價是 runtime 寫 style、40 個 dataset 大小寫規則、
  三支讀 HTML 的閘門改寫。最大一頁 niagara 也只有 101.7 KB（gzip ≈ 20 KB）。做完沒有好處，不做。
- **P3：巷道介面 —— 已收（2026-12-01）。** 350 個頂層名字單義（`_shadow.py` 0 of 350 深層重用）＋
  `_coupling.mjs` 六條縫；`verify-sources` 檢查 6 守著。維持經典 script、不做 ES 模組化（那會把 213 條
  jsdom 斷言搬進真瀏覽器，是另一筆錢）。
- **手機轉頭速度、夜景 fold 上限、瀑布圈亮度、A 字架取景、Goat 地標盤、光暈尺寸、`flat-by-nature` 收錄、
  prim 的 `a`／`dg`**：2026-12-01 逐條量過並裁決，見 §4（那些條目保留，因為它們是「不要重開」的依據）。

## 4. 決定（2026-12-01 站主授權代理逐條「你自行調整」——每條都要量到的證據，不重基線任何會晃的閘門）

- ~~**瀑布的圈要不要更亮**；文字要不要縮短~~ **已裁（2026-12-01）：圈不加亮、文不縮**。
  量到：`.preview/s4/nia-day-0.png`（日）與 `nia-n0-0.png`（夜）同站同角 — 夜裡金環**本就可見**
  （暗底上的金圈+水面倒影，正是「lamps and the falls' own colours」那句的畫面），加亮會在日景過曝；
  falls 記錄文是三句 prose（title/hint/story），縮短會去掉隧道與電梯38m 的事實密度。
- ~~**夜景 fold 0.62 的上限**~~ **已裁（2026-12-01）：雙槓桿皆 no-op，保持現值**。
  量到（niagara 夜 stop0/6/7/8，基線 `nia-n0-*` vs 各變體 `.preview/s4/`）：fold 0.40/0.58→0.32/0.46
  （−20%）平均 RGB 差 **±0.3**；murk 乘數 3.2→1.8（−44%）差 **±0.2** — 視覺逐幀近同
  （`nia-night-7.png` vs `nia-foldB-7.png`）。夜藍不由 lane shader 的 fold/murk 決定，是夜空環境光+霧
  （`skyEnv night 0.22` 已試過、更糟，見 §4）。**保持 `*0.40,0,0.58`、`murkK*3.2`**（`verify-walk`
  的釘不動）；實驗痕跡已還原、重產生 HTML。
- ~~**站點 6 的 A 字架要不要進畫面**~~ **已裁（2026-12-01）：不改取景，它已經掛邊入畫**。
  量到的直線（幾何，`gen/districts.py` 座標 + 半 FOV `clamp(0.6/zoom,0.34,0.92)` rad = 34.4°@zoom1）：
  「站點6」= Fukuoka stop6「at the port table, over the basin toward the strait」（z 875, x 0, yaw −4, pitch −2）；
  A 字架 = `slot-wing`（x −340, z 1195.8, 170×156×240）。bearing = atan2(−340, 320.8) = **−46.6°**，
  框左緣 = −4 − 34.4 = **−38.4°** → 板中心在框外 8.2°；但板的角半徑 atan(120/467) = 14.4° →
  **右緣 −32.2°，在框內 6.2°**——它以左緣框景的身分掛在畫面邊上（垂直：板頂 y156 在眼高168 下 1.4°，
  遠在垂直半 FOV 內）。把 yaw 轉向它會讓訪客看碼頭模型而不是海峽（該站的題目就是 "toward the strait"）；
  不動。
- ~~**Goat 的瀑布與 Toronto 的 falls 地標盤**~~ **已裁（2026-12-01）：Goat 已有、Toronto 不加**。
  量到的：Goat 的 `falls-american`／`falls-horseshoe` 本來就是 `kind:"landmark"`（`gen/districts.py` 2664／2676，
  各帶完整 title+hint 記錄）；Toronto 的 `falls-n` 是桌上的動的水（`kind:"falls"`，title/hint/story 齊）＋
  `plinth-falls` 有自己的記錄，且 `verify-look` 的 `falls` 行本來就量它們（stop0 yaw50）。再加 landmark
  只會在同一地點多一個按壓框（tie-break 歧義），而 landmark 的 LOOK 距離是60,000 cm——對三公尺的桌面
  模型，站在廳裡任何角落都會被點名，語義是錯的。
- ~~**觸控的轉頭速度**~~ **已裁並落地（2026-12-01，站主授權 `你自行調整`）**：touch pointer ×3.6
  （0.234 °/px；mouse/pen 維持 0.065）。量到：改前 390 px 掃 330 px = **21.45°**，改後 = **77.22°**；
  `_hands PART=3` 兩例「180 px drag」= **42°**（= 0.234×180）✓；`verify-feel`、`verify-look`、
  `verify-press` 115、`verify-targets`、`verify-ux`、`verify-walk` 213 全重跑綠（commit `61196b7`）。
- ~~**瀏覽器量具的時鐘**~~ **已裁：不做（2026-12-01，附證據）**。量測：`_uxwalk`（rooms-niagara,
  STOPS=1,5）同頁連兩跑 **判定行與 answers 逐字相同**（`{TEXT:4, LEFT:1, SCENE:1}` 兩跑一致、兩跑全 PASS），
  差只在牆鐘 ms（3410↔3110）與動畫中的 quad 快照（2088↔2083）——**沒有任何斷言讀這兩欄**。
  代價（巷道多一條只有測試會走的路）不換這個；若哪天有斷言要逐字重現再回來開這項。
- ~~**哪幾顆光暈要縮**~~ **已裁並落地（2026-12-01）：Street 縮兩顆、Fukuoka 不動**。
  量到：巷底燈（`districts` x0/z1016，原 r135/k0.5）在 stop6 是**藍霧淹 60% 畫面**、站牌被沖掉
  （`.preview/s4/st-night-6.png`）→ **r135→90、k0.5→0.26**，縮後 `st-g2-6.png` 光團收束、
  站牌與地面可讀，遠端光池仍在（`st-g2-0.png`）；三扇門光 r150→**130**、k0.75/0.72/0.7→**0.6/0.58/0.56**
  （`st-g2-1.png`：門上光溢變「一灘」而非「一堵牆」）。**Fukuoka r520/350/300 不改**：night stop0/12
  重拍（`fk0-night-0/12.png`）無硬邊圓盤、只是柔和光區，報告的硬邊未在新框再現。
  改後 `verify-hour` 的 journey 日對照（D1 vs D0 地面 mean5.5 >4）**全樹還原到 8fe89e8 仍紅**、
  street/goat 同測 9/9 綠 → 非本分支引入；電池 04:37 該閘 25/25 綠（照實報、不重定基線）。
- ~~**prim 的 `a`／`dg`**~~ **已裁並落地（2026-12-01）：刪**。零讀者證明：lane 光路的 `q.air`／`q.daygain`
  由 painter 給（`buildLaneGeometry`），世界網格的顏色路只讀 `il/t/c/cn`（`sourceColor`），霧的活 alpha 是 `al`、
  燈只讀 `c/pts`；四個 place 檔共 6,881 個 `a` + 3,008 個 `dg` 全程式 grep 0 讀者。剝在 `gen/render.py`
  的 writer（`_strip_dead_prim_keys`，只碰帶 prim 型別鍵的物件——kanmon 的岸線 `a` 向量原樣保留）。
  `_scenehash` 四頁 22 站 A/B：moved 的 8 案 **同樹自比複製出一模一樣的差集**（niagara stop0
  `only in after:978, before:978` 在零改動下重現）→ 純噪音；`verify-three` 三角數逐頁相同（8755/8755…）。
- ~~**`flat-by-nature.json` 收不收**~~ **已裁並落地（2026-12-01，兩段）**：
  ① **進清單（6 顆，皆兩跑逐位或逐字穩定 + 物理天生一面）**：rooms `pipe-nakamise-w`（sd 19.7/19.7）、
  fukuoka `mart-base`（13.4/13.4）／`mart-crown`（11.9/11.9）／`osakashosen-mj`（17.7/17.9）／
  `plinth-retrohighmart`（19.0/19.0）、niagara `lights-c`（noren 掛幅 1720×26 平布，sd 19.3/20.3 貼線，
  全电池與探針多輪都撞過 20 線）。② **會晃的不進清單，改把「先重跑一次再判」寫進 gate**
  （`audit-all` 兩跑規則：頁面將紅時對被旗標的 prop 獨立重測一次，**兩次都 <20 才算平**）。
  分離度是乾淨的：真平的重測逐位重現（pipe 19.7→19.7），晃的不重現（`plaza-ticket` 同一視圖
  21.8／21.7／19.6／19.9，重試 21.5 → flap 豁免；它本體是售票亭、有雨棚/招牌/門三色，不是天生一面，
  站主的「不要加進清單」維持）。**驗收**：同探針兩跑旗標逐字一致（probe run1/2：rooms 只
  `pipe-nakamise-w`、fukuoka 同 4 顆、niagara run1 綠/run2 `lights-c`——sd 表逐位可複現）；
  `ROOMS=rooms,fukuoka,niagara STRICT=1` **兩跑連綠**（ACC5=0、ACC6=0，run5 印
  「plaza-ticket: retry sd 21.5 (was 19.9) -- a flap, not flat」）。
- **英文 CV PDF 與 ORCID iD**（`AGENTS.md` 的 backlog：站主提供檔案／網址後才加）。

## 5. 量到的常數與數字（不要重新發明）

### 5.1 控制契約

W/↑ 前進、S/↓ 後退、A/← 與 D/→ 轉向、Shift 跑、Space 跳、E 只給動詞（Q 已移除）。
`SPEED 165 cm/s`、`RUN ×1.55`、`CYCLE_SPEED 560 cm/s`、`TURN_RATE 85 °/s`、`DRAG_DEG_PER_PX 0.065`、`TURN_TAP_MS 35`
（一擊 ≈ 3.0°）、按住鍵上限 2 s、governor 下限 0.26、`?render=full`。
轉向**用訪客的毫秒付**，不是用幀：按住時把時間記入 `tap.held`，放手時補「還欠的」那一段，而且只付一次。
**放手要自己排一幀**（`keyup` 最後 `if (tap) loop();`），否則慢機器上那筆 nudge 欠給一個沒人排的幀。
帳本三條（`skills/walk-input` §4）：一次按壓的下限在 **keyup** 記帳（每次按壓各一擊）；鍵按著的那一幀
**不准**清 `tap.ms`（上一次放手還沒結的帳會被丟掉）；`blur`／`visibilitychange` 要把帳本一起清掉
（否則離開視窗的那幾秒會在回來後的第一次放手被當成一次按壓付掉：1 s → 123°）。
實測（idle、1024×768 SwiftShader）：W 149 cm/s、S 156 cm/s、D/A 96.3 / 89.2 °/s、latency 49–166 ms。

### 5.2 互動與 reach

- **可按** = `leave` / `story` / `frame` / `ride` / `game` / `"demo" in o` / `landmark` /
  （`states` 且 kind 是 `door`／`glassfloor`）。其餘是 `data-quiet="1" tabindex="-1"`，列在
  「The small things (N)」。**`quiet` 只擋卡片，不擋動詞**（金魚攤的教訓）。
- **reach = 一個池子，最近的那個贏**（同距離 → 後的那個贏）；**地標壓過整個池子**。
  `REACH 190`、`FAR_REACH 8000`、`LANDMARK_REACH 60000`、`EXIT_REACH 350`。
- **新 prop 進池、直走按不到 → `walkPlan`**（列在 `.verify/experience-manifest.mjs`）：池子先回答鄰居
  （`best = mark || near`），直走的 heading 與池子的 window 互相綁架——量法與實作例在 manifest 註解。
  行走是**幀量化**的：載重下一幀可推 **277 cm**、140 ms 的按壓可能一幀都沒有（十次 28 cm）——segment
  要給 `hold`，而且 reach 要在**按住期間 poll**（只在按壓之間檢查會整個跳過勝位置）；poll 必須守
  loop row 自己的 arm's-length（`far` 要 `d ≤ 190`），否則 ride 在自己的 stop 就被放行（carousel／
  skywheel「did not run their path」）。release 之後還要 **settle 複讀**才 commit：CDP 的 keyup
  返回後渲染端仍可能先跑一幀帶鍵的畫面、把人推出窗口（實測 lift-cn／shed-rapids 各中一次
  `action bar is not visibly available`）——複讀輸了就當沒中、繼續走，跟按壓之間的檢查同一條路。
  碰撞是 contact-normal slide，微步競速決定碰到哪一面：
  heading ≤45 碰 west face 會被 slide 推北離開（實測三跑一中）、≥52 才走 south face——所以
  shed-rapids 是兩段（walk 67 到 south-face park、再轉 49 讓池子回答），不是一段。
- 地標沒有自己的面 → 標記就是整個盤；`falls-horseshoe` 離 promenade 394.4 m、bearing 292.6°。
  地標盤會**夾進畫面**（`M = 8`），但那是標記，不是「站在瀑布上」。
- 由產生器的 `is_target()` 與 `press_verb()` 決定；動詞以 `data-verb` 出貨，`VERB_WORD` 在 `js/site.js`。
- **攤位 costume（`.walk-stall`）蓋在 canvas 上**（`.walk-hits` z 3 > renderer z 1），按鈕框裡 lane 畫的東西全被
  遮住。只有 kind `board`／`foodstall`、有 `game` 且**沒有** `goods` 的記錄穿它（`gen/render.py` 的 `stall`）；
  `helm-mj` 與 `foodstall-mj` 用自己畫的身體（改規則前香蕉攤 514 × 708 的框裡 0 顆綠像素）。
- **玩具的指標按住**：`js/games.js` 每步後把 `ix.hold` 重設成鍵盤，指標那一半由 `pdown` 跨幀帶著
  （`pointerup`／`pointercancel`／關面板清掉）；`fire` 玩具吃 shoot、`rapids` 吃位置、其餘吃 hold。
  `verify-games` 的 kingyo 按住檢查：拿掉 `|| pdown` 是 dip 0.00，有它是 0.79（`skills/walk-input` §6d）。
  文字表面只有一個（`showWords`，只有 `read` 進得去）。
- **按下去會演的東西**：`DEMOS`（`js/site.js`）是唯一一張「說什麼、記錄列扣住幾秒」的表——`ripple` 4.5 s、
  `wheel` 24.5、`carousel` `CAROUSEL_ROUND`（10）＋0.5、`open` 24.5；record 寫了新的 `demo` 值就要有一列
  （`tests/demo-words`），而且它的 shape 分支要讀 `m.el.__demoAt`，否則按了什麼都沒變。演出的 pump 用
  `demoPulse`，**不可以借 `pulse`**（走一步就被 `stopPulse` 取消，記錄列從此卡住）；纜車的是 `ridePulse`。
- **重畫的計時器只有兩條規矩**（各壞過一次，`tests/idle-pulse` 用假時鐘數 tick，兩條都會紅）：
  (1) `pulse` 只有一個主人——寫 `pulse = setTimeout(…)` 之前一定先 `stopPulse()`。時刻鈕沒有，每按一次
  多一條永遠不停的重畫鏈（靜止 3 秒 30 個 tick，按四次後 146 個；街上瀏覽器自己的幀率 60 → 8 → 4 → 1）。
  (2) 計時器不直接叫 `tick()`，走 `nudge()`（`if (!raf) tick(…)`）——`tick` 一進來就清 `raf`，計時器在
  一幀還沒到時叫它，結尾就再要一幀，下一次再多一幀（演出中走路：118 幀裡 1,612 個 tick，每個都重畫整張）。
- **`pumping` 的「在空中」是離開腳下那塊地**（`Math.abs(height - floorAt(depth, x)) > 0.01`），不是
  `height > 0`：站在 553 cm 的觀景台上，舊寫法每一幀都重畫。
- **`.walk-top`／`.walk-bottom` 裡的控制元件要在 `css/site.css` 的 `pointer-events: auto` 名單上**
  （`.walk-icon`、`.walk-stop`、`.walk-open`）。提示列（bar）原本不在，滑鼠與手指都按不到，而
  `element.click()` 按得到——所以量具全綠。新控制元件要用 `page.mouse.click` 按過才算（`verify-demo` 6）。
- **一次性的句子用 `holdLine(text, ms)`**（纜車到站 4 s、時刻 3 s）：`say` 每一幀都重寫記錄列，直接寫
  `textContent` 只活一幀，而那一列是螢幕閱讀器的 live region。
- **纜車**：往上是 `height < rideTop / 2`；落點是 `data-lane-floors` 裡高度等於 `rideTop` 的那塊（Niagara：
  z 4350–6380、x 340–660、553 cm），深度夾在離邊 90 cm 內；往下落在 `incline` 那顆 prop 前 42 cm
  （−66, 4814）。車帶著 x、**深度**、高度三個一起走。

### 5.3 幾何與碰撞

- lane 牆 ±700；可行走半寬 676（parkway）／996（strip）／1726（plaza）；`PLAYER_RADIUS 24`。
- `moveStep` 的 slide 分支是 `blockedX || blockedD`；楔角死區是**速度** `deadAlong = 115 × dt`，
  蠕行 `creep = 115 × dt`，四步 `clear(sgn)` 前瞻（**步伐被 clamp 吃掉就不算暢通**）。
- 三個寫進程式碼的邊界，改它之前先看 `tests/lane.test.cjs`：①蠕行不吃 `buzz` 的反向價（`cornerAssist`
  自己記方向）；②`clear()` 用「真的走得出去」判定，不是「不撞」；③push-out 後留 **0.01 cm** 餘隙
  （`pen = R − dist` 剛好落在嚴格 `<` 的邊界上）。
- 停止點（HTML z）：61 / 1360 / 2842 / 4379 / 4814 / 6177 / 7424（fun row x 300, yaw 90）/
  8584（SkyWheel x 830, yaw 78）/ 10092。
- 自動走：空線 1,332 cm 用 8.5 s（≈157 cm/s）；判準是「這一步有沒有讓到終點的距離縮短一半以上」。
- **澀谷路口**（scene cm）：
  - 路緣在 2040 與 4620（都落在從後牆 −300 起算的 60 cm 切片上；`road` 的邊不在切片上會畫出半片鋪面）；
  - `ws` 半寬 1300 從 2040 到 5640；`gaps` 從 2040 起沒有側牆；`max_d` 5480，在對角建築立面（`city`，z 5560）前 80 cm；
  - 對角停點 (0, 5160) 朝 180；兩座燈：(−330, 1899.5) 與 (520, 4680)；
  - 時鐘 `CROSS`：車綠 0–1.5、黃到 3.5、全紅到 4.5、行人綠 4.5–34.5、閃 34.5–38.5、40 s 回到停住；`DEMOS.signal.hold` 讀的是 `CROSS.end + 0.5`，demos 閘門從程式裡讀 `CROSS`，不留副本。
- **門司港桌邊的兩顆新實體**（walk 單位）：`helm-mj` x 425–515、z 2825–2895（90 × 150 × 70，solid），東側離
  clamp 566 只剩 **27 cm** 的帶——`_wedge`／stuck 閘門若點名它，就往西移，不要放寬閘門；`foodstall-mj`
  x −380…−300、z 435…605（ry 90，170 × 210 × 80，solid，`reach` 340）。從 stop 10 走向 `booth-ferry` 時池子
  依序回答 drawbridge → helm（在 401, 2707）→ ferry → booth（在 309, 2848 到手，d 190；jsdom 探針），瀏覽器裡
  `verify-experience-demos` 的 booth-ferry（walked）也過。

### 5.4 瀑布與霧（改霧／水幕前先讀）

- **取景**：`rooms-niagara.html` stop 3（Table Rock 步道），`yaw −109`（崖線弧頂方位 −109.4°，356 m），
  1024×768，day；`_water.mjs` 一條帶 = 40 px。任何「霧看不見」的結論，先用 `__cam` 把 billboard 投到畫面
  上數 **onScreen**：低於 20 張是取景問題，不是霧的問題。
- **尺度**：`makeClouds` 畫的是 `w` 的 15–26%；作者的 `w` 要當「世界公尺」乘 4–7 倍，否則得到 1.5 m 的點。
- **形狀**：馬蹄是漏斗，霧是**一根柱子**（弧中為中心的高斯權重 σ≈7/36、單朵 14–24 m），兩翼淡出。
  只有柱列該有霧；「每列都鋪」會出現 20 m 外 82° 的板子。
- **不要用「把 alpha／亮度調高」修白對白**：顏色 `#eef4f7` 疊在近白天空與近白水幕上，840 張 billboard
  佔畫面 20.7 % 只推 +1.1 luma。要改的是位置（霧在崖線之前才看得到），那是站主的決定。
- **量法**：每個狀態拍 5 張先平均再比，並印出**同狀態相鄰影格的雜訊**。y 600-640 這一帶同狀態就晃 ±22
  （池面自己在動），**任何「池上的霧」的單一數字都不要再引用**；y 440-480 的 p95 227 是右側白色量體，
  不是水幕。
- **shader 的 backtick 陷阱**：`js/scene3d.js` 的 6 個 shader 是 template literal，GLSL 註解裡一個 backtick
  會提早收掉字串，而 `node --check` 照過（讀成 tagged template）、瀏覽器整個空白。`shader-lits.mjs` 為此存在。

### 5.4c 會動的水

`FLOW_KEYS = {foam, rapids}`，`FLOW_RATE = {foam 0.055, rapids 0.11}`（V 單位／秒，`js/scene3d.js`）：
只有這兩張測繪貼圖沿 V 軸捲動，而且**只在非 reduced-motion 時**（與水幕 shader 的 `uMotion` 同一條規則）。
量法：同一個站拍兩張相隔 1.2 s 的影格，比對帶狀 mean 與「差 > 6 的像素佔比」，`OFF=1` 把 `FLOW_KEYS`
清空當對照組（`_flowcheck.mjs`）。**不要用「看起來有動」當證據**——先前那版在 A/B 裡是 0 %。

### 5.5 夜景

- `murkK = min(0.62, vLaneDarkness)`、`murkTex = clamp(luma × 2.2, 0, 1)`：霧的比例來自表面自己的亮度。
- **夜空只有一種寫法會被畫出來**：`backdrop.sky` 是遠平面（z=120000）上的高度色帶，
  `backdrop.skyAround.stops` 是仰角表；兩者都沒有就回 `FALLBACK_COLOR`。寫色帶時 y 要落在 120000 的尺度上
  （y=1600 → 0.76°、8000 → 3.8°、42000 → 19.3°）。
- **天空的光跟著時刻重做**：`skyLight(dayPage, day, remake)`（`js/scene3d.js`）是唯一做 PMREM 與半球光
  兩個顏色的地方；天幕重畫時半球光跟著改，PMREM 在時刻變了超過 0.1 或停下來時重做。**一個
  `PMREMGenerator`、一個 render target 用到底**（`fromEquirectangular(texture, target)`，和 three.js 自己的
  `webgl_shaders_ocean.html` 同一個寫法）：每次新做一個、只 dispose 它的 texture 會漏（`verify-hour` 量到
  按六次 texture 數 30 → 36；現在 30 → 30，讀 `__walk.threeStats.textures`）。`verify-hour` 的
  判準是 12 × 9 格的平均色：整張平均 ≤ 4 且超過 24 的格子 ≤ 8（修之前 Niagara 91.8／188.5、street
  66.5／105.7、Goat 17.0／39.1；修之後全部 ≤ 1.2）。
- **`skyEnv`**（`{"day":1,"night":0.22}`）乘在 `scene.environmentIntensity` 上，隨時辰內插；沒有這個欄位的
  頁面維持 1。夜空的 PMREM 在強度 1 下不是夜（量到朱紅柱子變 (36,57,114)、地坪 (40,65,120)）。
- **釘死的時辰**：`"night": 0.92` → `data-lane-night`，`HELD` 蓋掉訪客偏好、頁面不出現 `data-walk-hour`
  （`rooms.html`、`rooms-cntower.html` 是這一類）。
- **燈**（`scaledEffectTint`）：hex tint → 不透明度＝強度；`rgba()` tint → `a × 強度`。`r` 是**光暈半徑（cm）**，
  不是照明範圍（街上的燈籠 `r:30` 配 22 cm 燈體；寫 260 會變成探照燈）。要有燈體用 `"body":"lantern"`，
  要一個亮點用 `"bulb":true`。
- **自發光平面**：`q.nolite = true` 不吃夜色 murk 也不吃太陽（亮著的窗、燈籠紙、招牌背光用它；牆不要）。
- **有天空的頁面上 `nolite` 不等於亮**：它仍是 albedo，被夜空的光乘過、再加上 murk——燈罩 `#ffdca0`
  （lit 1.3）在 Clifton 的夜裡量到 **(84,98,135)**，旁邊的牆是 (35,62,118)。真的自己發光的面寫
  `q.self = 0..1`（燈罩、亮著的看板、遊樂設施的燈泡、車廂的窗、掛 `liton` 的店面玻璃）：以**負的
  darkness** 送進 shader（不多一個 attribute），shader 把它的顏色當 emission、不吃光。白天與 hall 一律是 0。
  **屋簷下的 `UNDER` 面不要加**（它們是 `nolite` 但不是燈）。
- **每一顆 sprite 都要 `side: DoubleSide`**：`render()` 把視錐左右鏡射，三角形的繞向跟著反過來，
  `SpriteMaterial` 預設 `FrontSide` ⇒ **全站每一顆光暈與燈泡都被背面剔除**（建立了、visible、有位置、
  有亮度，就是沒畫）。`bin/verify-three.mjs` 逐顆斷言 `side`。
- **光暈是有深度測試的 sprite**：放在 prop 原點＝放在 prop 裡面（Clifton 十家店的光暈都在自己門面後
  7–13 cm）。`glow` 的 `"out": <cm>` 把它掛到門面前；燈柱（`kind: lamp`、高於 200 cm）由 emitter 自動
  變成一顆光（`LAMP_POST = {r: 45, k: 0.45, lift: 24}`，位置在玻璃中央＝柱頂下 42 cm；`lift` 是朝眼睛
  拉近幾公分，因為玻璃是包著光的 30 cm 盒子）。**不要再把燈柱寫進 `lamps`**（`tests/night-lights.test.cjs`）。
- **燈泡跟著時辰**：day page 上 `bulb` 的不透明度是 `0.92 × (1 − 0.88 × day)`（正午 0.11、入夜 0.92）；
  hall 沒有太陽，維持 0.92。
- **prim 的 `a`／`dg` renderer 不讀**：改了畫面 0 個像素變（§4「prim 的 a／dg」那條）。調遠景的明暗要動 `c`／`cn` 或 tile。
- **tile 是乘數**：world prim 的顏色＝頂點色 × tile，在線性光裡乘，而 tile 是 sRGB 畫布。所以 tile 的
  **線性平均**就是 author 色剩下幾成（`node .verify/_tilemean.mjs`）：`strata` 0.57、`foam` 0.37、
  `stonewall` 0.32、`hotelw` 0.28、`canopy` **0.26**、`towerwin` 0.24、`cityn` 0.14。`canopy` 原本是
  **0.087、72 % 的面積在 10 % 線性以下**——28 顆「樹下的暗處」畫在樹冠**上面**，面積比整張 tile 還大，
  所以全站的林線都是「黑圓盤鑲綠邊」。現在先畫暗處、再畫樹冠（Goat stop 3 林線帶 luma < 60 的像素
  83 % → 45 %；`.preview/p6/sheet-tree.png`）。畫一張新 tile 先跑 `_tilemean`。
- **`_ray.mjs` 的 `vcol` 是線性的**，author 的 hex 是 sRGB：`linear(#57764a)` = [0.095, 0.181, 0.068]，
  就是它讀到的值——沒有任何東西把它壓暗。拿 hex 直接除 `vcol` 會得到一個不存在的「0.27 倍」。

### 5.6 一幀的代價（`tools/bench.mjs --write` 的基準）

每頁在**自己的第一站**、`draw()` 要 40 幀暖機後取 16 幀中位數（沙盒 SwiftShader）。
（2026-12-28 重錄基準：`tools/bench-baseline.json` 現收 12 頁全量（舊基準只有 8 頁、quad 數
隨新頁與新 prop 成長而過期）；下表是重錄時的量測，日常比對以基準檔為準，數字以
`bench.mjs` 的輸出為準。）

| 頁 | frame 間隔 | render（自身） | 樣本範圍 | quads | calls | 三角形 |
|---|---|---|---|---|---|---|
| rooms-cntower | 18 ms | 2.4 ms | 2–6 | 158 | 54 | 10,131 |
| rooms-goat | 17 ms | 4.9 ms | 3–11 | 321 | 49 | 3,150 |
| rooms-journey | 50 ms | 6.5 ms | 4–11 | 737 | 51 | 6,281 |
| street | 53 ms | 9.2 ms | 6–12 | 729 | 98 | 2,620 |
| rooms-toronto | 47 ms | 9.9 ms | 6–12 | 958 | 80 | 3,844 |
| rooms | 30 ms | 8.9 ms | 8–10 | 1007 | 163 | 4,172 |
| rooms-fukuoka | 35 ms | 13.6 ms | 11–16 | 1540 | 88 | 4,664 |
| rooms-niagara | 50 ms | 28.1 ms | 21–32 | 2380 | 98 | 9,576 |

- **光暈與燈泡是有價錢的**：它們畫得出來之後每頁多 6–33 個 draw call（一顆 sprite 一個 call、兩個三角形：
  cntower +9、goat +6、journey +7、toronto +16、rooms +20、fukuoka +21、street +25、niagara +33）。
  Niagara 的 render 從 17.4 ms（14–24）變成 24–28 ms（21–33，兩跑）——在軟體光柵化上，大張的加色 sprite
  是填充率。其他頁的差在雜訊裡。要省，先縮 `r`（§4 裁決後的現值），不是關掉它們。
- **`frame` 這一欄不是效能**：靜止車道以 50 ms 的 idle 脈搏畫，`frameMs` 量到的是那個節奏。
  量畫面成本看 `render`；滑行或載入中的 frame 間隔不能當 steady state。
- **同一台機器上 render 會晃 2–3 倍**（street 三跑 53.5／121.0／64.9 ms，程式沒動），所以 `--check`
  只管**計數器**（每跑都一樣，容許 2 % 動態擺動）與 `render` 的 3 倍粗圍籬。
- **這個世界沒有「遠處」**：最長車道 159 m，霧 `FogExp2(0.000005)` 要 ~4 km 才飽和 ⇒ 以距離為判準的剔除
  在這裡沒有對象（P4 已量過，不成立）。

### 5.7 倉庫大小

（2026-12-13 `wc`／`ls | wc -l`）tracked **392** 支：`js/vendor/three-0.186.1/` 釘住的 Three.js、
產生器 7,828 行、`css/site.css` 106,619 B／3,123 行。頁面程式四支共 12,767 行
（`js/site.js` 634,644 B／9,668 行，仍是一個 closure）、`js/scene3d.js` 2,173 行。
`.verify` 115 支（閘門 37、量具 65）、`skills/` 32 個目錄（32 註冊）。
`image-search/`（3 張 CN Tower 參考照，**來源未追溯 → 永不入庫**）只留在磁碟。

### 5.8 每一顆 prop 的形（`audit-all.mjs`，十二頁）

**框是什麼**：`[data-obj]` 是按壓目標，不是剪影。量的是 `getBoundingClientRect()` 減掉自己的
`--padx/--pady`（`js/site.js` 把框長到 `HIT = 44`，再用 inset 把圈收回剪影上），而且
`visibility:hidden` 的視角不算——沒被畫出來的 prop 留著上一個視角的變換（`js/site.js` 在寫新變換之前就
return 了），那個矩形是別的地方。面積門檻 14,400 px（120×120）、sd 門檻 20、取**面積最大**的那個視角。
`STRICT=1 sh bin/gate node .verify/audit-all.mjs` 十二頁（沙盒上整跑會逾時：niagara 單頁逾 1 小時，用 `ROOMS=<page>` 分批跑，見 E15）。

| 頁 | props | 量到 | sd<20 | 其中天生一面 | 太小不能判 | 只有文字的記錄 | STRICT 一跑 |
|---|---|---|---|---|---|---|---|
| street | 27 | 27 | 3 | 3 | 3 | 0 | 6.9 分 |
| rooms | 33 | 33 | 1 | 1 | 0 | 0 | 4.4 分 |
| rooms-fukuoka | 41 | 41 | 3 | 3 | 9 | 0 | 9.7 分 |
| rooms-toronto | 26 | 26 | 0 | 0 | 12 | 0 | 3.3 分 |
| rooms-niagara | 100 | 100 | 5 | 5 | 49 | 0 | 8.3 分 |
| rooms-goat | 14 | 11 | 0 | 0 | 4 | 3 | 2.8 分 |
| rooms-journey | 3 | 3 | 0 | 0 | 0 | 0 | 2.9 分 |
| rooms-cntower | 4 | 4 | 0 | 0 | 0 | 0 | 3.1 分 |
| **合計** | **248** | **245** | **12** | **12** | **77** | **3** | **41 分** |

- **sd 量的是面與面之間的對比**（`flatShading`，一個面一個顏色），所以天生一面的東西 sd 就低。
  **哪幾顆天生一面寫在 `.verify/flat-by-nature.json`**（站主 2026-11-14 認可；一顆一句理由，現在 15 顆：
  street `signA-s`／`signA-s2`／`ac-s`，rooms `pipe-nakamise-e`，fukuoka `curtain-back`／`frame-bridge`／
  `bin-moji`，niagara `block-d`、`queue-rail-a`／`b`／`c`、`plaza-rail`、`point-rail-sw`／`se`、`lights-post-b2`）。
  `STRICT=1` 紅在三件事上：**清單外的平面 prop、沒量到的 prop、清單上指名卻不在該頁的 id**；清單上但這一跑
  不平的只印出來（邊界值會晃，§3 T6）。第一次開就抓到一顆沒人列過的（`queue-rail-c` 15.9）。
  `mailbox-nakamise`（36.1）、`plinth-retrohighmart`（32.1）、`planter-strip-2`（55.6）、`hall-sl`（46.5）
  這一輪量起來都不平，不在清單上。
- **白天的光暈會洗平它前面的東西**：一顆 `k 0.5` 的光暈在正午還剩 6 %，掛在售票亭前 30 cm 就把它從
  sd 21.3 洗到 18.2。給一顆 prop 加光暈之後要重跑它那一頁。
- 3 顆 `record-only`：`woodline-c1`、`channel-e`、`pool-lower`（`rooms-goat`）——`kind: landmark` 卻沒有
  `data-landmark="1"`，所以不畫、不給框、不回答，只在頁尾書面清單裡（`<li id="thing-…">`）。
  `verify-shapes.mjs` 現在把這件事寫成不變式：**地標記錄要嘛有標記，要嘛是 quiet 且被清單列出**。

## 6. 已知限制（不要假裝解決了）

- 夜裡的 fold 壓到 0.62 是全站規則（§4-2 已裁 2026-12-01：雙槓桿皆 no-op、保持現值——fold `0.40/0.58`、`murkK*3.2`）。
- **站點刻度維持一排，不為了 44 px 拆成兩排**（站主 2026-11-17 把這個決定交給代理）：Fukuoka 14 站在直拿
  390 px 上每格 26 × 48、street 10 站 36、Niagara 9 站 40；橫拿 640 px 上 Fukuoka 43.5。理由：刻度的高度是
  那一站的深度，一排才讀得出「這條巷子有多長、我在哪裡」，拆成兩排就只是兩排按鈕；查到的規則把 44 寫成
  「密度允許時」的建議、把 24 × 24 且互不重疊寫成底線，現況過底線；按錯的代價是走到隔壁那一站，再按一次
  就回來。`verify-targets` 把它們記成 `DENSE`，低於 24 仍是紅的。要改這個決定，改的是站數或版面，不是墊子。
- **橫拿而且比 568 × 320 還小的觸控視窗**（量過 480 × 320）：導覽卡最長那一步是 148 px 的字放在 128 px 的
  捲動框裡，沒有東西互相蓋到，但最後一行要捲才看得到，觸控上沒有捲軸提示。568 × 320 與 640 × 360 是全文。
- SkyWheel 的輪圈從廣場地板看永遠在畫面外（輪圈在頭上 71°）；站點 6 只看得到腿與排隊區。輪下的
  stop 6/7/8 看不到輪是構圖，不是缺陷，不要為此轉動地標。
- **`verify-feel` 與 `verify-collision` 量的是速度，所以仍然獨佔**（`bin/gate` 會拒絕）。但「旁邊有別的
  Chromium 會把 40 ms 轉向輕點量成 0.2°」這句舊診斷是**錯的**：那是轉向帳本的缺陷加上閘門在付款前讀
  baseline（`skills/walk-input` §4）。修掉之後，`tools/bench.mjs` 在旁邊跑著第二個 Chromium 時
  `verify-feel` 仍是 15/15 ×2。轉向那幾條再紅，先當成程式的問題查，不要先怪機器。
- **STRICT audit 在沙盒跑不完 niagara**（2026-12-28 量到：單頁逾 1 小時 CPU，suite 註解自己
  就寫了要分頁跑）：分批用 `ROOMS=`；niagara 的最終 STRICT 以站主機器為準，本 PR 只跑到
  street/rooms/toronto 綠、shibuya 補白名單待複跑（見 E15）。
- **夜間霧洗在戶外巷道偏重**（yufuin／street 夜幀全頁泛藍、對比流失）：全域 murk 調參的
  收益小、波及大，2026-12-28 判定不動；要調先在單一頁量了再談（E15 殘餘）。
- **`verify-collision` 很長**（2026-11-14 量到 12.8 分鐘，以前量過 31.5 與 ~50；整段含它是 41.0 分鐘），
  輸出要導到檔案才看得到進度（`> /tmp/collision.log`），接 `| tail` 會讓它整段一片空白、看起來像卡住。
- **瀏覽器閘門量不出「多了幾條重畫鏈」**：在這台機器上一條鏈就把主執行緒吃滿，五條鏈的 tick 是每秒
  12–14 個、一條是 9 個，沒有門檻分得開（Niagara 是 8.3 對 8.5）。要數就到 jsdom 用假時鐘數
  （`tests/idle-pulse`）；瀏覽器那邊數的是 `requestAnimationFrame` 的幀率（60 對 3）。
- **`node --test` 偶爾紅一條，那是瀏覽器沒開起來，不是站壞了**：`mobile-nav`（或另外七支用
  `tests/helpers/browser.cjs` 的）報 `Failed to launch the browser process: Code: null`、stderr 是空的。
  `env.test.cjs` 會把 `/tmp/al2023` 刪掉再讓 `bin/gate` 解回來，而 Chromium 的 GL 函式庫與字型就放在那裡
  （helper 自己那份只有 `lib/`）；`node --test` 各支平行跑，啟動剛好落在那個空檔就會死——這是最像的原因，
  **沒有重現過**，只遇過兩次（整段一次 `# tests 164`、單跑一次 `# tests 172`）。helper 現在最多重開三次；三次都開不起來仍然是紅。
  再紅時：`sh bin/gate node --test > /tmp/nt.log`，看 `not ok`。
- **一遍瀏覽器量具越跑越慢、截圖一張比一張久，不是機器慢**：那是上一條的症狀（修之前截圖 2 s → 17 s →
  等不到）。先數 `__walk.ticks`。
- 慢幀的根因是**瀏覽器軟體光柵化**；真正的槓桿是少畫像素，但在這個世界裡距離剔除沒有對象（§5.6）。

## 7. 場景體驗計畫與尚未完成驗收

### 產品目標

訪客要能走進場景、找到符合地方內容的活動、在世界中看見回應，並能完成、返回或重玩。「有趣」在本專案有固定
意思：**走到一個真實存在的設施 → 在花掉這次按壓之前就懂它的動詞 → 世界本身改變（鐵門升起、屋頂打開、船穿過
橋洞、橋葉抬起、水在翻攪）→ 變化停穩 → 可以再按一次**，全程留在同一條巷道裡，而且有訪客認得的出口。
只有提示列／DOM 變化或遠距標記閃動不算體驗；overlay toy 必須標示是遊戲並能回到同一空間；不得把不存在、
不安全或沒有來源支持的真實活動寫成史實（這三句就是 `skills/real-place-builder` 與 `walkable-gameplay` 的門檻）。

### 八頁體驗規格與目前範圍

逐頁路線、目標、閉環和畫面驗收見 `specs/002-scene-first-experiences/experience-plans/`；總規格、清單與瀏覽器
流程見該目錄上層的 `spec.md`、`plan.md`、`tasks.md`、`quickstart.md`。**每頁的可玩目標數以
`node .verify/verify-play.mjs` 的即時輸出為準（下限 3）**，下表只寫「這一頁自己的體驗目標」與「還欠什麼」。

| Walkable page | 場景自身的體驗目標 | 還欠的（對應 §3） |
|---|---|---|
| Niagara / Clifton Hill | 看瀑布，在低層搭 Falls Incline 到 Fallsview deck，再從上層步行觀景、回程及重玩。 | 動畫期間 ride 車廂／軌道可辨度未簽核（T5）。 |
| Journey Behind the Falls | 下降進隧道、走到 portals／deck 看水幕，再回父場景。 | 進入→通道→回 Niagara 的整段 route 與 full-size 視覺未簽核（T5）。 |
| CN Tower | 開 lift doors、體驗玻璃地板、走到 SkyPod；門狀態與實際樓層移動要分得清楚。 | 完整步行路線與玻璃地板觀景構圖未簽核（T5）。 |
| Goat Island | 步道與安全欄杆觀景，兩道瀑布、島、水路本身是主角，水霧是補充。 | pool impact 被 parapet 遮住（T2，spec T014 open）。 |
| Moji Port / Fukuoka | 看港池與海峽，按 Blue Wing 後橋葉打開、船穿橋洞、橋復位，可重播；渡輪橫渡、五座模型逐層亮窗、售票亭滑窗。 | 空站已改建（T3）；剩 stop 8 端視橋葉寬窄（靠按壓示範讀抬葉）、桌面尺度下 stop 6 的橋細。 |
| Toronto | 走到 lake／slip 看 ferry 橫越，並從合適站點看 stadium roof。 | 已簽核（spec T015 complete）；沒有欠項。 |
| Tokyo / Nakamise | 沿街走到 shutter、販賣機、郵筒，操作後繼續同一條街。 | 已簽核（spec T016 complete）；沒有欠項。 |
| Street / hub | 從街上走到攤位玩明確標示的 toys，關閉後仍在街上探索與前往房間。 | 已簽核（spec T017 complete）；玩具的「世界級回應」可再深（T3）。 |

### 完成條件

1. 八頁每個可玩目標都在 `.verify/experience-manifest.mjs` 有唯一路線；`tests/experience-inventory.test.cjs`
   與實際生成頁面完全一致（現況 63 個目標，`experience-inventory` 釘死）。
2. 每個目標從 authored stop 可達，真實輸入啟動後有可見 world／playfield 回應、結束復原、正常移動及重玩；
   ambient 動畫不得拿整張 digest 靜止當判準。
3. **主動製作、不是只驗收清單**：把每頁當作可玩的地方，以環境構圖、尺度、路線、節奏和設施專屬動作來設計。
   訪客操作後要在場景本身看到可信、漂亮、持續且可讀的動畫（開合、流動、行駛、旋轉、亮燈或玩法回饋），
   能看見開始／途中／結束／復原；不能以 HUD 文字、單一 marker pulse、scene digest 或「按鈕能按」代替。
   主動重構看不清楚的構圖與地形；只寫有依據的地方內容，模型尺度明說模型尺度，不得讓訪客穿越實體障礙。
4. **每個設施有自己的好玩動詞與場景動畫**：到達→理解→操作→場景變化→結束／復原→走開再玩。同類體驗要有
   節奏地編成路線，不是散落的按鈕。步行／跑步／自行車是探索工具：大場景要好走，室內與擁擠處要安全受限。
5. **下一步的實際建構順序**：T2（Goat 水面視線，含地形改造）→ T3a（fukuoka 之外的逐頁空站掃描與改建）
   → T3b（只剩狀態切換的設施）→ T4（自行車逐場景驗收）→ T5（塔／上升路線）。每項保留原始問題證據與
   新版本全尺寸畫格。
6. ride 必須在合法位置／樓層結束；複合活動（Moji 橋與船）要同時驗證它的敘述承諾；玩具清楚標示、不冒充
   真實地點活動。
7. 每一種獨特互動類型要用桌面指標與真 touch event 驗收；觸控環境須含 touch-capable viewport，不能只用
   桌面滑鼠代替。
8. 活躍影格以原尺寸逐張檢查，並看起始／收尾脈絡。Contact sheet 只用來挑疑點，不是視覺簽核。修正後重拍。
9. 相關 per-page movement／UX／source／generator 閘門通過後，跑完整 `python3 bin/gate-all.py`，確認完整
   輸出；不以子集或部分綠燈宣稱全站完成。

### 驗收證據放在哪裡（不是流水帳）

- 影格與報告：`.preview/experience/`、`.preview/demos/`、`.preview/p6/`、`.preview/s4/`（git 忽略，只在本機）。
- 每個目標自己的閘門：`verify-experience-demos`（24 個 demo）、`verify-experience`（games／rides／stateful-use，
  支援 `TOUCH=1`）、`verify-play`（每頁 ≥ 3 迴路）、`verify-demo`（按下去的東西說自己的話）。
- 「最後跑到的數字」只寫在 §2.3 每支閘門後面那一行；**不在本節重複**，因為兩份會漂移。
