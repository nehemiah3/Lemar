// Styles for the Lemar home page. Every class starts with aa- so nothing leaks into the app.
export const AA_CSS = `
.aa-root{--aa-accent:#2233ff;--aa-frame:#8d9cff;--aa-paper:#ffffff;--aa-ink:#0b0c16;--aa-soft:#2b2e45;--aa-muted:#5f6485;--aa-card:#f5f6ff;--aa-moon:#e6e9ff;--aa-blue:var(--aa-accent);--aa-line:color-mix(in srgb,var(--aa-accent) 16%,transparent);--aa-line-strong:color-mix(in srgb,var(--aa-accent) 34%,transparent);--aa-display:"Poppins",sans-serif;--aa-body:var(--aa-display);--aa-mono:ui-monospace,monospace;position:relative;width:100%;box-sizing:border-box;background:var(--aa-paper);color:var(--aa-ink);font-family:var(--aa-body);font-size:15px;line-height:1.5;-webkit-font-smoothing:antialiased;border:clamp(6px,1.1vw,12px) solid var(--aa-frame);transition:background-color .45s ease,color .45s ease,border-color .45s ease;overflow:clip}
.aa-root[data-theme="dark"]{--aa-paper:#060821;--aa-ink:#f2f4ff;--aa-soft:#c8cdf2;--aa-muted:#8a90bd;--aa-card:#0c1033;--aa-moon:#1a1f4d;--aa-blue:color-mix(in srgb,var(--aa-accent) 52%,#ffffff);--aa-line:color-mix(in srgb,var(--aa-blue) 18%,transparent);--aa-line-strong:color-mix(in srgb,var(--aa-blue) 36%,transparent);border-color:color-mix(in srgb,var(--aa-frame) 45%,#060821)}
.aa-root :where(*){box-sizing:border-box}
.aa-root ::selection{background:var(--aa-blue);color:var(--aa-paper)}
.aa-root :focus-visible{outline:2px solid var(--aa-blue);outline-offset:3px}
.aa-root :where(button){font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer;text-align:inherit;letter-spacing:inherit}
.aa-root :where(a){color:inherit;text-decoration:none}
.aa-root :where(svg){display:block;max-width:none;flex:none}
.aa-root :where(canvas){display:block;max-width:none}
.aa-root :where(h1,h2,h3,h4,p,ul,ol,li,dl,dd,figure){margin:0;padding:0;font-size:inherit;font-weight:inherit;list-style:none}
.aa-root :where(input){font:inherit;color:inherit;margin:0}
.aa-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.aa-shell{width:100%;container-type:inline-size;position:relative}
.aa-in{width:100%;max-width:var(--aa-max,1240px);margin:0 auto;padding:0 clamp(16px,4cqi,48px)}

/* type */
.aa-disp{font-family:var(--aa-display);font-weight:800;letter-spacing:-.02em;line-height:.86;text-transform:none}
.aa-mono{font-family:var(--aa-mono);font-size:11px;letter-spacing:.06em;text-transform:uppercase}
.aa-label{font-family:var(--aa-display);font-weight:800;font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:var(--aa-blue)}
.aa-echo{display:inline-block;white-space:nowrap}
.aa-title{display:flex;flex-direction:column;font-family:var(--aa-display);font-weight:800;letter-spacing:-.01em;line-height:.9;text-transform:none}
.aa-title>span:last-child{padding-bottom:.42em}

/* nav */
.aa-nav{position:sticky;top:0;z-index:40;background:color-mix(in srgb,var(--aa-paper) 84%,transparent);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid var(--aa-line);transition:background-color .45s,border-color .45s}
.aa-nav .aa-in{display:flex;align-items:center;gap:14px;height:62px}
.aa-brand{display:inline-flex;align-items:center;gap:10px;font-family:var(--aa-display);font-weight:800;font-size:17px;letter-spacing:-.01em;white-space:nowrap}
.aa-issue{display:none;padding:3px 7px;border:1.5px solid currentColor;border-radius:999px;font-family:var(--aa-display);font-weight:800;font-size:11px;color:var(--aa-blue)}
.aa-links{display:none;align-items:center;gap:2px;margin:0 auto}
.aa-link{position:relative;padding:8px 12px;font-family:var(--aa-display);font-weight:700;font-size:13px;letter-spacing:.02em;text-transform:uppercase;color:var(--aa-soft);transition:color .2s}
.aa-link::after{content:"";position:absolute;left:12px;right:12px;bottom:3px;height:2px;border-radius:2px;background:var(--aa-blue);transform:scaleX(0);transform-origin:left;transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.aa-link:hover,.aa-link[aria-current="true"]{color:var(--aa-blue)}
.aa-link[aria-current="true"]::after,.aa-link:hover::after{transform:scaleX(1)}
.aa-nav-end{display:flex;align-items:center;gap:8px;margin-left:auto}
.aa-swatches{display:none;align-items:center;gap:5px;padding:4px;border:1px solid var(--aa-line);border-radius:999px}
.aa-sw{position:relative;width:18px;height:18px;border-radius:999px;transition:transform .25s cubic-bezier(.2,.8,.2,1)}
.aa-sw:hover{transform:scale(1.15)}
.aa-sw[aria-pressed="true"]{box-shadow:0 0 0 2px var(--aa-paper),0 0 0 3.5px var(--aa-ink)}
.aa-icon{display:inline-grid;place-items:center;width:36px;height:36px;border-radius:999px;color:var(--aa-soft);border:1px solid var(--aa-line);transition:color .2s,border-color .2s,transform .3s}
.aa-icon:hover{color:var(--aa-blue);border-color:var(--aa-blue)}
.aa-menu-btn{display:inline-grid}
.aa-mobile{position:absolute;left:0;right:0;top:100%;display:grid;gap:2px;padding:10px clamp(16px,4cqi,48px) 16px;background:var(--aa-paper);border-bottom:1px solid var(--aa-line);animation:aa-drop .3s cubic-bezier(.2,.8,.2,1) both}
.aa-mobile .aa-link{padding:12px 0;font-size:16px}
.aa-mobile .aa-link::after{left:0;right:auto;width:28px}
.aa-mobile .aa-swatches{display:inline-flex;justify-self:start;margin-top:8px}
@container (min-width:860px){.aa-links{display:flex}.aa-menu-btn{display:none}.aa-mobile{display:none}.aa-nav-end{margin-left:0}.aa-issue{display:inline-block}.aa-nav-end .aa-swatches{display:inline-flex}}

/* buttons */
.aa-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:9px;padding:13px 20px;border-radius:999px;font-family:var(--aa-display);font-weight:800;font-size:13px;letter-spacing:.03em;text-transform:uppercase;line-height:1;white-space:nowrap;transition:background-color .2s,color .2s,box-shadow .25s,transform .25s cubic-bezier(.2,.8,.2,1)}
.aa-btn-solid{background:var(--aa-blue);color:var(--aa-paper);box-shadow:0 10px 24px -14px var(--aa-blue)}
.aa-btn-solid:hover{transform:translateY(-2px);box-shadow:0 16px 30px -14px var(--aa-blue)}
.aa-btn-line{color:var(--aa-blue);box-shadow:inset 0 0 0 2px var(--aa-blue)}
.aa-btn-line:hover{background:var(--aa-blue);color:var(--aa-paper)}
.aa-btn-ink{background:var(--aa-ink);color:var(--aa-paper)}
.aa-btn-ink:hover{transform:translateY(-2px)}
.aa-btn:active{transform:scale(.97)}
.aa-btn[disabled]{opacity:.55;cursor:default;transform:none}
.aa-btn .aa-arr{transition:transform .25s cubic-bezier(.2,.8,.2,1)}
.aa-btn:hover .aa-arr{transform:translateX(3px)}
.aa-nav .aa-btn{padding:11px 16px;font-size:12px}

/* bubbles */
.aa-bub{position:absolute;inset:0}
.aa-bub canvas{position:absolute;left:0;top:0;width:100%;height:100%}

/* hero */
.aa-hero{position:relative;display:flex;flex-direction:column;justify-content:center;min-height:calc(var(--aa-h,100svh) - 74px);padding:clamp(14px,2.4cqi,30px) 0 clamp(24px,4cqi,48px);scroll-margin-top:62px;overflow:hidden}
.aa-orbits{position:absolute;inset:0;pointer-events:none;color:var(--aa-line-strong)}
.aa-orbits svg{position:absolute}
.aa-orbit-spin{transform-box:view-box;transform-origin:50% 50%;animation:aa-spin 60s linear infinite}
.aa-orbit-spin-r{animation-duration:90s;animation-direction:reverse}
.aa-wm{position:relative;height:clamp(200px,40cqi,520px);margin:0 calc(-1 * clamp(4px,1cqi,14px));cursor:crosshair;touch-action:pan-y}
.aa-hero-mark{position:absolute;right:clamp(16px,4cqi,56px);top:clamp(4px,1.4cqi,20px);display:flex;flex-direction:column;align-items:flex-end;gap:clamp(6px,1cqi,12px);pointer-events:none;z-index:2}
.aa-hero-mark .aa-logo{pointer-events:auto;color:var(--aa-ink);width:clamp(64px,13cqi,170px);height:auto}
.aa-hero-title{font-size:clamp(22px,3.4cqi,46px);color:var(--aa-ink);text-align:left}
.aa-hero-title>span{background:var(--aa-paper);padding:0 .08em;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.aa-hero-row{position:relative;display:grid;gap:clamp(18px,3cqi,32px);align-items:end;margin-top:clamp(-56px,-4cqi,-8px);z-index:3}
.aa-issue-big{font-family:var(--aa-display);font-weight:800;font-size:clamp(52px,9cqi,124px);line-height:1;letter-spacing:-.04em;color:var(--aa-ink);background:var(--aa-paper);justify-self:start;padding:.06em .1em 0 0}
.aa-hero-copy{display:flex;flex-direction:column;gap:16px;max-width:520px}
.aa-hero-copy p{font-size:clamp(14px,1.35cqi,16px);color:var(--aa-soft);line-height:1.6}
.aa-ctas{display:flex;flex-wrap:wrap;gap:10px}
.aa-credit{display:flex;align-items:center;gap:12px;padding-top:10px;border-top:1.5px solid var(--aa-ink);font-family:var(--aa-display);font-weight:800;font-size:11.5px;letter-spacing:.04em;text-transform:uppercase}
.aa-hint{display:inline-flex;align-items:center;gap:8px;color:var(--aa-muted)}
.aa-hint b{color:var(--aa-blue);font-weight:700}
.aa-pop-dot{width:7px;height:7px;border-radius:99px;background:var(--aa-blue);animation:aa-blink 1.6s ease-in-out infinite}
@container (min-width:760px){.aa-hero-row{grid-template-columns:auto 1fr;column-gap:clamp(24px,5cqi,80px)}.aa-hero-copy{justify-self:end}}

/* asterisk */
.aa-ast{display:inline-grid;place-items:center;color:var(--aa-blue);transition:transform .8s cubic-bezier(.2,.8,.2,1)}
.aa-ast:hover{transform:rotate(60deg) scale(1.15)}

/* logo */
.aa-logo{overflow:visible}
.aa-logo-arrow{transform-box:view-box;transform-origin:50px 50px;transition:transform .6s cubic-bezier(.2,.8,.2,1)}
.aa-logo-spin{transform-box:view-box;transform-origin:50px 50px;transition:transform .9s cubic-bezier(.2,.8,.2,1)}
.aa-brand:hover .aa-logo-spin{transform:rotate(-360deg)}

/* band */
.aa-band{position:relative;height:clamp(190px,30cqi,360px);color:#ffffff;overflow:hidden}
.aa-band-title{position:absolute;left:clamp(16px,3cqi,40px);top:50%;transform:translateY(-58%);font-size:clamp(22px,4.6cqi,58px);z-index:1;pointer-events:none;text-shadow:0 2px 18px rgba(0,0,0,.12)}
.aa-band .aa-ast{position:absolute;left:clamp(16px,3cqi,40px);bottom:clamp(14px,2.6cqi,30px);color:#ffffff;z-index:1}
.aa-band-tag{position:absolute;right:clamp(16px,3cqi,40px);top:clamp(14px,2.4cqi,26px);display:flex;align-items:center;gap:10px;z-index:1;font-family:var(--aa-display);font-weight:800;font-size:clamp(13px,1.8cqi,22px);letter-spacing:-.01em}
.aa-band-tag .aa-logo{width:clamp(28px,4cqi,52px);height:auto;color:#ffffff}

.aa-band-title>span,.aa-foot-band .aa-title>span{align-self:flex-start;padding:.12em .3em;background:#0b0c16;color:#ffffff}

/* sections */
.aa-sec{position:relative;scroll-margin-top:62px}
.aa-pad{padding:clamp(48px,8cqi,104px) 0}
.aa-reveal{opacity:0;transform:translateY(22px);transition:opacity .9s cubic-bezier(.2,.7,.2,1),transform .9s cubic-bezier(.2,.7,.2,1)}
.aa-reveal[data-in="true"]{opacity:1;transform:none}
.aa-kicker{display:flex;flex-direction:column;align-items:center;gap:14px;padding:clamp(18px,3cqi,30px) 0 clamp(26px,4cqi,44px)}
.aa-kicker .aa-label{font-size:clamp(12px,1.3cqi,15px)}
.aa-meta{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px 20px;padding:10px 0;border-top:1px solid var(--aa-line-strong)}
.aa-meta span{font-size:11px}
.aa-h2{font-family:var(--aa-display);font-weight:800;font-size:clamp(30px,5cqi,62px);line-height:.98;letter-spacing:-.03em}
.aa-lede{font-size:clamp(15px,1.5cqi,17px);color:var(--aa-soft);line-height:1.65;max-width:56ch}
.aa-mission{display:grid;gap:clamp(28px,5cqi,64px);padding-top:clamp(32px,5cqi,64px)}
.aa-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0;border-top:1.5px solid var(--aa-ink)}
.aa-stat{padding:18px 4px 18px 0;border-bottom:1px solid var(--aa-line-strong)}
.aa-stat dt{font-family:var(--aa-display);font-weight:800;font-size:clamp(32px,4.6cqi,56px);line-height:1;letter-spacing:-.03em;color:var(--aa-blue);font-variant-numeric:tabular-nums}
.aa-stat dd{margin-top:6px}
@container (min-width:860px){.aa-mission{grid-template-columns:1.1fr 1fr;align-items:start}}

/* ribbons */
.aa-stage{position:relative;height:clamp(420px,70cqi,780px);overflow:hidden;margin-top:clamp(20px,3cqi,40px);--mx:0;--my:0}
.aa-stage-type{position:absolute;left:clamp(4px,1cqi,16px);top:12%;font-size:clamp(40px,12.6cqi,180px);color:var(--aa-blue);line-height:.84;letter-spacing:-.03em;pointer-events:none}
.aa-stage-type sup{position:relative;top:-.95em;margin-left:.06em;font-size:.42em;color:var(--aa-ink);vertical-align:baseline}
.aa-rib{position:absolute;left:var(--x);top:var(--y);width:var(--w);height:clamp(48px,8cqi,104px);transform:translate(-50%,-50%) translate(calc(var(--mx) * var(--k) * 1px),calc(var(--my) * var(--k) * 1px)) rotate(var(--r));transition:transform .7s cubic-bezier(.2,.8,.2,1),box-shadow .4s;overflow:hidden;box-shadow:0 18px 40px -26px rgba(5,10,60,.6)}
.aa-rib:hover{box-shadow:0 26px 60px -24px rgba(5,10,60,.7);z-index:4}
.aa-rib-ink{background:var(--aa-ink);color:var(--aa-paper);display:flex;align-items:center}
.aa-marq{display:flex;width:max-content;animation:aa-marq var(--d,26s) linear infinite}
.aa-rib:hover .aa-marq{animation-play-state:paused}
.aa-marq-r{animation-direction:reverse}
.aa-marq-item{display:inline-flex;align-items:center;gap:clamp(10px,1.6cqi,22px);padding-right:clamp(16px,2.6cqi,36px);font-family:var(--aa-display);font-weight:800;font-size:clamp(17px,3cqi,40px);letter-spacing:-.01em;white-space:nowrap}
.aa-marq-item .aa-logo{width:clamp(30px,5.4cqi,74px);height:auto;color:var(--aa-paper)}
.aa-stage-foot{position:absolute;left:clamp(16px,3cqi,40px);right:clamp(16px,3cqi,40px);bottom:clamp(16px,3cqi,36px);display:grid;gap:16px;align-items:end;z-index:5;pointer-events:none}
.aa-stage-foot>*{pointer-events:auto}
.aa-stage-body{max-width:44ch;font-family:var(--aa-display);font-weight:700;font-size:clamp(11px,1.15cqi,13px);line-height:1.55;color:var(--aa-blue);background:color-mix(in srgb,var(--aa-paper) 88%,transparent);padding:8px 10px;justify-self:end}
.aa-stage-sign{display:flex;align-items:center;justify-content:space-between;gap:14px}
.aa-stage-sign b{font-family:var(--aa-display);font-weight:800;font-size:clamp(24px,3.4cqi,44px);letter-spacing:-.02em;background:var(--aa-paper);padding:0 .1em}
.aa-stage-sign .aa-logo{width:clamp(34px,4.4cqi,56px);height:auto;color:var(--aa-ink)}

/* projects */
.aa-proj-head{display:flex;flex-wrap:wrap;align-items:end;justify-content:space-between;gap:16px;margin-bottom:clamp(22px,3.4cqi,40px)}
.aa-proj-grid{display:grid;gap:14px}
@container (min-width:760px){.aa-proj-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.aa-stage-foot{grid-template-columns:1fr auto}}
.aa-card{position:relative;display:flex;flex-direction:column;border:1.5px solid var(--aa-line-strong);border-radius:22px;background:var(--aa-paper);overflow:hidden;transition:border-color .3s,transform .4s cubic-bezier(.2,.8,.2,1),box-shadow .4s}
.aa-card:hover{border-color:var(--aa-blue);transform:translateY(-3px);box-shadow:0 24px 50px -32px var(--aa-blue)}
.aa-card-top{position:relative;height:clamp(190px,23cqi,280px);background:var(--aa-card);overflow:hidden;--px:50%;--py:50%}
.aa-card-fill{position:absolute;inset:0;clip-path:circle(0% at var(--px) var(--py));transition:clip-path .8s cubic-bezier(.2,.8,.2,1)}
.aa-card:hover .aa-card-fill,.aa-card[data-open="true"] .aa-card-fill{clip-path:circle(150% at var(--px) var(--py))}
.aa-card-code{position:absolute;left:18px;bottom:6px;font-family:var(--aa-display);font-weight:800;font-size:clamp(54px,8cqi,96px);line-height:.9;letter-spacing:-.04em;color:var(--aa-blue);transition:color .5s}
.aa-card:hover .aa-card-code,.aa-card[data-open="true"] .aa-card-code{color:#ffffff}
.aa-card-top .aa-logo{position:absolute;right:16px;top:14px;width:44px;height:auto;color:var(--aa-blue);transition:color .5s}
.aa-card:hover .aa-card-top .aa-logo,.aa-card[data-open="true"] .aa-card-top .aa-logo{color:#ffffff}
.aa-card-body{display:flex;flex-direction:column;gap:10px;padding:18px 20px 20px}
.aa-chip{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;padding:4px 10px;border-radius:999px;font-family:var(--aa-display);font-weight:800;font-size:10.5px;letter-spacing:.05em;text-transform:uppercase;border:1.5px solid currentColor;color:var(--aa-blue)}
.aa-chip i{width:6px;height:6px;border-radius:9px;background:currentColor}
.aa-chip[data-s="ongoing"] i{animation:aa-blink 1.6s ease-in-out infinite}
.aa-chip[data-s="archived"]{color:var(--aa-muted)}
.aa-card h3{font-family:var(--aa-display);font-weight:800;font-size:clamp(20px,2.3cqi,26px);line-height:1.1;letter-spacing:-.02em}
.aa-card p{color:var(--aa-soft);font-size:14.5px}
.aa-bar{height:8px;border-radius:9px;background:var(--aa-line);overflow:hidden}
.aa-bar i{display:block;height:100%;border-radius:9px;background:var(--aa-blue);transform-origin:left;transition:transform 1.4s cubic-bezier(.2,.8,.2,1)}
.aa-more{display:grid;grid-template-rows:0fr;transition:grid-template-rows .5s cubic-bezier(.2,.8,.2,1)}
.aa-card[data-open="true"] .aa-more{grid-template-rows:1fr}
.aa-more>div{overflow:hidden}
.aa-more-in{display:flex;flex-direction:column;gap:14px;padding-top:6px}
.aa-card-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:4px}
.aa-toggle{display:inline-flex;align-items:center;gap:8px;font-family:var(--aa-display);font-weight:800;font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:var(--aa-blue)}
.aa-toggle svg{transition:transform .4s cubic-bezier(.2,.8,.2,1)}
.aa-toggle[aria-expanded="true"] svg{transform:rotate(45deg)}

.aa-card-top[data-soon]{height:112px}
.aa-card-shot{position:absolute;right:22px;top:20px;width:clamp(150px,18cqi,214px);height:calc(100% + 10px);object-fit:cover;border-radius:22px;border:6px solid #0b0c16;transition:transform .5s cubic-bezier(.2,.8,.2,1)}
.aa-card:hover .aa-card-shot{transform:translateY(-6px)}

/* nights */
.aa-nights{display:grid;gap:clamp(18px,3cqi,28px);margin-top:clamp(24px,4cqi,44px)}
@container (min-width:900px){.aa-nights{grid-template-columns:minmax(300px,.8fr) 1.4fr;align-items:start}}
.aa-sky{position:relative;display:flex;flex-direction:column;align-items:center;gap:16px;padding:24px 22px 22px;border-radius:26px;background:var(--aa-card);border:1.5px solid var(--aa-line);overflow:hidden}
.aa-sky h3{font-family:var(--aa-display);font-weight:800;font-size:26px;letter-spacing:-.02em;line-height:1}
.aa-sky-row{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%}
.aa-events{display:flex;flex-direction:column;border-top:1.5px solid var(--aa-ink)}
.aa-event{display:grid;grid-template-columns:auto 1fr;gap:6px 16px;align-items:center;padding:16px 0;border-bottom:1px solid var(--aa-line-strong);animation:aa-rise .5s cubic-bezier(.2,.8,.2,1) both}
.aa-date{display:flex;flex-direction:column;align-items:center;justify-content:center;width:64px;height:68px;border-radius:16px;background:var(--aa-blue);color:var(--aa-paper);font-family:var(--aa-display);font-weight:800;line-height:1}
.aa-date b{font-size:26px;letter-spacing:-.03em}
.aa-date span{font-size:10px;letter-spacing:.08em;margin-top:4px}
.aa-event h3{font-family:var(--aa-display);font-weight:800;font-size:18px;line-height:1.15;letter-spacing:-.01em}

.aa-sky .aa-q{align-self:stretch;min-height:2.3em;font-size:clamp(26px,2.9cqi,34px);line-height:1.12}
.aa-answers{display:grid;gap:10px;width:100%}
.aa-answer{display:flex;align-items:center;justify-content:space-between;min-height:54px;padding:10px 20px;border-radius:999px;border:2px solid var(--aa-blue);background:var(--aa-paper);font-family:var(--aa-display);font-weight:800;font-size:16px;transition:background-color .2s,color .2s}
.aa-answer:not([data-r]):hover,.aa-answer[data-r="right"]{background:var(--aa-blue);color:var(--aa-paper)}
.aa-answer[data-r="wrong"]{border-color:var(--aa-ink);text-decoration:line-through}
.aa-answer[data-r="off"]{border-color:var(--aa-line-strong)}
.aa-verdict{align-self:stretch;min-height:4.5em;color:var(--aa-soft)}
.aa-step-text{margin-top:4px;color:var(--aa-soft)}
.aa-rules-h{max-width:18ch;margin-top:clamp(56px,8cqi,110px)}
.aa-rules{display:grid;gap:26px 36px;margin-top:clamp(24px,4cqi,44px);padding-top:26px;border-top:1.5px solid var(--aa-ink)}
.aa-rules dt{font-family:var(--aa-display);font-weight:800;font-size:18px;line-height:1.2}
.aa-rules dd{margin-top:6px;color:var(--aa-soft)}
@container (min-width:620px){.aa-rules{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container (min-width:900px){.aa-rules{grid-template-columns:repeat(3,minmax(0,1fr))}}

/* join */
.aa-join{display:grid;gap:clamp(28px,5cqi,64px);margin-top:clamp(24px,4cqi,44px)}
@container (min-width:900px){.aa-join{grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);align-items:center}}
.aa-tiers{display:grid;gap:10px}
@container (min-width:620px){.aa-tiers{grid-template-columns:repeat(3,minmax(0,1fr))}}
.aa-tier{position:relative;display:flex;flex-direction:column;gap:8px;padding:16px;border-radius:18px;border:1.5px solid var(--aa-line-strong);background:var(--aa-paper);transition:border-color .25s,background-color .25s,transform .3s cubic-bezier(.2,.8,.2,1)}
.aa-tier:hover{border-color:var(--aa-blue);transform:translateY(-2px)}
.aa-tier[aria-checked="true"]{border-color:var(--aa-blue);background:color-mix(in srgb,var(--aa-blue) 8%,var(--aa-paper));box-shadow:inset 0 0 0 1px var(--aa-blue)}
.aa-tier-name{display:flex;align-items:center;justify-content:space-between;font-family:var(--aa-display);font-weight:800;font-size:15px;text-transform:uppercase;letter-spacing:.02em}
.aa-radio{width:18px;height:18px;border-radius:99px;border:2px solid var(--aa-line-strong);display:grid;place-items:center}
.aa-tier[aria-checked="true"] .aa-radio{border-color:var(--aa-blue)}
.aa-tier[aria-checked="true"] .aa-radio::after{content:"";width:8px;height:8px;border-radius:9px;background:var(--aa-blue)}
.aa-tier ul{display:flex;flex-direction:column;gap:4px;font-size:13px;color:var(--aa-soft)}
.aa-tier li{display:flex;gap:7px;align-items:flex-start}
.aa-tier li svg{margin-top:4px;color:var(--aa-blue)}
.aa-form{display:grid;gap:10px;margin-top:18px}
@container (min-width:620px){.aa-form{grid-template-columns:1fr auto}}
.aa-field{height:50px;padding:0 18px;border-radius:999px;border:1.5px solid var(--aa-line-strong);background:var(--aa-paper);outline:none;transition:border-color .2s,box-shadow .2s}
.aa-field::placeholder{color:var(--aa-muted)}
.aa-field:focus{border-color:var(--aa-blue);box-shadow:0 0 0 4px var(--aa-line)}
.aa-field[aria-invalid="true"]{border-color:#e5484d}
.aa-msg{min-height:22px;margin-top:10px;font-size:13.5px;color:var(--aa-muted)}
.aa-card-wrap{perspective:1100px;display:flex;flex-direction:column;align-items:center;gap:14px}
.aa-member{position:relative;width:min(100%,460px);aspect-ratio:1.586;border-radius:24px;overflow:hidden;color:#ffffff;transform:rotateX(var(--ry,0deg)) rotateY(var(--rx,0deg));transform-style:preserve-3d;transition:transform .5s cubic-bezier(.2,.8,.2,1),box-shadow .5s;box-shadow:0 34px 70px -34px rgba(8,14,80,.7);cursor:grab}
.aa-member-bg{position:absolute;inset:0;transition:opacity .5s}
.aa-member-rib{position:absolute;left:-12%;top:38%;width:130%;height:19%;background:var(--aa-ink);color:var(--aa-paper);transform:rotate(-14deg);display:flex;align-items:center;overflow:hidden}
.aa-member-rib .aa-marq-item{font-size:clamp(13px,2.4cqi,19px)}
.aa-member-rib .aa-logo{width:22px}
.aa-member-in{position:absolute;inset:0;background:linear-gradient(to top,rgba(4,6,40,.38),transparent 42%);display:flex;flex-direction:column;justify-content:space-between;padding:clamp(14px,2.4cqi,22px)}
.aa-member-top{display:flex;align-items:flex-start;justify-content:space-between}
.aa-member-top .aa-title{font-size:clamp(15px,2.2cqi,22px)}
.aa-member-top .aa-logo{width:clamp(34px,5cqi,52px);height:auto;color:#ffffff}
.aa-member-bottom{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;font-family:var(--aa-display);font-weight:800;text-transform:uppercase}
.aa-member-name{font-size:clamp(17px,2.8cqi,26px);line-height:1;letter-spacing:-.01em;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-shadow:0 2px 14px rgba(0,0,0,.18)}
.aa-member-bottom small{display:block;font-size:10px;letter-spacing:.08em;opacity:.85;margin-bottom:4px}
.aa-member-no{text-align:right;font-size:clamp(14px,2cqi,18px)}
.aa-member-shine{position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.28) 46%,transparent 60%);background-size:250% 100%;background-position:var(--sx,100%) 0;mix-blend-mode:soft-light;pointer-events:none;transition:background-position .5s}

/* footer */
.aa-foot-band{position:relative;height:clamp(120px,16cqi,200px);color:#ffffff;overflow:hidden;margin-top:clamp(40px,7cqi,90px)}
.aa-foot-band .aa-title{position:absolute;left:clamp(16px,3cqi,40px);top:50%;transform:translateY(-58%);font-size:clamp(18px,3.8cqi,48px);z-index:1;pointer-events:none}
.aa-foot-band .aa-band-tag{top:auto;bottom:clamp(14px,2.4cqi,26px)}
.aa-foot{display:flex;flex-direction:column;align-items:center;gap:14px;padding:clamp(18px,3cqi,30px) 0 clamp(24px,4cqi,40px);text-align:center}
.aa-tagline{font-family:var(--aa-display);font-weight:800;font-size:clamp(15px,2.2cqi,26px);letter-spacing:.01em;color:var(--aa-blue);white-space:pre-wrap}
.aa-foot-links{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 18px}
.aa-foot-links :is(a,button){font-family:var(--aa-display);font-weight:700;font-size:12.5px;letter-spacing:.03em;text-transform:uppercase;color:var(--aa-soft);transition:color .2s}
.aa-foot-links :is(a,button):hover{color:var(--aa-blue)}
.aa-foot-end{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px 16px;color:var(--aa-muted)}

@keyframes aa-spin{to{transform:rotate(360deg)}}
@keyframes aa-marq{to{transform:translateX(-50%)}}
@keyframes aa-blink{0%,100%{opacity:1}50%{opacity:.25}}
@keyframes aa-drop{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}
@keyframes aa-rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes aa-print{0%{transform:translateY(16px) scale(.96);filter:brightness(1.6)}100%{transform:none;filter:none}}

@media (prefers-reduced-motion:reduce){
.aa-root,.aa-root :where(*){scroll-behavior:auto}
.aa-reveal{opacity:1;transform:none;transition:none}
.aa-marq,.aa-orbit-spin,.aa-pop-dot,.aa-chip i,.aa-event,.aa-printed,.aa-mobile{animation:none}
.aa-logo-arrow,.aa-logo-spin,.aa-rib,.aa-card,.aa-card-fill,.aa-member,.aa-ast,.aa-bar i,.aa-more{transition:none}
}
`
