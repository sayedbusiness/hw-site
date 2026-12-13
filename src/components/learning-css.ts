export const LEARNING_CSS = `
.learn{margin-top:32px}.learn ul{list-style:disc}.learn ol{list-style:decimal}.learn .graph-legend,.learn .pt-opts{list-style:none}.sg-section p,.sg-section li{line-height:1.75}.sg-section p+p{margin-top:14px}.sg-section ul,.sg-section ol{padding-left:24px}.learn a{color:var(--grn)}
.learn{font-size:16.5px}
.learn-tabs{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 22px}
.learn-tabs button{font:inherit;font-size:16px;font-weight:600;min-height:46px;padding:0 20px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:11px;cursor:pointer;display:inline-flex;align-items:center;gap:10px}
.learn-tabs button:hover{border-color:var(--grn)}
.learn-tabs button[aria-pressed=true]{background:var(--grn);color:var(--bg);border-color:var(--grn)}
.learn-tabs button span{font-size:13px;font-weight:500;opacity:.8}
.learn button:focus-visible,.learn a:focus-visible,.learn select:focus-visible{outline:3px solid var(--grn);outline-offset:2px}
.sg{display:grid;grid-template-columns:minmax(0,270px) minmax(0,1fr);gap:clamp(16px,3vw,32px);align-items:start}
.sg-toc{position:sticky;top:88px;max-height:calc(100vh - 110px);overflow:auto;display:grid;gap:6px;padding:20px!important}
.sg-toc h2{font-size:17px;margin:0 0 4px}
.sg-unit{margin:10px 0 2px;font-size:13px;font-weight:600;color:var(--grn)}
.sg-toc ol{margin:0;padding-left:1.6em;display:grid;gap:2px;font-size:14.5px;line-height:1.4}
.sg-toc li::marker{color:var(--mut);font-variant-numeric:tabular-nums}
.sg-toc a{color:var(--ink);text-decoration:none;display:block;padding:4px 0}
.sg-toc a:hover{color:var(--grn);text-decoration:underline;text-underline-offset:3px}
.sg-review-link{margin-top:8px;font-size:14.5px;font-weight:600}
.sg-go{margin-top:12px;font-size:15px!important;min-height:44px!important;white-space:normal}
.sg-print{font:inherit;font-size:13.5px;color:var(--mut);background:none;border:0;padding:6px 0;cursor:pointer;text-decoration:underline;text-underline-offset:3px;justify-self:start}
.sg-pick{display:grid;gap:6px;font-size:13px;color:var(--mut);margin-bottom:8px}
.sg-pick select{font:inherit;font-size:14px;min-height:40px;border-radius:10px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);padding:0 10px}
.sg-body{display:grid;grid-template-columns:minmax(0,1fr);gap:20px;max-width:820px}.sg-body>*,.sg>*{min-width:0}
.sg-body h2{font-size:clamp(22px,2.6vw,27px);line-height:1.2;margin:0 0 14px;letter-spacing:-.01em}
.sg-body h3{font-size:18px;margin:24px 0 10px}
.sg-intro h2{font-size:clamp(25px,3vw,32px)}
.sg-lede{color:var(--mut);margin:0 0 6px;max-width:62ch}
.sg-intro ul,.sg-remember{display:grid;gap:8px;padding-left:1.2em;margin:0}
.sg-fine{font-size:14px;color:var(--mut);margin:16px 0 0}
.sg-kicker{margin:0 0 4px;font-size:13.5px;font-weight:600;color:var(--grn);font-variant-numeric:tabular-nums}
.sg-section{scroll-margin-top:88px;line-height:1.7}
.sg-section>p,.sg-section .lx-list{max-width:66ch}
.sg-pitfalls{margin-top:24px;padding:14px 18px;border-radius:12px;background:var(--redbg);border:1px solid color-mix(in srgb,var(--red) 30%,transparent)}
.sg-pitfalls h3{margin:0 0 8px;color:var(--red);font-size:16px}
.sg-pitfalls ul{margin:0;padding-left:1.2em;display:grid;gap:6px}
.sg-review .pt-btn{margin-top:22px}
.sg-review .sg-remember li::marker{color:var(--grn)}
.sg-refs{font-size:14px;color:var(--mut);padding:0 6px}
.sg-refs h3{font-size:15px;color:var(--ink);margin:0 0 6px}
.sg-refs ul{margin:0 0 10px;padding-left:1.2em}
.sg-refs a{color:var(--mut)}
.learn-example{margin-top:24px;padding:20px 22px;background:var(--grnbg);border-left:3px solid var(--grn);border-radius:0 12px 12px 0}.learn-example h3{margin-top:0}
.learn-stimulus{font:inherit;line-height:1.7;white-space:pre-wrap;overflow-wrap:anywhere;background:var(--card);padding:16px 18px;border-left:3px solid var(--line-strong);border-radius:8px;margin:0 0 16px}
.learn-graph{margin:24px 0;padding:18px;background:var(--card);border:1px solid var(--line);border-radius:14px;overflow:hidden}.learn-graph figcaption{font-size:14px;line-height:1.6}.learn-graph figcaption strong{display:block;color:var(--grn);font-size:18px;margin-top:8px}.learn-graph svg{display:block;width:100%;height:auto;margin-top:12px}.learn-graph text{fill:var(--mut);font-size:12px}.learn-graph-controls{display:flex;flex-wrap:wrap;gap:14px;align-items:center}.learn-graph-controls label{display:grid;gap:6px;font-size:13px}.learn-graph input[type=range]{accent-color:var(--grn);max-width:140px}.learn-graph table{width:100%;border-collapse:collapse}.learn-graph td,.learn-graph th{padding:6px;border-bottom:1px solid var(--line);text-align:left}.learn-graph details{margin-top:15px;font-size:14px}
@media(max-width:860px){.sg{grid-template-columns:minmax(0,1fr)}.sg-toc{position:static;max-height:none}}
@media print{.qf-header,.qf-footer,.learn-tabs,.sg-toc,.learn-graph-controls,.learn-graph details,.sg-review .pt-btn{display:none!important}.sg{display:block}.sg-body{max-width:none;display:block}.sg-body>*{border:0!important;box-shadow:none!important;padding:10px 0!important;margin-bottom:14px}.learn-example,.learn-graph{break-inside:avoid}.qf{background:white;color:black}}

.qf{--graph-1:var(--grn);--graph-2:light-dark(#1d5fd1,#86b4ff);--graph-3:light-dark(#b45309,#f3a25a);--graph-4:light-dark(#a3268f,#e78fd8);--callout-tip:light-dark(#1d5fd1,#86b4ff);--callout-warn:light-dark(#b45309,#f3a25a)}
.learn-section>p,.learn-section>.lx-list,.learn-section>.lx-math{max-width:68ch}
.lx-list{display:grid;gap:8px}.lx-list li+li{margin-top:0}
.lx-math{margin:20px 0;overflow-x:auto;font-size:1.15em;text-align:center}
.learn math{font-size:1.06em}
.lx-callout{--tone:var(--grn);margin:22px 0;padding:16px 20px;border:1px solid color-mix(in srgb,var(--tone) 40%,var(--line));border-radius:10px;background:color-mix(in srgb,var(--tone) 7%,var(--surface))}
.lx-callout-tip{--tone:var(--callout-tip)}.lx-callout-warning{--tone:var(--callout-warn)}
.lx-callout-title{font-weight:600;font-size:14px;color:var(--tone);margin-bottom:6px}
.lx-example{margin:26px 0;padding:22px 24px;border:1px solid var(--grn-line);border-radius:12px;background:var(--grnbg)}
.lx-example-label{font-weight:600;color:var(--grn);font-size:14px}
.lx-example-prompt{font-weight:500;margin-top:8px}.lx-example ol{margin-top:12px}.lx-example-answer{margin-top:14px;padding-top:12px;border-top:1px solid var(--grn-line)}
.lx-table-wrap{margin:22px 0;overflow-x:auto;border:1px solid var(--line);border-radius:10px}
.lx-table{width:100%;border-collapse:collapse;font-size:15px;font-variant-numeric:tabular-nums}
.lx-table caption{caption-side:top;text-align:left;padding:12px 14px 0;color:var(--mut);font-size:14px}
.lx-table th,.lx-table td{padding:10px 14px;text-align:left;border-bottom:1px solid var(--line);vertical-align:top}
.lx-table thead th{background:var(--card);font-weight:600}.lx-table tbody tr:last-child>*{border-bottom:0}.lx-table tbody th{font-weight:500}
.lx-terms{display:grid;gap:12px;margin:18px 0}.lx-terms>div{padding:12px 16px;border:1px solid var(--line);border-radius:10px}.lx-terms dt{font-weight:600}.lx-terms dd{margin:4px 0 0;color:var(--mut);line-height:1.7}
.learn-summary ul{margin:14px 0 24px}
.learn-stimulus{margin:0 0 16px;padding:16px 18px;border:1px solid var(--line);background:var(--card);border-radius:10px;line-height:1.75;white-space:normal}
.learn-prompt{font-size:19px;line-height:1.5;margin:4px 0 18px}
.learn-choices label>span:last-child,.learn-choices label>span:not(.learn-letter){flex:1}
.graph{margin:24px 0;padding:18px 18px 12px;border:1px solid var(--line);border-radius:14px;background:var(--bg)}
.graph figcaption{font-weight:600;font-size:16px;margin-bottom:8px;line-height:1.4}
.graph-legend{display:flex;flex-wrap:wrap;gap:6px 18px;list-style:none;padding:0!important;margin:0 0 6px;font-size:14px;color:var(--mut)}.graph-legend li{display:flex;align-items:center;gap:8px;margin:0!important;line-height:1.4!important}
.graph-swatch{width:18px;height:4px;border-radius:2px;flex:none}
.graph svg{display:block;width:100%;height:auto}
.graph-grid{stroke:var(--line);stroke-width:1;opacity:.7}.graph-axis{stroke:var(--line-strong);stroke-width:1.5}
.graph-tick{fill:var(--mut);font-size:13px;font-variant-numeric:tabular-nums;font-family:inherit}.graph-axis-label{fill:var(--ink);font-size:14px;font-weight:500;font-family:inherit}
.graph-point{fill:var(--ink);stroke:var(--bg);stroke-width:2}.graph-point-label{fill:var(--ink);font-size:13px;font-weight:500;font-family:inherit;paint-order:stroke;stroke:var(--bg);stroke-width:4px}
.graph-controls{display:flex;flex-wrap:wrap;gap:12px 20px;margin-top:10px;align-items:end}
.graph-slider{display:grid;gap:4px;font-size:14px;flex:1 1 200px}.graph-slider input{width:100%;accent-color:var(--grn);min-height:28px}
.graph-slider output{font-variant-numeric:tabular-nums;font-weight:600}
.graph-reset{font:inherit;font-size:14px;min-height:36px;padding:0 14px;border-radius:9px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer}
@media (max-width:640px){.graph{padding:12px 10px 8px}.lx-example{padding:16px}.lx-table{font-size:14px}}
@media print{.graph-controls{display:none}}

`
