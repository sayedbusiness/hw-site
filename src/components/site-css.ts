/** Site styles shared by the landing page and item pages. Every color is a light/dark variable. */
export const SITE_CSS = `
.qf{
 --bg:light-dark(#ffffff,#0d1420);--surface:light-dark(#ffffff,#111a28);--ink:light-dark(#15203b,#e9eefb);--mut:light-dark(#4b5978,#a9b4cf);
 --grn:light-dark(#1f7a44,#6fd897);--grn-hover:light-dark(#1a6a3b,#8ae4ab);--grn-deep:light-dark(#145430,#3c9c64);--on-grn:light-dark(#ffffff,#0b1a12);
 --grnbg:light-dark(#e9f7ee,#13281c);--grn-line:light-dark(#bfe3cc,#245c3d);
 --card:light-dark(#f5f8f6,#141d2a);--line:light-dark(#d6e0da,#273447);--line-strong:light-dark(#b9c8bf,#3a4a62);
 --red:light-dark(#c4203a,#ff7d8f);--redbg:light-dark(#fff1f3,#2a1520);--hl:light-dark(#fff0a0,#5c4f12);--hl-ink:light-dark(#5c4f12,#fff0a0);
 --test-bg:light-dark(#e6ebf6,#1d2a44);--grid:light-dark(rgba(31,122,68,.07),rgba(111,216,151,.05));
 --header-bg:light-dark(rgba(255,255,255,.86),rgba(13,20,32,.8));--footer-bg:light-dark(rgba(255,255,255,.9),rgba(13,20,32,.9));
 --backdrop:light-dark(rgba(21,32,59,.42),rgba(3,6,12,.62));
 --band:light-dark(#1f7a44,#123826);--band-ink:light-dark(#ffffff,#e9eefb);--band-line:light-dark(#1f7a44,#245c3d);
 --band-btn:light-dark(#ffffff,#6fd897);--band-btn-ink:light-dark(#1f7a44,#0b1a12);--band-btn-hover:light-dark(#e9f7ee,#8ae4ab);
 --shadow:0 1px 2px light-dark(rgba(21,32,59,.05),rgba(0,0,0,.35)),0 8px 24px light-dark(rgba(21,32,59,.07),rgba(0,0,0,.35));
 --shadow-lift:0 4px 8px light-dark(rgba(21,32,59,.06),rgba(0,0,0,.4)),0 18px 40px light-dark(rgba(21,32,59,.13),rgba(0,0,0,.5));
 --ease:cubic-bezier(.2,.8,.2,1);
 font-family:'Lexend',system-ui,sans-serif;color:var(--ink);min-height:100vh;background-color:var(--bg);
 background-image:linear-gradient(var(--grid) 1px,transparent 1px),linear-gradient(90deg,var(--grid) 1px,transparent 1px);
 background-size:24px 24px;line-height:1.5;-webkit-font-smoothing:antialiased;overflow-x:clip}
.qf *{box-sizing:border-box}
.qf h1,.qf h2,.qf h3,.qf h4,.qf p{margin:0}
.qf a{color:inherit}
.qf :focus-visible{outline:3px solid var(--grn);outline-offset:3px;border-radius:10px}
.qf-wrap{max-width:1160px;margin:0 auto;padding:0 20px}
.qf-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.qf-skip{position:absolute;left:-9999px;top:8px;background:var(--ink);color:var(--bg)!important;padding:8px 14px;border-radius:10px;z-index:100}
.qf-skip:focus{left:12px}
.qf-hl{background:linear-gradient(transparent 12%,var(--hl) 12%,var(--hl) 88%,transparent 88%);padding:0 .12em;border-radius:3px;-webkit-box-decoration-break:clone;box-decoration-break:clone}

.qf-header{position:sticky;top:0;z-index:20}
.qf-header::before{content:"";position:absolute;inset:0;z-index:-1;background:var(--header-bg);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid var(--line);opacity:.6;transition:opacity .3s}
.qf-header::after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;box-shadow:0 6px 24px light-dark(rgba(21,32,59,.1),rgba(0,0,0,.45));opacity:0;transition:opacity .3s}
.qf-header.is-scrolled::before,.qf-header.is-scrolled::after{opacity:1}
.qf-header-row{display:flex;align-items:center;gap:20px;height:68px}
.qf-header-actions{display:flex;align-items:center;gap:10px;margin-left:auto}
.qf-nav+.qf-header-actions{margin-left:0}
.qf-logo{display:inline-flex;align-items:center;gap:10px;font-weight:800;font-size:20px;text-decoration:none;letter-spacing:-.01em;color:var(--ink);white-space:nowrap}
.qf-logo-sm{font-size:16px}
.qf-logo-img{display:block;width:36px;height:36px;border-radius:10px;box-shadow:0 0 0 1px var(--line);flex:none}
.qf-logo-img-sm{width:28px;height:28px;border-radius:8px}
.qf-nav{display:flex;gap:24px;margin-left:auto}
.qf-nav a{text-decoration:none;color:var(--mut);font-weight:500;font-size:15px;transition:color .15s;white-space:nowrap}
.qf-nav a:hover{color:var(--ink)}

.qf-account{display:flex;align-items:center;gap:10px}
.qf-account-user{display:inline-flex;align-items:center;gap:8px;font-weight:600;font-size:14px;max-width:180px}
.qf-account-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.qf-owner-badge{flex:none;display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:600;letter-spacing:.02em;text-transform:uppercase;background:var(--grnbg);color:var(--grn);border:1px solid var(--grn-line)}
.qf-avatar{flex:none;display:block;width:32px;height:32px;border-radius:50%;object-fit:cover;box-shadow:0 0 0 2px var(--surface),0 0 0 3.5px var(--grn-line)}
.qf-avatar-initial{display:grid;place-items:center;background:var(--grnbg);color:var(--grn);font-weight:800;font-size:14px}
.qf-signout-form{margin:0;display:flex}
.qf-signout{font:inherit;font-size:13px;font-weight:500;color:var(--mut);background:none;border:0;padding:6px 4px;cursor:pointer;text-decoration:underline;text-underline-offset:3px;white-space:nowrap}
.qf-signout:hover{color:var(--ink)}

.qf-theme{position:relative;display:grid;place-items:center;width:40px;height:40px;flex:none;padding:0;border-radius:11px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);cursor:pointer;transition:border-color .15s,transform .15s}
.qf-theme:hover{border-color:var(--grn)}
.qf-theme:active{transform:scale(.94)}
.qf-theme svg{position:absolute;width:20px;height:20px;transition:transform .5s var(--ease),opacity .3s}
.qf-moon{opacity:0;transform:rotate(-90deg) scale(.4)}
:root[data-theme=dark] .qf-sun{opacity:0;transform:rotate(90deg) scale(.4)}
:root[data-theme=dark] .qf-moon{opacity:1;transform:none}

.qf-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;font:inherit;font-weight:600;font-size:16px;padding:13px 22px;border-radius:12px;border:2px solid transparent;text-decoration:none;cursor:pointer;white-space:nowrap;transition:transform .2s var(--ease),background-color .15s,border-color .15s,color .15s,opacity .15s}
.qf-btn:active{transform:translateY(1px)}
.qf-btn:disabled{opacity:.6;cursor:progress}
.qf-btn-sm{padding:9px 16px;font-size:15px;border-radius:10px}
.qf-btn-block{width:100%}
.qf-btn-primary{background:var(--grn);color:var(--on-grn)!important;box-shadow:0 2px 0 var(--grn-deep)}
.qf-btn-primary:hover:not(:disabled){background:var(--grn-hover)}
.qf-btn-ink{background:var(--ink);color:var(--bg)!important}
.qf-btn-ink:hover{opacity:.9}
.qf-btn-ghost{background:var(--surface);color:var(--ink);border-color:var(--line)}
.qf-btn-ghost:hover:not(:disabled){border-color:var(--grn);color:var(--grn)}
.qf-btn-light{background:var(--band-btn);color:var(--band-btn-ink)!important}
.qf-btn-light:hover{background:var(--band-btn-hover)}
.qf-btn-outline-light{background:transparent;color:var(--band-ink)!important;border-color:color-mix(in srgb,var(--band-ink) 50%,transparent)}
.qf-btn-outline-light:hover{border-color:var(--band-ink)}
.qf-btn-lift:hover:not(:disabled){transform:translateY(-3px)}
.qf-btn-lift:active{transform:translateY(0)}
.qf-arrow{transition:transform .25s var(--ease)}
.qf-btn:hover .qf-arrow,.qf-btn:focus-visible .qf-arrow{transform:translateX(4px)}
.qf-link-btn{font:inherit;font-size:inherit;font-weight:600;color:var(--grn);background:none;border:0;padding:0;cursor:pointer;text-decoration:underline;text-underline-offset:3px}
.qf-link-btn:disabled{opacity:.6;cursor:progress}

.qf-panel{background:var(--card);border:1px solid var(--line);border-radius:16px;box-shadow:var(--shadow)}
.qf-eyebrow{color:var(--grn);font-weight:600;font-size:14px;margin-bottom:10px!important}

.qf-hero-shell{position:relative;overflow:hidden}
.qf-decor{position:absolute;inset:0;pointer-events:none;z-index:0}
.qf-ring,.qf-chip{position:absolute;animation:qf-float 10s ease-in-out infinite;will-change:transform}
.qf-ring{border-radius:50%;border:2px solid var(--grn);opacity:.28}
.qf-ring-fill{background:var(--grn);opacity:.22;border:0}
.qf-chip{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--surface);border:1.5px solid var(--line);color:var(--mut);font-weight:600;font-size:14px;box-shadow:var(--shadow);opacity:.85}
.qf-chip-ok{background:var(--grn);border-color:var(--grn);color:var(--on-grn)}
.qf-chip-bad{border-color:var(--red);color:var(--red)}
@keyframes qf-float{0%,100%{transform:translate3d(0,0,0) rotate(0)}33%{transform:translate3d(6px,-14px,0) rotate(6deg)}66%{transform:translate3d(-5px,-6px,0) rotate(-4deg)}}

.qf-hero{position:relative;z-index:1;display:grid;grid-template-columns:1.15fr .85fr;gap:48px;align-items:center;padding-top:72px;padding-bottom:56px}
.qf-headline{font-size:clamp(34px,5vw,56px);line-height:1.08;font-weight:800;letter-spacing:-.02em}
.qf-word{display:inline-block;animation:qf-up .7s var(--d,0ms) var(--ease) both}
.qf-hl-in{animation:qf-fade .5s var(--d,0ms) ease-out both}
.qf-up{animation:qf-up .75s var(--d,0ms) var(--ease) both}
@keyframes qf-up{from{opacity:0;transform:translate3d(0,18px,0)}}
@keyframes qf-fade{from{opacity:0}}
.qf-lead{margin-top:20px!important;font-size:18px;color:var(--mut);max-width:560px}
.qf-hero-ctas{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}
.qf-hero-card{padding:22px;background:var(--surface);transform:rotate(1deg)}
.qf-mini-head{display:flex;justify-content:space-between;align-items:center;gap:10px}
.qf-mini-score{font-weight:600;color:var(--grn);font-size:14px}
.qf-mini-q{font-weight:600;font-size:18px;margin-top:16px!important}
.qf-mini-opts{list-style:none;padding:0;margin:14px 0 0;display:grid;gap:8px}
.qf-mini-opts li{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;border:1.5px solid var(--line);border-radius:10px;font-size:15px;background:var(--card)}
.qf-mini-opts .qf-mini-right{border-color:var(--grn);background:var(--grnbg);color:var(--grn);font-weight:600}
.qf-mini-exp{margin-top:14px!important;font-size:14px;color:var(--mut);border-left:3px solid var(--red);padding-left:12px}
.qf-mini-exp strong{color:var(--red)}

.qf-benefits{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;padding-bottom:24px}
.qf-benefit{display:flex;gap:14px;align-items:flex-start;padding:18px;background:color-mix(in srgb,var(--surface) 90%,transparent);border:1px solid var(--line);border-radius:16px}
.qf-benefit-icon{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:10px;background:var(--grnbg);color:var(--grn)}
.qf-benefit h3{font-size:16px;font-weight:600}
.qf-benefit p{font-size:14px;color:var(--mut);margin-top:4px!important}

.qf-stats{display:grid;grid-template-columns:repeat(3,1fr);margin-top:28px;border:1px solid var(--line);border-radius:16px;background:var(--surface);box-shadow:var(--shadow);overflow:hidden}
.qf-stat{display:flex;flex-direction:column;align-items:center;text-align:center;padding:22px 12px}
.qf-stat+.qf-stat{border-left:1px dashed var(--line)}
.qf-stat-num{font-size:clamp(32px,4.4vw,46px);font-weight:800;line-height:1;color:var(--grn);font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.qf-stat-label{margin-top:8px;font-size:14px;color:var(--mut);font-weight:500}

.qf-section{padding-top:80px;scroll-margin-top:68px}
.qf-section-head{max-width:680px;margin-bottom:32px}
.qf-section-head h2{font-size:clamp(28px,3.6vw,40px);font-weight:800;line-height:1.15;letter-spacing:-.015em}
.qf-sub{margin-top:12px!important;color:var(--mut);font-size:17px}

.qf-codes-section{scroll-margin-top:90px;outline:none}
.qf-codes-card{display:flex;gap:20px;align-items:flex-start;padding:26px;background:var(--surface)}
.qf-codes-body{flex:1;display:grid;gap:12px;justify-items:start}
.qf-codes-body h2{font-size:24px;font-weight:800;letter-spacing:-.01em}
.qf-codes-body > p{color:var(--mut);font-size:15px;max-width:620px}
.qf-code-box{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:12px 12px 12px 18px;border:2px dashed var(--grn);border-radius:14px;background:var(--grnbg);animation:qf-pop .45s var(--ease)}
.qf-code-box.is-spent{border-color:var(--line-strong);background:var(--card);opacity:.75}
.qf-code-box.is-spent .qf-code{text-decoration:line-through;text-decoration-thickness:2px}
.qf-code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:clamp(20px,3vw,26px);font-weight:700;letter-spacing:.08em;color:var(--ink)}
.qf-uses{display:flex;align-items:center;gap:8px;font-size:15px;color:var(--mut);margin:0}
.qf-uses strong{color:var(--ink)}
.qf-use-dots{display:inline-flex;gap:5px}
.qf-dot{width:12px;height:12px;border-radius:50%;border:2px solid var(--line-strong)}
.qf-dot.is-left{background:var(--grn);border-color:var(--grn)}

.qf-subject{margin-top:36px}
.qf-subject-title{font-size:20px;font-weight:600;display:flex;align-items:center;gap:12px;margin-bottom:14px!important}
.qf-subject-title::after{content:"";flex:1;height:1px;background:var(--line)}
.qf-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.qf-cell{display:flex}

.qf-card{position:relative;display:flex;flex-direction:column;gap:10px;text-align:left;font:inherit;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:16px;padding:20px;box-shadow:var(--shadow);text-decoration:none;cursor:pointer;width:100%;
 transform:perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg)) translate3d(0,var(--lift,0px),0);transition:transform .25s var(--ease),box-shadow .25s,border-color .2s}
.qf-card:hover,.qf-card:focus-visible{--lift:-5px;box-shadow:var(--shadow-lift)}
.qf-card-open{background:var(--surface);border:2px solid var(--grn)}
.qf-card-locked > *:not(.qf-card-lock){opacity:.62;transition:opacity .2s}
.qf-card-locked:hover > *:not(.qf-card-lock){opacity:.82}
.qf-card-locked:hover{border-color:var(--line-strong)}
.qf-card-lock{position:absolute;right:16px;bottom:16px;color:var(--mut)}
.qf-card-lock svg{display:block;transform-origin:50% 20%}
.qf-card-locked:hover .qf-card-lock svg,.qf-card-locked:focus-visible .qf-card-lock svg{animation:qf-wiggle .6s ease-in-out}
@keyframes qf-wiggle{0%,100%{transform:rotate(0)}20%{transform:rotate(-14deg)}40%{transform:rotate(11deg)}60%{transform:rotate(-7deg)}80%{transform:rotate(3deg)}}
.qf-card-top{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}
.qf-badge{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600;padding:4px 10px;border-radius:999px;line-height:1.3}
.qf-badge-test{background:var(--test-bg);color:var(--ink)}
.qf-badge-guide{background:var(--hl);color:var(--hl-ink)}
.qf-badge-free{background:var(--grnbg);color:var(--grn);border:1px solid var(--grn-line)}
.qf-badge-locked{background:var(--surface);color:var(--mut);border:1px solid var(--line)}
.qf-card-title{font-size:18px;font-weight:600;line-height:1.3}
.qf-card-desc{font-size:14px;color:var(--mut);flex:1}
.qf-card-foot{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px;font-weight:500;color:var(--mut);padding-top:10px;border-top:1px dashed var(--line);padding-right:28px}
.qf-card-open .qf-card-foot{padding-right:0}
.qf-card-open .qf-card-cta{color:var(--grn);font-weight:600}

.qf-card-unlocked{isolation:isolate}
.qf-card-unlocked::after{content:"";position:absolute;inset:-3px;border-radius:18px;border:3px solid var(--grn);opacity:0;pointer-events:none}
.qf-just-unlocked{animation:qf-unlock-pop .7s var(--ease)}
.qf-just-unlocked::after{animation:qf-ring-out 1s ease-out}
.qf-burst{position:absolute;right:18px;top:16px;color:var(--grn);pointer-events:none;animation:qf-burst 1s var(--ease) forwards}
@keyframes qf-unlock-pop{0%{transform:scale(.96)}45%{transform:scale(1.035)}100%{transform:scale(1)}}
@keyframes qf-ring-out{0%{opacity:.9;transform:scale(.98)}100%{opacity:0;transform:scale(1.06)}}
@keyframes qf-burst{0%{opacity:1;transform:translate3d(0,0,0) rotate(0) scale(1)}100%{opacity:0;transform:translate3d(10px,-34px,0) rotate(24deg) scale(1.4)}}

.qf-unlock{margin-top:40px;display:flex;align-items:center;gap:20px;padding:24px;background:var(--surface);scroll-margin-top:88px}
.qf-unlock h3{font-size:20px;font-weight:600}
.qf-unlock p{color:var(--mut);font-size:15px;margin-top:4px!important}
.qf-unlock-btns{margin-left:auto;flex:none;display:flex;flex-direction:column;gap:10px}
.qf-unlock-price{color:var(--ink)!important}
.qf-unlock-price strong{color:var(--grn)}
.qf-unlock-icon{flex:none;display:grid;place-items:center;width:48px;height:48px;border-radius:12px;background:var(--grnbg);color:var(--grn)}

.qf-steps{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.qf-step{padding:24px}
.qf-step-num{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:var(--ink);color:var(--bg);font-weight:800;font-size:18px;margin-bottom:16px}
.qf-step h3{font-size:19px;font-weight:600}
.qf-step p{color:var(--mut);font-size:15px;margin-top:6px!important}

.qf-cta-band{position:relative;overflow:hidden;display:flex;align-items:center;justify-content:space-between;gap:28px;flex-wrap:wrap;background:var(--band);color:var(--band-ink);border:1px solid var(--band-line);border-radius:16px;padding:40px;box-shadow:var(--shadow)}
.qf-cta-band::before{content:"";position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(rgba(255,255,255,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.07) 1px,transparent 1px);background-size:24px 24px}
.qf-cta-band > *{position:relative}
.qf-cta-band h2{font-size:clamp(24px,3vw,34px);font-weight:800;line-height:1.2}
.qf-cta-band p{opacity:.88;margin-top:8px!important}
.qf-cta-band .qf-hero-ctas{margin-top:0}
.qf-cta-band :focus-visible{outline-color:var(--band-ink)}

.qf-footer{margin-top:80px;border-top:1px solid var(--line);background:var(--footer-bg)}
.qf-footer-row{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding-top:24px;padding-bottom:24px;color:var(--mut);font-size:14px}

.qf-backdrop{position:fixed;inset:0;z-index:50;background:var(--backdrop);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:grid;place-items:center;padding:20px;animation:qf-fade .2s ease-out;overflow-y:auto}
.qf-dialog{position:relative;width:100%;max-width:460px;background:var(--surface);color:var(--ink);border:1px solid var(--line);border-radius:16px;padding:28px;box-shadow:0 24px 64px light-dark(rgba(21,32,59,.3),rgba(0,0,0,.6));text-align:center;animation:qf-pop .32s var(--ease)}
.qf-dialog-wide{max-width:560px}
.qf-dialog-x{position:absolute;top:12px;right:12px;display:grid;place-items:center;width:36px;height:36px;border-radius:10px;border:1px solid transparent;background:none;color:var(--mut);cursor:pointer;font-size:22px;line-height:1}
.qf-dialog-x:hover{border-color:var(--line);color:var(--ink)}
.qf-dialog-icon{display:inline-grid;place-items:center;width:56px;height:56px;border-radius:14px;background:var(--grnbg);color:var(--grn);margin-bottom:14px}
.qf-dialog h2{font-size:24px;font-weight:800}
.qf-dialog > p{margin-top:10px!important;color:var(--mut);font-size:15px}
.qf-dialog p strong{color:var(--ink)}
.qf-dialog-actions{display:grid;gap:10px;margin-top:22px}
@keyframes qf-pop{from{opacity:0;transform:translate3d(0,12px,0) scale(.92)}}

.qf-unlock-actions{display:grid;gap:14px;margin-top:20px;text-align:left}
.qf-option{display:grid;gap:10px;padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--card)}
.qf-option-title{display:flex;align-items:center;gap:8px;font-size:15px;font-weight:600;color:var(--ink)}
.qf-option-title svg{color:var(--grn)}
.qf-label{font-size:13px;font-weight:600;color:var(--mut);display:block;margin-bottom:6px}
.qf-redeem{display:grid}
.qf-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.qf-input{flex:1 1 180px;min-width:0;font:inherit;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:17px;letter-spacing:.06em;font-weight:600;color:var(--ink);background:var(--surface);border:1.5px solid var(--line);border-radius:12px;padding:12px 14px;transition:border-color .15s}
.qf-input::placeholder{color:var(--mut);opacity:.6}
.qf-input:focus{outline:none;border-color:var(--grn)}
.qf-input:focus-visible{outline:3px solid color-mix(in srgb,var(--grn) 40%,transparent);outline-offset:1px}
.qf-input[aria-invalid=true]{border-color:var(--red)}
.qf-fine{font-size:13px;color:var(--mut);line-height:1.5}
.qf-fine strong{color:var(--ink)}
.qf-or{display:flex;align-items:center;gap:12px;color:var(--mut);font-size:13px;font-weight:500}
.qf-or::before,.qf-or::after{content:"";flex:1;height:1px;background:var(--line)}
.qf-alert{margin:0;padding:12px 14px;border-radius:12px;background:var(--redbg);border:1px solid color-mix(in srgb,var(--red) 40%,transparent);color:var(--ink);font-size:14px;animation:qf-up .3s var(--ease)}
.qf-notice{padding:10px 12px;border-radius:10px;background:var(--hl);color:var(--hl-ink)}
.qf-success{display:grid;justify-items:center;gap:10px;margin-top:18px;text-align:center}
.qf-success h3{font-size:22px;font-weight:800}
.qf-success p{color:var(--mut);font-size:15px;max-width:380px}
.qf-success-icon{display:grid;place-items:center;width:64px;height:64px;border-radius:50%;background:var(--grn);color:var(--on-grn);animation:qf-check-pop .6s var(--ease)}
@keyframes qf-check-pop{0%{opacity:0;transform:scale(.4) rotate(-20deg)}60%{opacity:1;transform:scale(1.12) rotate(4deg)}100%{transform:scale(1)}}
.qf-spinner{width:44px;height:44px;border-radius:50%;border:4px solid var(--grnbg);border-top-color:var(--grn);animation:qf-spin .9s linear infinite}
@keyframes qf-spin{to{transform:rotate(360deg)}}
.qf-checkout-title{font-size:15px;color:var(--mut)}
.qf-checkout{min-height:420px;border-radius:12px}
.qf-checkout-frame{width:100%}
.qf-checkout-loading{display:grid;place-items:center;min-height:360px;color:var(--mut);font-size:14px;border:1px dashed var(--line);border-radius:12px}

.qf-item{padding-top:56px}
.qf-back{display:inline-flex;align-items:center;gap:6px;font-size:14px;font-weight:500;color:var(--mut);text-decoration:none}
.qf-back:hover{color:var(--ink)}
.qf-item-head{display:grid;gap:12px;margin-top:20px;max-width:760px}
.qf-item-head h1{font-size:clamp(32px,4.6vw,48px);font-weight:800;line-height:1.1;letter-spacing:-.02em}
.qf-item-head p{color:var(--mut);font-size:18px}
.qf-item-meta{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.qf-item-body{display:grid;grid-template-columns:1.4fr 1fr;gap:20px;margin-top:32px;align-items:start}
.qf-item-panel{padding:26px;background:var(--surface)}
.qf-item-panel h2{font-size:20px;font-weight:700;margin-bottom:12px!important}
.qf-outline{list-style:none;padding:0;margin:0;display:grid;gap:10px}
.qf-outline li{display:flex;gap:10px;align-items:flex-start;padding:12px 14px;border-radius:12px;background:var(--card);border:1px solid var(--line);font-size:15px}
.qf-outline li svg{flex:none;color:var(--grn);margin-top:1px}
.qf-soon-note{display:flex;gap:12px;align-items:flex-start;padding:16px;border-radius:14px;background:var(--hl);color:var(--hl-ink);font-size:15px;font-weight:500}
.qf-locked-panel{padding:28px;text-align:center;max-width:560px}
.qf-locked-panel h2{font-size:24px;font-weight:800}
.qf-locked-panel > p{color:var(--mut);margin-top:8px!important}


@media (max-width:960px){
 .qf-hero{grid-template-columns:1fr;gap:36px;padding-top:48px}
 .qf-hero-card-wrap{max-width:480px}
 .qf-hero-card{transform:none}
 .qf-benefits{grid-template-columns:repeat(2,1fr)}
 .qf-grid{grid-template-columns:repeat(2,1fr)}
 .qf-item-body{grid-template-columns:1fr}
 .qf-nav{display:none}
 .qf-header-actions{margin-left:auto!important}
}
@media (max-width:640px){
 .qf-header-row{gap:10px}
 .qf-header-actions{gap:8px}
 .qf-benefits,.qf-grid,.qf-steps{grid-template-columns:1fr}
 .qf-stats{grid-template-columns:repeat(3,1fr)}
 .qf-stat{padding:18px 6px}
 .qf-stat-label{font-size:12px}
 .qf-unlock{flex-direction:column;align-items:flex-start}
 .qf-unlock-btns{margin-left:0;width:100%}
 .qf-unlock-btns .qf-btn{width:100%}
 .qf-codes-card{flex-direction:column;padding:20px}
 .qf-cta-band{padding:28px 22px}
 .qf-hero-ctas .qf-btn{flex:1 1 100%}
 .qf-section{padding-top:60px}
 .qf-hide-sm{display:none}
 .qf-logo{font-size:17px;gap:8px}
 .qf-header .qf-signed-in .qf-logo-text{display:none}
 .qf-dialog{padding:22px 18px}
 .qf-btn-sm{padding:8px 12px}
}
@media (prefers-reduced-motion:reduce){
 .qf *,.qf *::before,.qf *::after{animation:none!important;transition:none!important}
 .qf-card,.qf-card:hover,.qf-btn-lift:hover,.qf-btn:hover .qf-arrow{transform:none}
 .qf-burst{display:none}
}

.qf-kicker{color:var(--mut);font-size:15px;margin-bottom:14px!important}
.qf-hero .qf-headline{font-size:clamp(38px,6vw,68px);line-height:1.02;letter-spacing:-.03em;max-width:12ch}
.qf-finder{display:flex;gap:10px;margin-top:28px;max-width:600px;padding:8px;border:1.5px solid var(--line-strong);border-radius:16px;background:var(--surface);box-shadow:var(--shadow)}
.qf-finder:focus-within{border-color:var(--grn);box-shadow:0 0 0 4px color-mix(in srgb,var(--grn) 18%,transparent)}
.qf-finder input{flex:1;min-width:0;font:inherit;font-size:18px;color:var(--ink);background:transparent;border:0;outline:0;padding:10px 12px}
.qf-finder input::placeholder{color:var(--mut)}
.qf-finder .qf-btn{flex:none}
.qf-ready{display:flex;flex-wrap:wrap;align-items:baseline;gap:8px 12px;margin-top:18px;font-size:14px;color:var(--mut)}
.qf-ready ul{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0;margin:0}
.qf-ready a{display:inline-flex;align-items:baseline;gap:6px;padding:7px 12px;border:1px solid var(--line);border-radius:999px;color:var(--ink);text-decoration:none;background:var(--surface);transition:border-color .15s,background .15s}
.qf-ready a:hover{border-color:var(--grn);background:var(--grnbg)}
.qf-ready small{color:var(--grn);font-weight:600;font-size:12px}
.qf-hero .qf-lead{font-size:16px;margin-top:22px!important}.qf-hero .qf-lead a{color:var(--grn);font-weight:500}
.qf-steps{grid-template-columns:repeat(4,1fr)}
.qf-section-head h2{font-size:clamp(28px,3.4vw,40px);letter-spacing:-.02em}
@media (max-width:980px){.qf-steps{grid-template-columns:repeat(2,1fr)}}
@media (max-width:600px){.qf-steps{grid-template-columns:1fr}.qf-finder{flex-direction:column;padding:10px}.qf-finder .qf-btn{width:100%}}

.qf-goals{display:grid;gap:8px;padding-left:20px}.qf-goals li{line-height:1.6}
.qf-mix{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:14px 0 0}
.qf-mix div{padding:14px;border:1px solid var(--line);border-radius:12px;background:var(--card)}
.qf-mix dt{font-size:26px;font-weight:700;color:var(--ink);line-height:1.1}.qf-mix dd{margin:4px 0 0;font-size:13px;color:var(--mut);line-height:1.4}
@media (max-width:600px){.qf-mix{grid-template-columns:1fr}}
.qf-outline{counter-reset:sec}.qf-outline li::before{counter-increment:sec;content:counter(sec);flex:none;width:24px;height:24px;display:grid;place-items:center;border-radius:50%;background:var(--grnbg);color:var(--grn);font-size:12px;font-weight:700}

.qf-feature{display:grid;gap:4px;margin:4px 0 18px;padding:16px 18px;border-radius:14px;border:1px solid var(--grn-line);background:var(--grnbg);color:var(--ink);text-decoration:none;max-width:560px}
.qf-feature:hover,.qf-feature:focus-visible{border-color:var(--grn)}
.qf-feature-tag{font-size:13px;color:var(--grn);font-weight:600}
.qf-feature strong{font-size:20px;line-height:1.25}
.qf-feature span:not(.qf-feature-tag):not(.qf-feature-cta){font-size:14px;color:var(--mut);line-height:1.55}
.qf-feature-cta{display:inline-flex;align-items:center;gap:6px;margin-top:6px;font-weight:600;color:var(--grn);font-size:14px}
`
