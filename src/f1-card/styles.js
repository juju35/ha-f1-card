// ── Styles ───────────────────────────────────────────────────────────────────
export const F1_STYLES = `
  .f1 { --s1: #c62828; --s2: #1669c1; --s3: #a87400; --rd: #c3c9d2; --tl: var(--secondary-background-color, rgba(127,127,127,.08));
        --fl: color-mix(in srgb, var(--primary-text-color) 12%, transparent); --ac: #c62828; --card: var(--ha-card-background, var(--card-background-color, #fff)); }
  .f1.dk { --s1: #ff5a52; --s2: #5aa9ff; --s3: #f5c542; --rd: #474c57; --ac: #ff6b6b; }
  .t-red { --t: var(--ac, #c62828); }
  /* The circuit at the right of the title, smaller on a narrow card; the kerb runs from edge to edge. */
  .banner .head { padding-right: min(46%, calc(100% - 215px)); }
  .wide .banner .head { padding-right: 45%; }
  .banner .ground { background: repeating-linear-gradient(90deg, #d8362d 0 14px, #f4f5f7 14px 28px); }
  .banner.night .ground { background: repeating-linear-gradient(90deg, #a83430 0 14px, #bcbec2 14px 28px); }
  .trk { position: absolute; right: 0; bottom: 0; width: min(262px, 50%, calc(100% - 210px)); height: 90px; overflow: visible; pointer-events: none;
         --ln: #d8362d; --ed: #fff; --as: #4a515d; --sd: #7b8696; --sh: #8c97a8; --po: #5a6372; }
  .wide .trk { width: 420px; }
  .night .trk { --ln: #ff5a52; --ed: #dfe4ec; --as: #333a47; --sd: #0b0e14; --sh: #04060a; --po: #c9d0db; }
  /* Clear of the mini card's zoom button. */
  .banner:has(.zoom) .trk { right: 14px; width: min(262px, 50%, calc(100% - 224px)); }
  .wide .banner:has(.zoom) .trk { width: 420px; }
  .trk.f-green { --ln: #2fae55; } .trk.f-amber { --ln: #f2b61a; } .trk.f-red { --ln: #e5332a; }
  .trk path { fill: none; }
  @container (max-width: 280px) { .trk { display: none; } }
  .cloth { position: absolute; right: 0; top: 0; pointer-events: none; --c1: #fff; --o1: .95; --c2: #1d2330; --o2: .16; }
  .night .cloth { --o1: .04; --c2: #fff; --o2: .13; }
  /* Under the lights: lighter, they come first. */
  .cloth.th { opacity: .7; }
  .cloth.f-green { --c1: #2fae55; } .cloth.f-amber { --c1: #f2b61a; } .cloth.f-red { --c1: #e5332a; }
  .cloth[class*="f-"], .night .cloth[class*="f-"] { --o1: .27; --c2: #fff; --o2: .24; }
  .night .cloth[class*="f-"] { --o2: .05; }
  .ch1 { fill: var(--c1); fill-opacity: var(--o1); shape-rendering: crispEdges; }
  .ch2 { fill: var(--c2); fill-opacity: var(--o2); }
  #f1-gl stop { stop-color: #ff2a1f; }
  .tk { stroke-linejoin: round; stroke-linecap: round; }
  .tk .sh { stroke: var(--sh); stroke-width: calc(9px * var(--k)); opacity: .5; transform: translateY(calc(2px + 3px * var(--k))); }
  .night .tk .sh { opacity: .8; }
  .tk .sd { stroke: var(--sd); stroke-width: calc(9.400px * var(--k)); transform: translateY(calc(1.600px * var(--k))); }
  .tk .ed { stroke: var(--ed); stroke-width: calc(9.400px * var(--k)); }
  .tk .as { stroke: var(--as); stroke-width: calc(6.800px * var(--k)); }
  .tk .li { stroke: var(--ln); stroke-width: calc(1.300px + 1px * var(--k)); }
  /* A thin road: the colour in a dark outline, no white edge to wash it out. */
  .tk.fine { --ed: #39404c; --as: #39404c; } .night .tk.fine { --ed: #07090d; --as: #07090d; }
  .tk.fine .li { stroke-width: 2.700px; }
  .tk .s1, .tk .s2 { stroke: #fff; stroke-width: 4; stroke-linecap: butt; }
  .tk .s2 { stroke: #15181e; stroke-dasharray: 2 2; }
  .cf > path, .pit > path { stroke: var(--po); stroke-width: 1.600; }
  .cf rect { fill: #fff; stroke: #9aa4b2; stroke-width: .5; } .cf g path { fill: #15181e; }
  .pit rect { fill: #f2b61a; stroke: #15181e; stroke-width: 1.400; }
  .pit text { fill: #15181e; font-size: 13px; font-weight: 700; letter-spacing: .5px; text-anchor: middle; }
  .rig > path { stroke: #8d97a6; stroke-width: 3; stroke-linecap: round; }
  .night .rig > path { stroke: #5b6577; }
  .rig rect { fill: #171a21; stroke: #0c0e12; stroke-width: .8; } .night .rig rect { stroke: #596274; }
  .rig > g > circle { fill: #3b4250; } .rig > g.on > circle { fill: #ff2a1f; }
  .rig > .glow > circle { fill: url(#f1-gl); }
  .rig .glow { opacity: .45; } .night .rig .glow { opacity: .7; }
  .banner { isolation: isolate; }
  /* Tabs: round icons, the open one with its name; every name on a wide card. */
  .nav { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 2px; margin: 0 -12px; padding: 10px 12px; border-bottom: 1px solid var(--fl); }
  .tb { all: unset; box-sizing: border-box; cursor: pointer; flex: none; display: flex; align-items: center; justify-content: center; gap: 6px; width: 40px; height: 40px; border-radius: 20px;
        color: var(--secondary-text-color); background: var(--tl); border: 1px solid transparent; font-size: 14px; font-weight: 500; white-space: nowrap; }
  .tb ha-icon { --mdc-icon-size: 21px; }
  .tb.on { width: auto; padding: 0 12px 0 9px; color: var(--primary-text-color); background: color-mix(in srgb, var(--ac) 16%, transparent); }
  .tb.on ha-icon { color: var(--ac); }
  .tb:hover { background: color-mix(in srgb, var(--ac) 8%, var(--tl)); }
  .tb:focus-visible, .btn:focus-visible, .seg button:focus-visible, .rb:focus-visible, .sw:focus-visible, .lk:focus-visible, .sel:focus-within, a.sr:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
  .many .tb { width: 36px; height: 36px; }
  .many .tb.on { width: auto; }
  .wide .nav { justify-content: flex-start; gap: 5px; }
  .wide .tb { width: auto; gap: 5px; padding: 0 10px 0 7px; font-size: 13px; color: var(--primary-text-color); }
  /* A narrow card: no room for the name, which heads the tab anyway. */
  @container (max-width: 460px) { .tb, .many .tb, .tb.on, .many .tb.on { width: 34px; height: 34px; padding: 0; } .tb span { display: none; } }
  @container (max-width: 350px) { .nav { justify-content: center; } }
  .bd { display: flex; flex-direction: column; gap: 14px; padding-top: 14px; }
  .bd .fold { padding: 10px 12px; border-radius: 10px; background: var(--tl); }
  .bd .fold > :nth-child(2) { margin-top: 10px; }
  .fh .st { font-size: 14px; font-weight: 500; color: var(--primary-text-color); }
  .two { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 24px; align-items: start; }
  .two > div { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
  .mu { font-size: 12px; font-weight: 400; color: var(--secondary-text-color); overflow-wrap: anywhere; }
  .nm { font-size: 14px; font-weight: 500; color: var(--primary-text-color); overflow-wrap: anywhere; }
  .nt { line-height: 1.45; }
  .h { display: flex; align-items: center; justify-content: space-between; gap: 6px 12px; flex-wrap: wrap; }
  .h > div:first-child { flex: 1 1 150px; min-width: 0; }
  .h h3 { margin: 0; font-size: 16px; font-weight: 500; color: var(--primary-text-color); }
  .hr { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
  .chp { flex: none; font-size: 12px; font-weight: 500; padding: 3px 10px; border-radius: 999px; white-space: nowrap; background: color-mix(in srgb, var(--t) 14%, transparent); color: color-mix(in srgb, var(--t) 55%, var(--primary-text-color)); }
  /* The countdown. */
  .cd { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
  .bn1 { font-size: 30px; font-weight: 700; line-height: 1.1; color: var(--primary-text-color); }
  .bn1 small { font-size: 16px; font-weight: 500; }
  .cr { flex: none; text-align: right; font-size: 13px; }
  /* The circuit. */
  .mp { border-radius: 10px; padding: 8px; background: var(--tl); }
  .mp.im { background: #26282d; }
  .mp img { display: block; width: 100%; max-height: 380px; object-fit: contain; }
  .map { display: block; width: 100%; max-height: 380px; }
  .map path { fill: none; stroke-linejoin: round; stroke-linecap: round; }
  .map text { font-size: 10px; font-weight: 700; text-anchor: middle; }
  .rd path { stroke: var(--rd); stroke-width: 12; }
  .ln path { stroke-width: 4.500; stroke: var(--sc); }
  .s0 { --sc: var(--ac); } .s1 { --sc: var(--s1); } .s2 { --sc: var(--s2); } .s3 { --sc: var(--s3); }
  .map .sc { fill: var(--sc); letter-spacing: .04em; }
  .map .fl { stroke: var(--primary-text-color); stroke-width: 6; stroke-linecap: butt; }
  .map .fl2 { stroke: var(--card); stroke-width: 6; stroke-dasharray: 3 3; stroke-linecap: butt; }
  .tn { fill: var(--card); stroke: var(--rd); }
  .map .tx { fill: var(--primary-text-color); }
  .ot { --z: #2f7d36; } .sm { --z: #1669c1; } .tp { --z: #a3219c; }
  .map .ld { stroke: var(--z); stroke-width: 1.500; }
  .sg rect { fill: var(--z); } .sg circle { fill: var(--z); stroke: var(--card); stroke-width: 1.500; } .map .sg text { fill: #fff; }
  .cars circle { stroke: var(--card); stroke-width: 2; }
  .trk .cars circle { stroke: #fff; stroke-width: 1.500; }
  .cars.mv circle { transition: transform 1s linear; }
  @media (prefers-reduced-motion: reduce) { .cars.mv circle { transition: none; } }
  .bx { display: flex; flex-direction: column; gap: 12px; padding: 12px; border-radius: 10px; background: var(--tl); }
  .cl { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
  .fs { display: grid; gap: 8px; grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .fs.c2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .fa { display: flex; align-items: center; gap: 10px; min-width: 0; padding: 9px 10px; border-radius: 10px; background: var(--tl); }
  .fa > div { min-width: 0; }
  .em { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 22px 18px; border-radius: 10px; text-align: center; background: var(--tl); }
  .em .ci { width: 44px; height: 44px; } .em .ci ha-icon { --mdc-icon-size: 24px; }
  .rw { display: flex; align-items: center; gap: 12px; padding: 9px 12px; border-radius: 10px; background: var(--tl); }
  .rx { flex: 1; min-width: 0; }
  .ls { display: flex; flex-direction: column; gap: 6px; }
  .sr { display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-radius: 10px; background: var(--tl); color: inherit; text-decoration: none; }
  .fold .sr, .fold .bx { background: color-mix(in srgb, var(--primary-text-color) 5%, transparent); }
  .sr > .mu:first-child { flex: none; width: 54px; } .sr .nm { flex: 1; min-width: 0; }
  .sr.on { background: color-mix(in srgb, var(--ac) 16%, transparent); }
  .sr.past { opacity: .62; }
  .sr ha-icon { --mdc-icon-size: 16px; color: var(--secondary-text-color); }
  .tm { flex: none; display: flex; align-items: baseline; gap: 6px; } .tm b { font-size: 15px; }
  /* Drivers and teams. */
  .who { display: flex; align-items: center; gap: 8px; min-width: 0; text-align: left; } .who > div { min-width: 0; }
  .hd { flex: none; position: relative; width: 34px; height: 34px; box-sizing: border-box; border: 2px solid var(--k); border-radius: 50%; overflow: hidden; background: color-mix(in srgb, var(--k) 22%, var(--card)); }
  .hd.xl { width: 42px; height: 42px; } .hd.sm { width: 28px; height: 28px; }
  .hd svg { display: block; width: 100%; height: 100%; } .hk { fill: var(--k); }
  .hd img { width: 100%; height: 100%; object-fit: cover; object-position: top; }
  .lo { flex: none; display: inline-grid; place-items: center; width: 30px; height: 22px; } .lo img { max-width: 100%; max-height: 100%; }
  .tc { box-sizing: border-box; border: 1.500px solid var(--k); border-radius: 5px; font-size: 9px; font-weight: 700; color: var(--primary-text-color); }
  table { width: 100%; border-collapse: separate; border-spacing: 0; font-size: 13px; color: var(--primary-text-color); }
  th { padding: 4px 5px 6px; text-align: left; font-size: 12px; font-weight: 500; color: var(--secondary-text-color); border-bottom: 1px solid var(--fl); }
  td { padding: 6px 5px; border-bottom: 1px solid var(--fl); font-variant-numeric: tabular-nums; }
  tbody tr:last-child td { border-bottom: 0; }
  tr.on td { background: color-mix(in srgb, var(--ac) 9%, transparent); }
  .ce { text-align: center; } .ri { text-align: right; }
  .gn { display: inline-flex; vertical-align: middle; align-items: center; gap: 1px; min-width: 26px; justify-content: flex-end; color: color-mix(in srgb, var(--t) 75%, var(--primary-text-color)); } .gn ha-icon { --mdc-icon-size: 14px; }
  .gs { display: inline-flex; gap: 4px; justify-content: flex-end; }
  .po { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; align-items: end; text-align: center; }
  .pd .hd { margin: 0 auto 2px; display: block; } .pd .mu { margin-bottom: 6px; }
  .st1 { display: grid; place-items: center; box-sizing: border-box; height: 54px; border-top: 4px solid var(--k); border-radius: 8px 8px 0 0; background: var(--tl); font-size: 22px; font-weight: 700; color: var(--primary-text-color); }
  .p1 .st1 { height: 74px; } .p3 .st1 { height: 40px; }
  .tms { display: flex; flex-direction: column; gap: 10px; }
  .tmr { display: grid; grid-template-columns: 20px 34px minmax(0, 1fr) auto; gap: 4px 10px; align-items: center; } .tmr > b { text-align: center; } .tmr .pb { grid-column: 2 / -1; }
  .tp { font-size: 13px; color: var(--primary-text-color); } .tmr.on .nm { color: var(--ac); }
  .wide .bd > .tms { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 32px; }
  .pb { height: 7px; border-radius: 4px; overflow: hidden; background: color-mix(in srgb, var(--primary-text-color) 9%, transparent); } .pb i { display: block; height: 100%; border-radius: 4px; background: var(--t); }
  .br1 { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; font-size: 13px; } .br1 + .pb { margin-top: 6px; } .bx .br1 + .pb { margin-top: -4px; }
  .lap { font-size: 16px; color: var(--primary-text-color); } .br1.mu b { color: var(--primary-text-color); }
  .fv { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border: 1px solid var(--k); border-radius: 10px; background: var(--tl); }
  .fv .cr { flex: 0 1 auto; } .pt1 { color: color-mix(in srgb, #d9730d 75%, var(--primary-text-color)); font-weight: 500; }
  /* Tyres and stints. */
  .ty { display: inline-grid; place-items: center; box-sizing: border-box; width: 20px; height: 20px; border: 3px solid var(--k); border-radius: 50%; background: #1b1d21; color: #fff; font-size: 9px; font-weight: 700; }
  .f1:not(.dk) .ty { box-shadow: 0 0 0 1px rgba(0,0,0,.28); }
  .tyw { display: inline-flex; align-items: center; gap: 5px; }
  .stl { display: flex; flex-direction: column; gap: 12px; }
  .stn { display: grid; grid-template-columns: 116px minmax(0, 1fr) 104px; gap: 10px; align-items: center; }
  .sn { display: flex; align-items: center; gap: 6px; min-width: 0; } .sn .nm { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .stn.on .nm { color: var(--ac); }
  .sp1 { display: flex; gap: 2px; height: 24px; border-radius: 6px; overflow: hidden; background: var(--tl); }
  .sp1 i { display: grid; place-items: center; box-sizing: border-box; overflow: hidden; white-space: nowrap; font: 700 11px/1 inherit; font-style: normal; font-size: 11px; font-weight: 700; color: #1b1d21; background: var(--k); }
  .f1:not(.dk) .sp1 i { box-shadow: inset 0 0 0 1px rgba(0,0,0,.16); }
  .se { display: flex; flex-direction: column; text-align: right; font-size: 12px; color: var(--primary-text-color); }
  .cb { gap: 3px; } .cb > b { margin-top: 3px; font-size: 15px; color: var(--primary-text-color); }
  /* The points, round by round. */
  .ch { display: block; width: 100%; } .ch text { font-size: 11px; fill: var(--secondary-text-color); } .gd { stroke: var(--fl); }
  .li1 { fill: none; stroke: var(--k); stroke-width: 2.200; stroke-linejoin: round; } .li1.ds { stroke-dasharray: 5 3; } .ch circle { fill: var(--k); }
  .lgd { display: flex; flex-wrap: wrap; gap: 6px 12px; }
  .lgi { display: inline-flex; align-items: center; gap: 6px; padding: 5px 10px; border-radius: 14px; background: var(--tl); font-size: 12px; color: var(--primary-text-color); }
  .lgi i { width: 18px; height: 0; border-top: 3px solid var(--k); } .lgi i.ds { border-top-style: dashed; }
  .sx { overflow-x: auto; } .sx td:first-child, .sx th:first-child { position: sticky; left: 0; background: var(--card); }
  .gg { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 12px; margin-top: 8px; } .gr { display: flex; align-items: center; gap: 8px; min-width: 0; } .gr > b { width: 20px; text-align: center; color: var(--primary-text-color); } .gr:nth-child(even) { padding-top: 14px; }
  /* Buttons and lists: an outline, never filled. */
  .ac { display: flex; flex-wrap: wrap; gap: 8px; } .ac:empty { display: none; } .ac > .more { flex: 1 1 200px; } .ac:not(.l) > .sel { flex: 1 1 200px; }
  .btn.more { justify-content: center; min-height: 40px; border-radius: 10px; font-size: 13px; }
  .seg { display: flex; flex-wrap: wrap; gap: 4px; }
  .seg button, .rb, .sw { all: unset; box-sizing: border-box; cursor: pointer; }
  .seg button { height: 34px; padding: 0 12px; display: inline-flex; align-items: center; border: 1px solid color-mix(in srgb, var(--primary-text-color) 18%, transparent); border-radius: 17px; font-size: 13px; color: var(--secondary-text-color); }
  .seg button[aria-pressed="true"] { border-color: var(--ac); color: var(--primary-text-color); font-weight: 500; }
  .seg button:hover, .rb:hover { background: color-mix(in srgb, var(--ac) 8%, transparent); }
  .sel { position: relative; display: inline-flex; align-items: center; min-width: 0; height: 34px; box-sizing: border-box; border: 1px solid color-mix(in srgb, var(--primary-text-color) 18%, transparent); border-radius: 17px; color: var(--primary-text-color); }
  .ac > .sel { height: 40px; border-radius: 10px; } .ac.l > .sel { height: 34px; border-radius: 17px; }
  .sel select { all: unset; box-sizing: border-box; cursor: pointer; width: 100%; height: 100%; padding: 0 28px 0 12px; font-size: 13px; font-weight: 500; line-height: 32px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ac:not(.l) > .sel select { line-height: 38px; }
  .sel option { color: #1d2127; background: #fff; }
  .sel ha-icon { position: absolute; right: 7px; pointer-events: none; --mdc-icon-size: 18px; color: var(--secondary-text-color); }
  .fld .mu { margin-bottom: 4px; } .fld .sel { width: 100%; }
  .lk { all: unset; cursor: pointer; font-size: 13px; color: var(--primary-color); }
  .rb { flex: none; display: grid; place-items: center; width: 40px; height: 40px; border: 1px solid color-mix(in srgb, var(--primary-text-color) 18%, transparent); border-radius: 50%; color: var(--primary-text-color); }
  .rb ha-icon { --mdc-icon-size: 22px; } .rb.big { width: 52px; height: 52px; border-color: var(--ac); color: var(--ac); }
  .ply { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 12px; }
  .sw { flex: none; width: 46px; height: 26px; padding: 2px; border: 1px solid var(--secondary-text-color); border-radius: 13px; } .sw i { display: block; width: 20px; height: 20px; border-radius: 50%; background: var(--secondary-text-color); transition: transform .15s; }
  .sw.on { border-color: var(--t); } .sw.on i { background: var(--t); transform: translateX(20px); }
  .num { flex: none; display: inline-flex; align-items: center; gap: 4px; font-size: 14px; color: var(--primary-text-color); } .num input { width: 58px; height: 32px; box-sizing: border-box; padding: 0 6px; font: inherit; text-align: right; color: inherit; background: transparent; border: 1px solid color-mix(in srgb, var(--primary-text-color) 18%, transparent); border-radius: 8px; }
  @container (max-width: 440px) {
    .fs, .cl { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .who .lo, .lgi b { display: none; }
    .stn { grid-template-columns: 92px minmax(0, 1fr) 84px; gap: 6px; } .stn .hd { display: none; }
    .fv { flex-wrap: wrap; } .fv .lo { display: none; } .fv .cr { flex: 1 0 100%; display: flex; justify-content: space-between; gap: 8px; text-align: left; }
  }
  @container (max-width: 340px) { .gg, .fs.c2 { grid-template-columns: minmax(0, 1fr); } .gr:nth-child(even) { padding-top: 0; } .hd:not(.xl) { display: none; } td, th { padding-left: 3px; padding-right: 3px; } }
`;
