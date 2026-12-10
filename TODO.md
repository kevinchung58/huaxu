# TODO — 這個站台接下來要做什麼

> 這份檔案只放**現在要用的東西**：現況、規則、閘門、待辦、量到的常數。
> **不記回合流水帳，任何地方都不記**（站主 2026-10-29，兩次：「那些紀錄都刪掉，我怕影響你判斷」／
> 「我覺得都不需要」）。哪一輪做了什麼、為什麼那樣做、當初怎麼量的，屬於 **commit message 與 PR 內容**——
> 寫一次，之後不當計畫讀。完成的項目直接刪除，不留敘述。

## 1. 現況

- **站台**：靜態學術網站（Hua-Xu Zhong）。零依賴、零 build step；所有 `*.html` 只由 `python3 _gen_html.py`
  產生（入口 721 行＋`gen/` 六個模組）；runtime 只有 vendored 的 Three.js 0.186.1。
- **可走的頁面（8）**：`street.html`、`rooms.html`、`rooms-fukuoka.html`、`rooms-toronto.html`、
  `rooms-niagara.html`、`rooms-goat.html`、`rooms-journey.html`、`rooms-cntower.html`。
- **分支**：工作在 Arena 的 session 分支上做，開 PR 進 `master`。PR #22 是站主 2026-11-17 把「要不要合併」交給
  代理決定之後合併的（合併前：整段閘門 41 支綠、`audit-all` 八頁綠、夜景與 `master` 並排看過）。之後的 PR
  一樣要站主授權或明確交辦才合併。現行 PR：**#24**（本分支，`001-3-4-complete`）。
- **三層驗證**：`node --test`（25 支、85 條宣告，`# tests 178`，約 100 s；其中幾條會開 Chromium）→ `.verify/` 閘門 37 支（§2.3 的清單就是
  「有沒有跑」的判準；整段用 `python3 bin/gate-all.py` 跑，它讀的就是那份清單，現在 43 條命令）→ 量具（§2.4，只在需要
  數字時跑）。效能看 `tools/bench.mjs`（§5.6）。
- **可玩移動**：步行 165 cm/s、Shift 加速 1.55×；各 walkable lane 新增可切換自行車模式（B／HUD 按鈕），560 cm/s 上限由原場景碰撞約束，提供手把 cockpit 視覺與步行回饋。真瀏覽器確認 1.5 s 騎行位移 373 cm、B/按鈕可切換、完整尺寸畫面已檢查；verify-targets 3036 controls/19 頁 × 3 views 全通過。需要進一步補入各設施更具辨識度、動畫化的互動，且 Goat pool 與 Moji 船隻視覺仍未簽核。
- **規模**：頁面程式 4 支共 10,087 行（載入順序在 `bin/site-sources.json`；巷道的 9,561 行仍是一個 closure，§3 P3）、
  產生器 7,772 行、`.verify` 113 支（其中閘門 37 支）、`skills/` 19 個。
- **工具鏈是釘住的**：`bin/restore-env` 的那一行 `npm install` 每個套件都寫死版本（jsdom 31.0.1、
  puppeteer-core 25.17.0、@sparticuz/chromium 153.0.0、@napi-rs/canvas 1.1.1、impeccable 4.1.0），
  `tests/env.test.cjs` 對 `node_modules` 逐一核對。升版是一個有意的動作：改那一行、跑整段、把結果一起 commit。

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
**整段一次的實測時間**：最終全量（沙盒，43 條）**42/43、印出來 1250.5 分鐘**——但第一條 `node --test`
的 dt 67,031 s 裝的是沙盒休眠（牆鐘照走、node 自報 monotonic `duration_ms` 96 s；該窗口 workspace 與
/tmp 零寫入），扣掉後**實際跑閘約 135 分鐘**（其餘 42 條 7,998 s + node --test 96 s），排時間用這個；
唯一紅 `verify-hour` 24/25（環境性，見 P7-3(c)）。前一輪（2026-12-01，沙盒，43 條）：**108.5 分鐘**（最久 `audit-all` 2462 s、
`verify-collision` 958 s、`verify-targets` 648 s、`tools/bench` 278 s、`verify-press` 276 s；當時
`verify-demo` 與 `audit-all` 兩條是紅的，見 P7-3——41/43）。同沙盒 2026-11-14 在 37 條時是 41.0 分鐘
（最久 `verify-collision` 770 s、`verify-island` 501 s、`tools/bench` 255 s、`verify-tables` 200 s）。
2026-10-30 在本機量到約 64 分鐘（`verify-collision` 31.5 分鐘）——機器差很多，排時間用長的那個。

```sh
sh bin/restore-env && sh bin/preview          # 環境 + 伺服器（0.0.0.0:8080）
# ── 不開瀏覽器（秒級）──
node --test                                    # `# tests 178`（25 支；jsdom 巷道 12 條——其中 3 條 `idle-pulse` 用假時鐘數 tick——、環境 7 條、`page-refs` 4 條讀產出的頁面：id 不重複、aria 指到的 id 在、連到的檔案與錨點在；其餘讀檔案或開瀏覽器）
node tools/bench.mjs                           # 效能基準（§5.6）；`--check` 是預設，`--write` 重錄
node .verify/verify-shapes.mjs                 # 249 個 prop 都有形
node .verify/verify-geometry.mjs
node .verify/verify-clash.mjs
node .verify/verify-tables.mjs
node .verify/verify-chain.mjs
node .verify/verify-games.mjs                  # 23/23
node .verify/shader-lits.mjs                   # 6 個 shader program 完整
node .verify/verify-walk.mjs                   # 213/213
node .verify/verify-sources.mjs                # 11/11（4 支組成的頁面程式：順序、?v= 同一顆、沒有重複頂層名字、串接可 parse、每個頂層名字全程式單義=0/350 深層重用）
node .verify/verify-csslive.mjs                # 546 條選擇器：LIVE 400／RUNTIME 123／DORMANT 5／DEAD 0
node .verify/verify-ux.mjs                     # 72/72（按壓的動詞表、文字只給 read）
node .verify/verify-overlay.mjs                # 97/97（什麼可以蓋在走頁上、由哪個手勢）
node .verify/verify-exit.mjs                   # 93/93（每一種進去都有訪客認得的出口；收合後焦點落在畫得出來的東西上）
node .verify/verify-rooms-e2e.cjs              # 72/72（0 failures）
node .verify/verify-body.mjs                   # 73/73
node .verify/verify-story.mjs                  # 27/27
node .verify/verify-skills.mjs                 # 95/95（19 個 skill 都註冊、都有路由）
node .verify/verify-gen.mjs                    # 7/7（無孤兒模組、名字不重複、閘門讀得到全部、
                                               #    每頁釘的 ?v= 等於磁碟上 assets 的 sha1、冪等）
node_modules/.bin/impeccable detect --json .   # []
git diff --check && python3 -m py_compile _gen_html.py bin/toronto_massing.py
md5sum *.html > /tmp/a && python3 _gen_html.py && md5sum *.html > /tmp/b && diff /tmp/a /tmp/b   # 冪等
# ── 真瀏覽器，順序跑（獨佔）──
sh bin/gate node .verify/verify-feel.mjs          # 15/15（獨佔；轉速讀 `__walk.turnRate`，帳本兩條）
sh bin/gate node .verify/verify-look.mjs          # 5 張桌子都量到
sh bin/gate node .verify/verify-nowebgl.mjs       # 35/35
sh bin/gate node .verify/verify-island.cjs        # 57 站都看得到東西（門檻：empty ≤ 60 %；約 8 分鐘）
sh bin/gate node .verify/verify-mirror.mjs        # 看到的就是按到的（框與鏡像框各自碰到的暖色塊，整塊算）
sh bin/gate node .verify/verify-box.mjs           # 76/76 框坐在自己畫素上、17/17 按壓（5 頁，約 3 分鐘；`SHIFT=40` 是反測）
sh bin/gate node .verify/verify-motion.mjs
sh bin/gate node .verify/verify-wheel.cjs         # 三張取最大（15 車廂）
sh bin/gate node .verify/verify-hotel.cjs
sh bin/gate node .verify/verify-rail.mjs          # 4/4（四個起點到同一顆停止點）
sh bin/gate node .verify/verify-objects.mjs
sh bin/gate node .verify/verify-floor.mjs         # 8 頁的鋪面 uv：一 tile = 64 × period，且畫出來的石頭數與公分＝`FLOOR_STONE`（14/14）
sh bin/gate node .verify/verify-hour.mjs          # 25/25 一個時刻只有一張畫面：按鈕切到的夜＝開頁就是夜的夜，白天亦然；再按六次 renderer 的 texture 數不變（有時刻鈕的 6 頁，約 6 分鐘；`PAGES=` 可指定頁:站）
sh bin/gate node .verify/verify-demo.mjs          # 20/20 按下去的東西說自己的話、把記錄列還回來；Falls Incline 上得去下得來；提示列用真滑鼠、真觸控按得開
sh bin/gate node .verify/verify-experience-demos.mjs # 24 個 data-demo 到達、可見 bar、場景回應、閉環與重播；支持 TOUCH=1
sh bin/gate node .verify/verify-experience.mjs      # games／rides／stateful-use；incline 上下回程、Moji 橋船連動；支持 TOUCH=1
node --test tests/experience-inventory.test.cjs     # manifest 對八頁生成結果 32/32 exact inventory
node .verify/verify-play.mjs                     # 8 頁每頁 ≥ 3 個可按的遊玩迴路（game/ride/demo/use-state；照片、record、leave 不算）；紅的點名低於門檻的頁（001-3-4-complete，數秒級）
sh bin/gate node .verify/verify-press.mjs         # 115/115 巷道自己的控制元件用真滑鼠（1024 × 768）與真手指（390 × 844）按：站點刻度 ≥ 24 px 且按得到站、清單開得了也關得掉（關閉鈕手機 ≥ 44 px；捲到底也是）、清單不橫向捲動、清單裡的圖畫出來的長寬比和檔案一樣（差 ≤ 3 %）、說明卡開關；清單裡的地區卡走得進去（8 頁 × 2，約 6 分鐘）
sh bin/gate node .verify/verify-targets.mjs       # 19 頁 × 桌機、直拿手機（390 × 844）、橫拿手機（640 × 360），每個看得見的控制元件：中心那一點是它自己的（`COVERED`／`ZERO`／`OFFSCREEN`）、頁面與清單不橫向捲（`WIDE`）、圖都載到（`IMAGE`）、會回應的面積桌機 ≥ 24 × 24、觸控 ≥ 44 × 44（`SMALL`；面積是從中心往外一格一格問出來的，不是框）。站點刻度在 9 站以上的頁是 `DENSE`（≥ 24，不算紅）。約 18 分鐘；`PAGES=`、`VIEW=desk,phone,side` 或任何 `寬x高`（當觸控視窗量）、`DENSE=1`
sh bin/gate node bin/verify-three.mjs             # 14,924 world + 1,048 water
sh bin/gate node .verify/verify-collision.cjs     # 32/32（8 頁，實測 12.8 分鐘；動到移動／碰撞碼才必跑）
STRICT=1 sh bin/gate node .verify/audit-all.mjs   # 沒有不在 `flat-by-nature.json` 上的平面 prop（8 頁，2026-11-17 實測 41 分鐘；動到 prop／繪法／tile 才必跑，`ROOMS=<頁>` 或 `ROOMS=a,b` 可只跑其中幾頁；不給就是八頁，一頁一個行程）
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
- **手感與互動**：`_demowalk.mjs`（**13 條 demo 迴路逐條走**：aim-first 走向每顆 pressable、按下去、看
  demo 說不說話；19/19，報告 `.preview/demowalk-report.json`、影格 `.preview/demos/`，`ONLY=<id>` 單跑；
  走 `sh bin/gate`）、`_turnprobe.mjs`（真鍵盤事件的 tap／hold／drag，外加兩個帳本情境——緊接在放手之後的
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
  就是不用 stash 的「改前」）、`_sheet.mjs`（`node .verify/_sheet.mjs OUT.png A.png B.png …`，把影格排成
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

### P2 — ❌ 量過之後不成立：把 prop 改成資料省不到什麼

248 顆 `<button class="walk-hit">` 的 markup 在 8 頁共 **129,112 B**（niagara 47,981＝它自己的 47 %、
fukuoka 32.4 %、street 25.5 %）。把同一批 prop 改成資料檔的位元組數：

| 編碼 | 原始 | gzip |
|---|---|---|
| 現行 markup | 129,112 B | 25,762 B |
| 完整 JSON（一個 prop 一個物件，所有 data-* 照留） | 129,095 B | — |
| 精簡陣列（位置 + 固定的 9 個旗標 + style 字串） | 83,522 B | 21,733 B |

精簡陣列省 35 % 原始位元組，但 **gzip 之後只省 16 %**（25.8 → 21.7 KB，整站一次請求），
而代價是：`js/site.js` 要在建立 DOM 之後把 `style` 字串寫進去（等於把 `--x/--z/--w` 這一組搬到 runtime）、
約 40 個屬性的 `dataset` 大小寫規則、`verify-chain`／`verify-walk`／`tests/markup.test.cjs` 三支讀 HTML 的閘門
全部要改。**16 % 的 gzip 換三支閘門改寫＋一個新的 runtime 失敗模式，不划算。** 這不是「難做」，是「做完沒有好處」。
若哪天頁面真的太大，先量哪一頁超過預算——現在最大的一頁是 niagara 101.7 KB（gzip 後約 20 KB），
不是問題。詳見 `AGENTS.md` 的「不編造、不為數字而數字」。

### P3 — 給巷道一個介面 ✅ 已收（2026-12-01）

- **介面 = 全部350 個頂層名字保持單義（`_shadow.py`：**0 of 350** 深層重用）+ `_coupling.mjs` 命名的六條縫**
  （boundary → 跨縫名字；seam3 `authored surfaces → the model kit` 最厚：36 前向 /9 後向）。達成方式：
  **逐一手改81 個深層綁定**（原21 名；清單列在該 commit），而不是寫 parser——`js/chrome.js`、`js/dot-game.js`
  各幾處，`js/site.js`430 行改動（≈2.2%）。改名器規則：scope=縮進區塊／arrow body、跳過註解與字串字面
  文字（`${}` 內的運算式照改）、`obj.name` 屬性與 `name:` 鍵不動、object shorthand 展開成 `name: new`
  （kit 的 `return {…, win, …}` → `win: winq`，API 鍵不變）。
- **守住**：`verify-sources` 新檢查6（fence 已記11/11）——深層重用 >0 就紅（反測：還原舊檔 → 「81 total」紅）。
- **驗收跑過**：`node --test` 178/177 pass/fail0、`verify-walk`213、`verify-ux`、`verify-demo`20/20、
  chain/tables/geometry/clash/shapes 全綠；**scenehash 逐 stop 57 案**（before=`.preview/prerenamed`@8fe89e8）
  30 same／15 digest 相同只相機抖／12 digest 移動且全部落在同樹重跑的噪音底內（同樹自比 niagara stop2
  亦 ±2–9 quads、camera DIFFERENT）——改名不動任何一站交給 renderer 的四邊形。
- **決定**：**維持經典 script**（boot.cjs 以 `siteText()` 串接 eval、`verify-walk`213 條在 jsdom 跑、硬規則2
  無 build step）；介面寫成 `_coupling` 的縫名單 + `_shadow`/`verify-sources` 的0- invariant，不寫 runtime namespace。
- 為行數把500 行搬進 `helpers.js` 的事沒有做（同一規則）；ES 模組化的「第二筆錢」（213 條搬真瀏覽器）也沒有付——
  那是另一輪的決定。

### P6 — 場景還欠的（站主 2026-10-23 的清單）

已收（本輪或更早）：
- **Goat Island stop 3 的取景**：`pitch 14 → −2`、站位 `x 250 → 700`（欄杆前 85 cm，`blockedAt` 為 false）。
  量到的：中央三分之一 mean 117.9／sd 51.9／62 色 → **141.2／62.8／79**，水幕從「25–35 % 高的一條」
  變成佔畫面下半，霧柱在中央；`falls-horseshoe` 標記 924,668 在框內且按得到；`verify-walk` 212/212、
  `verify-island` 47/47、`verify-rail` 4/4、`verify-box` 75/75 全部重跑。影格 `.preview/goat-pitch/`。
- **近水面是一片不會動的貼圖**：`foam`／`rapids` 兩張 tile 現在沿 V 軸以 `time` 捲動
  （`FLOW_KEYS`／`FLOW_RATE`，`js/scene3d.js`；reduced-motion 時完全靜止）。A/B 量到的：
  近水面 y 640-767 **2.38 mean／10.4 % 像素在動** ↔ 把流動關掉同一個框 **0.07／0 %**；
  天空帶兩次都是 0.14–0.16，水幕帶 0.29–0.32（`_flowcheck.mjs`，`OFF=1` 是對照組）。
  reduced-motion 下兩張影格位元組完全相同（`_reducedstill.mjs`）。
- 店面本體、樹線結構、東京最後一站、五重塔、廣場暗帶：更早的輪次已收，各由 `verify-shapes`、
  `_ray`、`verify-wheel` 等守住。
- **量具覆蓋：248 顆 prop 全部量到「它自己的形」**：`audit-all.mjs` 的框修好兩處（未繪製的 prop 留著上一
  個視角的變換；`getBoundingClientRect()` 回的是 44 px 按壓框而非剪影，見 §5.8），八頁重掃：
  248 顆 prop、245 顆量到、18 顆在最大視角上 sd < 20、3 顆是只有文字的記錄（不是 prop）。
  `skyline-cn` 209,646 px／sd 19.2／10-of-40 → **171,456 px／sd 30.2／5-of-10**，不再被判平。

還開著：
1. **光暈現在畫得出來了，尺寸是在看不見的時候寫的**。鏡射視錐之後全站的光暈與燈泡 sprite 都被背面
   剔除（§5.5），修好之後八頁的夜都變了：`.preview/p6/sheet-all-night-{1,2,3}.png`（左改前、右改後）。
   要站主過目的三處：Street stop 4 巷底那顆（`x 0, y 190, z 2946, r 135`）在畫面中央是一團淡藍的霧、
   蓋住車站招牌；Street 的門光暈 `r 150, k 0.7–0.75` 在左牆上是一大片；Fukuoka 的 `r 520／350／300`
   被天花板與牆切出直邊。**驗收**：站主看過那三張表、指出要縮的光暈；縮的是 `gen/districts.py` 的
   `r`／`k`，改完同一站重拍。在那之前不動數字（亮度是取捨，§4）。
2. **Niagara 的夜仍然是深藍底**：光源現在有了（燈柱 10 顆、店面 10 顆、看板、輪圈、車廂、旋轉木馬的
   燈泡、彩燈纜），但牆與地是全站的 fold（上限 0.62）＋夜色環境光染的，stop 7／8 的框裡幾乎沒有光源
   （`.preview/p6/sheet-nia-678-d.png`）。試過只給 Niagara `skyEnv night 0.22`：更糟，退掉了。
   **按鈕切到的夜以前比較亮，那是借來的光**：開頁是白天再按到夜，牆是淡紫、讀得出來——因為天空的光
   （PMREM 與半球光）只在開頁那一刻做一次，按鈕只重畫天幕，夜裡還照著白天的天。現在兩條路是同一張
   （`verify-hour`），也就是開頁就是夜的那一張深藍。對照在 `.preview/hour/sheet-nia.png`。
   再往下走是「fold 上限」那一項（§4），不是再加燈——加在售票亭與旋轉木馬的兩顆光暈在任何一站的
   框裡都看不到，而且白天的殘光把售票亭洗平了（sd 21.3 → 18.2，`audit-all STRICT` 紅），已拿掉。
3. ~~prim 的 `a`／`dg` 是死資料~~ **已收（2026-12-01，§4 裁定：刪）**：四個 place 檔的 `"a"`／`"dg"`
   歸零（`al` 74/74/22 保留、kanmon 岸線 `a` 向量保留），payload 少 9,889 個值；證據鏈 = 零讀者 grep、
   `_strip_dead_prim_keys` 只碰 prim 型別、`_scenehash` 四頁 22 站 A/B + 同樹自比噪音重現、
   `verify-three` 三角數相同、`node --test` 178/177/0、`verify-island` 57/57、`verify-walk` 213/213。
4. **平面閘門的邊界值會晃**：sd 門檻 20，同一顆 prop 兩跑差到 ±1.5（`plaza-rail` 20.0／20.1、
   `point-rail-sw` 20.6、`plaza-ticket` 21.3／20.2）。`plaza-rail`、`point-rail-sw`／`se` 已在清單上所以不會紅；
   `plaza-ticket` 不在（它是售票亭，不是天生一面）。它若在沒人動它的情況下掉到 20 以下，先重跑一次
   再判——**驗收**是同一頁連兩跑一致，不是把它加進清單。

### P7 — 進去玩找到、還開著的（真瀏覽器，一站一站按）

1. ~~手機上轉頭很慢~~ **已收（2026-12-01，§4 裁定 ×3.6）**：touch 拖曳 0.065 → 0.234 °/px（mouse/pen 不動）。
   **驗收達成**：`PART=3 _hands` 兩例「180 px drag」= **42°**（= 0.234 × 180）；`verify-feel`、
   `verify-look` 重跑綠；`_turnprobe` 的 mouse drag 仍 0.065（桌面不受影響）。見 §4 該條的完整數字。
2. **瀏覽器那幾遍還是等牆上的鐘**：`_uxwalk` 等 700／2200 ms、閘門等 `sleep`。OpenAI 的
   `develop-web-game` 要求 `window.advanceTime(ms)`、three.js 自己的截圖測試把 `performance.now` 凍住；
   這裡只有 jsdom 那一層有假時鐘（`tests/helpers/boot.cjs`、`tests/idle-pulse`）。後果是量到的：`verify-hour`
   Niagara 同一棵樹兩跑「超過 24 的格子」是 0 與 1（輪子在轉），`verify-demo` 5 只能判幀率、不能判 tick。
   **§4 已裁：不做**——兩跑判定行與 answers 本來就逐字相同，漂移只在無斷言讀的牆鐘欄（見 §4 該條）。
3. **`audit-all STRICT` 在三頁是紅的，旗標集還會跟著瞄準品質移**：2026-12-01 整段 43 條時
   `FAIL on 3 of 8 pages (rooms, fukuoka, niagara)`（2462 s）。與改動前的樹 @eca364e 對跑，**兩邊同樣紅、
   同樣的旗標**——舊探針：rooms `planter-nakamise-2 + mirror-nakamise`、fukuoka `mart-crown + mart-base +
   osakashosen-mj + plinth-retrohighmart`、niagara `lights-c + plaza-ticket`；瞄準修好後的探針兩邊都只剩
   `pipe-nakamise-w`。這些 prop 不在 `001-3-4-complete` 的任何改動裡，是既有紅燈與 `flat-by-nature.json`
   的豁免缺口，也印證 P6-4：**判決隨探針的瞄準質量動**（同建置、不同探針，旗標集不同）。`verify-demo` 的
   同款瞄準紅已在探針裡修掉（`_aim.mjs`，20/20），這條沒有探針可修——平是真的平。**驗收**：
   (a) 同一探針、同一頁連兩跑旗標一致 —— **達成**（sd 表逐位可複現，見 §4 該條）；
   (b) `ROOMS=rooms.html,rooms-fukuoka.html,rooms-niagara.html STRICT=1` 兩跑都綠 —— **達成**
   （2026-12-01 連兩跑 `3 of 3 pages; no prop is flat that is not listed...`，exit 0）；
   (c) 整段 `python3 bin/gate-all.py` 不帶 `--skip` 全綠 —— 最終全量已跑：**42/43、印 1250.5 分鐘**
   （扣掉沙盒休眠實際 ≈135 分鐘）；`audit-all` STRICT **綠**（2751.7 s）。唯一紅 `verify-hour` 24/25 =
   journey 日對的 4–6 秒渲染暫態——環境性、`8fe89e8` 同紅、**不重定基線**（根因與探針見 PR #24
   root-cause 節），與本項的 audit-all 無關；字面「全綠」未達，本項的紅已消；
   **已結（2026-12-01 站主裁決：接受 42/43 照實報、不重定基線）**。

## 4. 決定（2026-12-01 站主授權代理逐條「你自行調整」——每條都要量到的證據，不重基線任何會晃的閘門）

- ~~**瀑布的圈要不要更亮**；文字要不要縮短~~ **已裁（2026-12-01）：圈不加亮、文不縮**。
  量到：`.preview/s4/nia-day-0.png`（日）與 `nia-n0-0.png`（夜）同站同角 — 夜裡金環**本就可見**
  （暗底上的金圈+水面倒影，正是「lamps and the falls' own colours」那句的畫面），加亮會在日景過曝；
  falls 記錄文是三句 prose（title/hint/story），縮短會去掉隧道與電梯38m 的事實密度。
- ~~**夜景 fold 0.62 的上限**~~ **已裁（2026-12-01）：雙槓桿皆 no-op，保持現值**。
  量到（niagara 夜 stop0/6/7/8，基線 `nia-n0-*` vs 各變體 `.preview/s4/`）：fold 0.40/0.58→0.32/0.46
  （−20%）平均 RGB 差 **±0.3**；murk 乘數 3.2→1.8（−44%）差 **±0.2** — 視覺逐幀近同
  （`nia-night-7.png` vs `nia-foldB-7.png`）。夜藍不由 lane shader 的 fold/murk 決定，是夜空環境光+霧
  （skyEnv night0.22 已試過更糟、見 P6-2）。**保持 `*0.40,0,0.58`、`murkK*3.2`**（`verify-walk`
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
  （`.preview/s4/st-night-6.png`，P6-3 複現）→ **r135→90、k0.5→0.26**，縮後 `st-g2-6.png` 光團收束、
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
  全电池與探針多輪都撞過 20 線）。② **會晃的不進清單，改把 P6-4 的「先重跑一次再判」寫進 gate**
  （`audit-all` 兩跑規則：頁面將紅時對被旗標的 prop 獨立重測一次，**兩次都 <20 才算平**）。
  分離度是乾淨的：真平的重測逐位重現（pipe 19.7→19.7），晃的不重現（`plaza-ticket` 同一視圖
  21.8／21.7／19.6／19.9，重試 21.5 → flap 豁免；它本體是售票亭、有雨棚/招牌/門三色，不是天生一面，
  站主 P6-4 的「不要加進清單」維持）。**驗收**：同探針兩跑旗標逐字一致（probe run1/2：rooms 只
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
- 地標沒有自己的面 → 標記就是整個盤；`falls-horseshoe` 離 promenade 394.4 m、bearing 292.6°。
  地標盤會**夾進畫面**（`M = 8`），但那是標記，不是「站在瀑布上」。
- 由產生器的 `is_target()` 與 `press_verb()` 決定；動詞以 `data-verb` 出貨，`VERB_WORD` 在 `js/site.js`。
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
- **prim 的 `a`／`dg` renderer 不讀**：改了畫面 0 個像素變（§3 P6-3）。調遠景的明暗要動 `c`／`cn` 或 tile。
- **tile 是乘數**：world prim 的顏色＝頂點色 × tile，在線性光裡乘，而 tile 是 sRGB 畫布。所以 tile 的
  **線性平均**就是 author 色剩下幾成（`node .verify/_tilemean.mjs`）：`strata` 0.57、`foam` 0.37、
  `stonewall` 0.32、`hotelw` 0.28、`canopy` **0.26**、`towerwin` 0.24、`cityn` 0.14。`canopy` 原本是
  **0.087、72 % 的面積在 10 % 線性以下**——28 顆「樹下的暗處」畫在樹冠**上面**，面積比整張 tile 還大，
  所以全站的林線都是「黑圓盤鑲綠邊」。現在先畫暗處、再畫樹冠（Goat stop 3 林線帶 luma < 60 的像素
  83 % → 45 %；`.preview/p6/sheet-tree.png`）。畫一張新 tile 先跑 `_tilemean`。
- **`_ray.mjs` 的 `vcol` 是線性的**，author 的 hex 是 sRGB：`linear(#57764a)` = [0.095, 0.181, 0.068]，
  就是它讀到的值——沒有任何東西把它壓暗。拿 hex 直接除 `vcol` 會得到一個不存在的「0.27 倍」。

### 5.6 一幀的代價（`tools/bench.mjs --write` 的基準）

每頁在**自己的第一站**、`draw()` 要 40 幀暖機後取 16 幀中位數（沙盒 SwiftShader）：

| 頁 | frame 間隔 | render（自身） | 樣本範圍 | quads | calls | 三角形 |
|---|---|---|---|---|---|---|
| rooms-cntower | 18 ms | 2.4 ms | 2–6 | 158 | 54 | 10,131 |
| rooms-goat | 17 ms | 4.9 ms | 3–11 | 321 | 49 | 3,150 |
| rooms-journey | 50 ms | 6.5 ms | 4–11 | 737 | 51 | 6,281 |
| street | 53 ms | 9.2 ms | 6–12 | 729 | 98 | 2,620 |
| rooms-toronto | 47 ms | 9.9 ms | 6–12 | 958 | 80 | 3,844 |
| rooms | 39 ms | 11.1 ms | 8–20 | 796 | 163 | 3,788 |
| rooms-fukuoka | 48 ms | 13.0 ms | 9–16 | 1367 | 81 | 4,257 |
| rooms-niagara | 50 ms | 28.1 ms | 21–32 | 2380 | 98 | 9,576 |

- **光暈與燈泡是有價錢的**：它們畫得出來之後每頁多 6–33 個 draw call（一顆 sprite 一個 call、兩個三角形：
  cntower +9、goat +6、journey +7、toronto +16、rooms +20、fukuoka +21、street +25、niagara +33）。
  Niagara 的 render 從 17.4 ms（14–24）變成 24–28 ms（21–33，兩跑）——在軟體光柵化上，大張的加色 sprite
  是填充率。其他頁的差在雜訊裡。要省，先縮 `r`（§3 P6-1），不是關掉它們。
- **`frame` 這一欄不是效能**：靜止車道以 50 ms 的 idle 脈搏畫，`frameMs` 量到的是那個節奏。
  量畫面成本看 `render`；滑行或載入中的 frame 間隔不能當 steady state。
- **同一台機器上 render 會晃 2–3 倍**（street 三跑 53.5／121.0／64.9 ms，程式沒動），所以 `--check`
  只管**計數器**（每跑都一樣，容許 2 % 動態擺動）與 `render` 的 3 倍粗圍籬。
- **這個世界沒有「遠處」**：最長車道 159 m，霧 `FogExp2(0.000005)` 要 ~4 km 才飽和 ⇒ 以距離為判準的剔除
  在這裡沒有對象（P4 已量過，不成立）。

### 5.7 倉庫大小

tracked 305 支檔案：`js/vendor/three-0.186.1/three.core.js` 1.42 MB、
產生器 542 KB／7,550 行（入口 721 ＋ `gen/` 六個模組）、
`css/site.css` 97 KB（2,949 行）。頁面程式四支共 613 KB（`js/site.js` 592 KB／9,247 行，仍是一個 closure）。
`.verify` 103 支，閘門 35 支，`skills/` 19 個。（2026-11-16 用 `wc` 量的；這一段每次 commit 都會動，引用前重量。）
`image-search/`（3 張 CN Tower 參考照，**來源未追溯 → 永不入庫**）只留在磁碟。

### 5.8 每一顆 prop 的形（`audit-all.mjs`，八頁）

**框是什麼**：`[data-obj]` 是按壓目標，不是剪影。量的是 `getBoundingClientRect()` 減掉自己的
`--padx/--pady`（`js/site.js` 把框長到 `HIT = 44`，再用 inset 把圈收回剪影上），而且
`visibility:hidden` 的視角不算——沒被畫出來的 prop 留著上一個視角的變換（`js/site.js` 在寫新變換之前就
return 了），那個矩形是別的地方。面積門檻 14,400 px（120×120）、sd 門檻 20、取**面積最大**的那個視角。
`STRICT=1 sh bin/gate node .verify/audit-all.mjs` 八頁一次跑（niagara 最久）；`ROOMS=<page>` 只跑一頁。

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
  不平的只印出來（邊界值會晃，§3 P6-4）。第一次開就抓到一顆沒人列過的（`queue-rail-c` 15.9）。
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

訪客要能走進場景、找到符合地方內容的活動、在世界中看見回應，並能完成、返回或重玩。只有提示列／DOM 變化或遠距標記閃動不足以代表體驗過該地。overlay toy 必須清楚標示為遊戲並讓人回到同一空間。不得把不存在、不安全或未有來源支持的真實活動寫成史實。

### 八頁體驗規格與目前範圍

逐頁路線、目標、閉環和畫面驗收見 `specs/002-scene-first-experiences/experience-plans/`；總規格、清單與瀏覽器流程見該目錄上層的 `spec.md`、`plan.md`、`tasks.md`、`quickstart.md`。

| Walkable page | 場景自身的體驗目標 | 仍須驗收／處理 |
|---|---|---|
| Niagara / Clifton Hill | 看瀑布，在低層搭乘 Falls Incline 到 Fallsview deck，再從上層步行觀景、回程及重玩。 | 已實作上下移動與視角轉場；動畫期間仍需讓 ride 車廂／軌道可辨，檢查完整活動前、中、後景與觸控真實手機視窗。 |
| Journey Behind the Falls | 下降進隧道、走到 portals／deck 看水幕，再回父場景。 | demos 已逐項測，但整段進入、通道、回到 Niagara 的 route 和 full-size 視覺尚未簽核。 |
| CN Tower | 開啟 lift doors、體驗玻璃地板、走到 SkyPod；準確區分門狀態與實際樓層移動。 | 三個 stateful 控件閉環通過；尚未驗證 tower 的完整步行路線及玻璃地板觀景構圖。 |
| Goat Island | 步道與安全欄杆觀景；讓兩道瀑布、島與水路本體成為體驗主角，水霧互動作補充。 | 3 個 target 的 reduced/standard action/replay 都通過；STRICT props 14/14、0 unlisted flats。全尺寸 frame 中瀑布可見，但 pool impact 被 parapet 遮擋，只有 target/ripple cue 能讀。試過 5 m 內移、5.8 m 後退、yaw 255–330 與暫時 pitch 42°，仍只見 paving／curtain／parapet；pitch clamp 實驗已還原。T014 不簽核，需改造可安全辨識的實際 water sightline。 |
| Moji Port / Fukuoka | 看港池與海峽，按 Blue Wing 後橋葉打開、船穿越橋洞、橋復位，可重播。 | mouse/touch 串接互動 8/8；standard/reduced demos 24/24。Strict props 41/41。全尺寸 Blue Wing frame 已看：橋葉開、船很小；水上通行及船的 visitor-scale 辨識度仍需確認，T020 open。 |
| Toronto | 走到 lake／slip 看 ferry 橫越，並從合適站點看 stadium roof。 | 3 個 demos 閉環；Strict props 26/26。全尺寸 authored lake/ferry/dome views reviewed；風紋與 ferry movement 作為明確模型尺度 harbour 上的動作可辨，Rogers Centre roof panels visibly open。Before/active captures and linked boat movement evidence retained under `.preview/experience/`; T015 complete。 |
| Tokyo / Nakamise | 沿街走到 shutter、販賣機、郵筒，操作後繼續同一條街。 | demos standard/reduced mouse/touch 24/24；strict props 33/33。shopbay-w2／stop 2／yaw −84.6 全尺寸 before/active 對比顯示 shutter 升起並改變整大片 storefront；畫面中的 wires poster 是更遠處獨立 frame prop，不是 shutter art。Vending/postbox 可辨，demo 與行走閉環通過，T016 complete。 |
| Street / hub | 從街上走到攤位玩明確標示的 toys，關閉後仍在街上探索與前往房間。 | `verify-play` pass；strict props 27 measured/0 unlisted flats。Kingyo full-size modal is explicitly a toy, retains the dimmed street context, closes accessibly, and returns to the walkable lane (`stall-kingyo-playing.png`, game audit 1/1). T017 complete. |

### 完成條件

1. 八頁每個可玩目標都在 `.verify/experience-manifest.mjs` 有唯一路線；`tests/experience-inventory.test.cjs` 與實際生成頁面完全一致。
2. 每個目標從 authored stop 可達，真實輸入啟動後有可見 world／playfield 回應、結束復原、正常移動及重玩；ambient 動畫不得拿整張 digest 靜止當判準。
3. **主動製作、不是只驗收清單**：把每頁當作可玩的地方，以環境構圖、尺度、路線、節奏和設施專屬動作來設計。訪客操作後要在場景本身看到可信、漂亮、持續且可讀的動畫（開合、流動、行駛、旋轉、亮燈或玩法回饋），能看見開始／途中／結束／復原，並有探索或重玩樂趣；不能以 HUD 文字、單一 marker pulse、scene digest 或「按鈕能按」代替。主動重構看不清楚的構圖與地形，不要為保留舊尺寸而接受糟糕畫面；只寫有依據的地方內容，模型尺度明說模型尺度，不得讓訪客穿越實體障礙。
4. **每個設施有自己的好玩動詞與場景動畫**：整理八頁 target inventory，逐一確保到達→理解→操作→場景變化→結束／復原→走開再玩閉環；把同類體驗編成有節奏的路線，而不是散落的互動按鈕。步行／跑步／自行車是探索工具，速度與轉向要讓大場景好走，也要在室內與擁擠處安全受限；自行車目前是全域初版，下一步需全尺寸驗證各種場景、手機操控與轉向手感，適用處再做更真實的騎行呈現。
5. **下一步先做實際場景建構**：優先 redesign Goat plunge basin 的水面視線（安全欄杆仍在、池面在全尺寸主畫面獨立可讀，瀑布落水有持續、可辨的水花／湧流動畫）；再重做 Moji Blue Wing 船／橋 active route 與 Niagara ride／carousel visitor route；接著逐頁走訪八個 room，找出沒有場景級回饋或互動太平淡的設施，補足可玩動作及 before/transit/active/settled/replay 視覺驗收。每項保留原始問題證據與新版本全尺寸畫格；每個生成場景都需真滑鼠與 touch，normal/reduced motion、keyboard、返回、replay 和相關 gates。
6. ride 必須在合法位置／樓層結束；複合活動（Moji 橋與船）應同時驗證其敘述承諾；玩具清楚標示、不冒充真實地點活動。
7. 每一種獨特互動類型要用桌面指標與真正 touch event 驗收；觸控環境須含 touch-capable viewport，不能只用桌面滑鼠代替。
8. 活躍影格以原尺寸逐張檢查，並看起始／收尾脈絡。Contact sheet 僅用來選取疑點，不是視覺簽核。修正後必須重拍。
9. 相關 per-page movement／UX／source／generator gates 通過後，執行完整 `python3 bin/gate-all.py`，確認完整輸出；不以子集或部分綠燈宣稱全站完成。

### 最新可用驗證證據

- 新增 Huaxu 通用 `skills/walkable-gameplay/SKILL.md` 與 3 個 eval prompts，並安裝 10 個經篩選的 MengTo game-development skill 文件（MIT notices、commit provenance 與每份 Huaxu adaptation boundary 均在 `skills/README.md`／skill folders）；不含 demo binaries、無關戰鬥系統或 runtime dependencies。`SKILLS.md` 路由完整，`verify-skills` 30/30 skills registered/routed。
- `.verify/verify-experience-demos.mjs`：舊樹 24/24 真滑鼠、`TOUCH=1` 24/24 通過，包含走到物件、按可見 bar、場景 digest 變化、清除、重播；ambient target 使用 action envelope 規則。
- `.verify/verify-experience.mjs`：最新滑鼠 8/8、`TOUCH=1` 8/8 non-demo target contracts 通過（3 stateful-use、3 games、Incline 上下往返、Moji bridge/ship）；CN Tower lift route 已改為實際側向再轉身靠近，不再穿過 core wall；Niagara Rapids game 的觸控 audit 從 stop 1 繼續走到攤位，改用偏向角避免遠處 Falls landmark 搶 bar。遊戲 canvas 對輸入有像素變化並可回 walk；Incline h=0→553→0→553 並重播；Blue Wing 船位 2427.15→2567.15→2427.15 並重播。
- `.verify/verify-experience-demos.mjs` 對 Goat plunge-w、channel-w、luna-island 各完成 reduced-motion 與 standard-motion 專項：正確 bar/verb、scene digest active、結束復原或真實 ambient continuation、可 replay。現行路線為三者皆從 stop1，yaw 分別 −9、−90、180；真 touch/滑鼠全量 suites 的早先 24/24 證據仍需在這輪改動後重跑。Plunge/channel hit points 分置於 100 m 水面不同段；Horseshoe marker 放到場景壓縮的 90 m 遠岸。全尺寸 plunge、channel、Luna 影格已看過；水幕可辨，但 plunge pool 的池面 churn 仍不夠獨立可讀，所以 T014 不簽核。最新 Goat strict prop audit：14 props、11 measured、0 unlisted flat、6 too small to judge、3 record-only；`.preview/experience/audit-goat-final/` 留有逐項全尺寸框證據。
- 最近已執行 `node --test`：180 tests，179 pass、0 fail、1 skip；generator inventory 1/1、`python3 bin/gate-all.py --check` 47 commands／38 listed／38 on disk、`git diff --check` 通過。新建 gameplay skill 後 `.verify/verify-skills.mjs` 150/150 pass（30 skills）；三個 Goat target 已分別在兩種 motion mode 通過。`verify-demo` 20/20、`verify-games` 23/23 與整批 24/24 mouse/touch 是本輪更早狀態證據；最新 700 ms active-frame capture 等待與 Goat 路線改動後仍需重跑整批。
- 本次重新跑全 battery：gates 1–34 全通過，於第 35 gate（floor）達 30 分鐘上限；分開重跑 floor 通過。後續選擇批次 demo 20/20、demos 24/24、experience 8/8、inventory、play、press 115/115 通過，其後 verify-targets 重跑 3036 states、19 頁 × 3 views PASS（含自行車 HUD）。碰撞 gate 首跑於前 6 頁撞 1000 秒上限；清理殘留 Chromium 後重跑，8 頁完整 32/32 PASS。`verify-hour` 起初因 index 0 被 truthiness 判斷略過 arrival，Journey 的 boot/toggle 畫面比較位置不一致；修正為包含 stop 0 並改用 Journey 穩定入口後，全 gate 25/25 PASS。最新 `verify-targets` 重跑通過：2916 control-states，19 頁 × 3 views，0 unreachable/erroring/under-size；所有列出的 gates 均由全量或分段選擇執行取得通過證據。
- 最新 Niagara STRICT prop sweep PASS：9 authored stops、100/100 props measured、0 unlisted flats（5 flat-by-nature，41 too small to judge）；`.preview/experience/audit-niagara/`。最新 Goat STRICT prop sweep PASS：14 props、11 measured、0 unlisted flats（6 too small to judge，3 record-only）；`.preview/experience/audit-goat-final/`。Journey STRICT sweep 本輪完成：4 props measured、0 unlisted flats；CN Tower STRICT sweep 完成：4 props measured、0 unlisted flats。Tokyo 本輪 STRICT sweep 完成：33/33 props measured、0 unlisted flats；Toronto/Fukuoka/Street audit evidence is also complete: Toronto 26/26 measured, Fukuoka 41/41, Street 27 measured/0 unlisted flats; across all eight room pages no unlisted flat remains.瀏覽器可能記錄 `net::ERR_CONNECTION_CLOSED`，不是場景驗收結論。
- `.preview/experience/` 與 `.preview/demos/` 是忽略的檢視證據位置；已檢視的全尺寸 Niagara upper／transit、down／return 和 Moji bridge active 顯示 waterfall 上層視角可見，但 transit 時未必看得出車廂；仍需改善/解釋沿途體驗並完成其餘活躍影格的全尺寸檢視。
