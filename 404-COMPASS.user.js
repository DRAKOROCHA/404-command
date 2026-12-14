// ==UserScript==
// @name            404 COMPASS
// @namespace       cmd404compass
// @version         1.1.1
// @description     404 COMPASS (aliança 404 · Fleet Not Found): calculadora de mudança de rumo da conta — Produção, Expedições, Frota. Compara rumos, rumo por planeta, plano passo a passo, valor da frota em MSU, antes e depois, previsão de artefactos. Complemento do 404 COMMAND (lê os dados dele; não clica nem troca nada).
// @author          404
// @license         MIT
// @updateURL       https://raw.githubusercontent.com/DRAKOROCHA/404-command/main/404-COMPASS.user.js
// @downloadURL     https://raw.githubusercontent.com/DRAKOROCHA/404-command/main/404-COMPASS.user.js
// @match           https://*.ogame.gameforge.com/game/*
// @grant           none
// @run-at          document-idle
// ==/UserScript==

(function ()
{
'use strict';

// =====================================================================================
// 404 COMPASS · calculadora de mudança de rumo (complemento do 404 COMMAND)
// Liga-se quando se quer decidir um rumo e desliga-se depois. O 404 COMMAND funciona
// sozinho; o COMPASS só lê o que ele já guarda:
//   • window.ogl (dados do 404): pesquisas de forma de vida por planeta (lfActive), raça,
//     filas (upgrades.lfResearch), produção base (prodModel), modelo de expedições
//     (trackerExpeModel), estatísticas por dia (db.stats: expedições, ataques, descobertas),
//     achado máximo (calcExpeditionMax), carga real (db.shipsCapacity), artefactos;
//   • localStorage dk_prodHist_<servidor> (produção por dia que o 404 guarda há 90 dias,
//     com o objetivo do dia desde o 404 2.0.33).
// O próprio COMPASS só guarda o registo das mudanças de rumo (localStorage cp404_<servidor>).
// SÓ LEITURA: não clica, não reinicia grupos, não escolhe pesquisas. O único botão que muda
// algo é «Seguir este rumo», que muda a opção 🎯 Evoluir para do 404 COMMAND.
// =====================================================================================

const VERSION = '1.1.1';
const T = {"11201":[5000,2500,500,1.3,1.3,1.3,1,"none",1000,1.2,"Intergalactic Envoys"],"11202":[7000,10000,5000,1.5,1.5,1.5,0.06,"all",2000,1.3,"High-Performance Extractors"],"11203":[15000,10000,5000,1.3,1.3,1.3,0.5,"none",2500,1.3,"Fusion Drives"],"11204":[20000,15000,7500,1.3,1.3,1.3,0.1,"none",3500,1.3,"Stealth Field Generator"],"11205":[25000,20000,10000,1.3,1.3,1.3,4,"none",4500,1.2,"Orbital Den"],"11206":[35000,25000,15000,1.5,1.5,1.5,0.1,"none",5000,1.3,"Research AI"],"11207":[70000,40000,20000,1.3,1.3,1.3,0.1,"none",8000,1.3,"High-Performance Terraformer"],"11208":[80000,50000,20000,1.5,1.5,1.5,0.06,"all",6000,1.3,"Enhanced Production Technologies"],"11209":[320000,240000,100000,1.5,1.5,1.5,0.3,"none",6500,1.4,"Light Fighter Mk II"],"11210":[320000,240000,100000,1.5,1.5,1.5,0.3,"none",7000,1.4,"Cruiser Mk II"],"11211":[120000,30000,25000,1.5,1.5,1.5,0.1,"none",7500,1.3,"Improved Lab Technology"],"11212":[100000,40000,30000,1.3,1.3,1.3,0.1,"none",10000,1.3,"Plasma Terraformer"],"11213":[200000,100000,100000,1.3,1.3,1.3,0.1,"none",8500,1.3,"Low-Temperature Drives"],"11214":[160000,120000,50000,1.5,1.5,1.5,0.3,"none",9000,1.4,"Bomber Mk II"],"11215":[160000,120000,50000,1.5,1.5,1.5,0.3,"none",9500,1.4,"Destroyer Mk II"],"11216":[320000,240000,100000,1.5,1.5,1.5,0.3,"none",10000,1.4,"Battlecruiser Mk II"],"11217":[300000,180000,120000,1.5,1.5,1.5,0.2,"none",11000,1.3,"Robot Assistants"],"11218":[500000,300000,200000,1.2,1.2,1.2,0.3,"none",13000,1.3,"Supercomputer"],"12201":[10000,6000,1000,1.5,1.5,1.5,0.25,"none",1000,1.3,"Volcanic Batteries"],"12202":[7500,12500,5000,1.5,1.5,1.5,0.08,"crystal",2000,1.3,"Acoustic Scanning"],"12203":[15000,10000,5000,1.5,1.5,1.5,0.08,"deut",2500,1.3,"High Energy Pump Systems"],"12204":[20000,15000,7500,1.3,1.3,1.3,0.4,"none",3500,1.4,"Cargo Hold Expansion (Civilian Ships)"],"12205":[25000,20000,10000,1.5,1.5,1.5,0.08,"all",4500,1.3,"Magma-Powered Production"],"12206":[50000,50000,20000,1.5,1.5,1.5,0.25,"none",5000,1.3,"Geothermal Power Plants"],"12207":[70000,40000,20000,1.5,1.5,1.5,0.08,"metal",5500,1.3,"Depth Sounding"],"12208":[160000,120000,50000,1.5,1.5,1.5,0.3,"none",6000,1.4,"Ion Crystal Enhancement (Heavy Fighter)"],"12209":[75000,55000,25000,1.5,1.5,1.5,0.15,"none",6500,1.3,"Improved Stellarator"],"12210":[85000,40000,35000,1.5,1.5,1.5,0.08,"metal",7000,1.3,"Hardened Diamond Drill Heads"],"12211":[120000,30000,25000,1.5,1.5,1.5,0.08,"crystal",7500,1.3,"Seismic Mining Technology"],"12212":[100000,40000,30000,1.5,1.5,1.5,0.08,"deut",8000,1.3,"Magma-Powered Pump Systems"],"12213":[200000,100000,100000,1.2,1.2,1.2,0.1,"none",8500,1.3,"Ion Crystal Modules"],"12214":[220000,110000,110000,1.3,1.3,1.3,0.1,"none",9000,1.3,"Optimised Silo Construction Method"],"12215":[240000,120000,120000,1.3,1.3,1.3,0.1,"none",9500,1.3,"Diamond Energy Transmitter"],"12216":[250000,250000,250000,1.4,1.4,1.4,0.5,"none",10000,1.4,"Obsidian Shield Reinforcement"],"12217":[500000,300000,200000,1.5,1.5,1.5,0.2,"none",13000,1.3,"Rune Shields"],"12218":[300000,180000,120000,1.7,1.7,1.7,0.2,"none",11000,1.4,"Rock’tal Collector Enhancement"],"13201":[10000,6000,1000,1.5,1.5,1.5,0.08,"deut",1000,1.3,"Catalyser Technology"],"13202":[7500,12500,5000,1.3,1.3,1.3,0.2,"none",2000,1.3,"Plasma Drive"],"13203":[15000,10000,5000,1.5,1.5,1.5,0.03,"none",2500,1.4,"Efficiency Module"],"13204":[20000,15000,7500,1.3,1.3,1.3,0.1,"none",3500,1.3,"Depot AI"],"13205":[160000,120000,50000,1.5,1.5,1.5,0.3,"none",4500,1.4,"General Overhaul (Light Fighter)"],"13206":[50000,50000,20000,1.5,1.5,1.5,0.06,"all",5000,1.3,"Automated Transport Lines"],"13207":[70000,40000,20000,1.3,1.3,1.3,0.1,"none",5500,1.3,"Improved Drone AI"],"13208":[160000,120000,50000,1.5,1.5,1.5,1,"none",6000,1.4,"Experimental Recycling Technology"],"13209":[160000,120000,50000,1.5,1.5,1.5,0.3,"none",6500,1.4,"General Overhaul (Cruiser)"],"13210":[85000,40000,35000,1.2,1.2,1.2,0.15,"none",7000,1.3,"Slingshot Autopilot"],"13211":[120000,30000,25000,1.3,1.3,1.3,0.1,"none",7500,1.3,"High-Temperature Superconductors"],"13212":[160000,120000,50000,1.5,1.5,1.5,0.3,"none",8000,1.4,"General Overhaul (Battleship)"],"13213":[200000,100000,100000,1.5,1.5,1.5,0.06,"all",8500,1.3,"Artificial Swarm Intelligence"],"13214":[160000,120000,50000,1.5,1.5,1.5,0.3,"none",9000,1.4,"General Overhaul (Battlecruiser)"],"13215":[320000,240000,100000,1.5,1.5,1.5,0.3,"none",9500,1.4,"General Overhaul (Bomber)"],"13216":[320000,240000,100000,1.5,1.5,1.5,0.3,"none",10000,1.4,"General Overhaul (Destroyer)"],"13217":[500000,300000,200000,1.5,1.5,1.5,0.2,"none",13000,1.3,"Experimental Weapons Technology"],"13218":[300000,180000,120000,1.7,1.7,1.7,0.2,"none",11000,1.4,"Mechan General Enhancement"],"14201":[10000,6000,1000,1.5,1.5,1.5,0.03,"none",1000,1.4,"Heat Recovery"],"14202":[7500,12500,5000,1.5,1.5,1.5,0.08,"deut",2000,1.3,"Sulphide Process"],"14203":[15000,10000,5000,1.5,1.5,1.5,0.05,"none",2500,1.4,"Psionic Network"],"14204":[20000,15000,7500,1.5,1.5,1.5,0.2,"expShips",3500,1.4,"Telekinetic Tractor Beam"],"14205":[25000,20000,10000,1.5,1.5,1.5,0.2,"expRes",4500,1.4,"Enhanced Sensor Technology"],"14206":[50000,50000,20000,1.3,1.3,1.3,0.4,"none",5000,1.4,"Neuromodal Compressor"],"14207":[70000,40000,20000,1.5,1.5,1.5,0.1,"none",5500,1.3,"Neuro-Interface"],"14208":[80000,50000,20000,1.2,1.2,1.2,0.6,"none",6000,1.2,"Interplanetary Analysis Network"],"14209":[320000,240000,100000,1.5,1.5,1.5,0.3,"none",6500,1.4,"Overclocking (Heavy Fighter)"],"14210":[85000,40000,35000,1.2,1.2,1.2,0.1,"none",7000,1.2,"Telekinetic Drive"],"14211":[120000,30000,25000,1.5,1.5,1.5,0.2,"expRes",7500,1.4,"Sixth Sense"],"14212":[100000,40000,30000,1.5,1.5,1.5,0.06,"all",8000,1.3,"Psychoharmoniser"],"14213":[200000,100000,100000,1.5,1.5,1.5,0.1,"none",8500,1.3,"Efficient Swarm Intelligence"],"14214":[160000,120000,50000,1.5,1.5,1.5,1,"none",9000,1.4,"Overclocking (Large Cargo)"],"14215":[240000,120000,120000,1.5,1.5,1.5,0.1,"expDM",9500,1.4,"Gravitation Sensors"],"14216":[320000,240000,100000,1.5,1.5,1.5,0.3,"none",10000,1.4,"Overclocking (Battleship)"],"14217":[500000,300000,200000,1.5,1.5,1.5,0.2,"none",13000,1.3,"Psionic Shield Matrix"],"14218":[300000,180000,120000,1.7,1.7,1.7,0.2,"cls3",11000,1.4,"Kaelesh Discoverer Enhancement"]}; // [metal, cristal, deut base, fator m, fator c, fator d, %/nível, efeito, duração base, fator duração, nome EN]
const RACE = { 1:'Humanos', 2:"Rock'tal", 3:'Mechas', 4:'Kaelesh' };
const BITS = [[1, '⛏ Produção'], [2, '🚀 Expedições'], [4, '⚔ Frota']];
const MASKS = [1, 2, 4, 3, 5, 6, 7];
const FLEET = { 11203:'velocidade', 11209:'nave', 11210:'nave', 11213:'velocidade', 11214:'nave', 11215:'nave', 11216:'nave', 12204:'carga', 12208:'nave', 12216:'defesas', 12217:'escudos',
    13202:'velocidade', 13205:'nave', 13209:'nave', 13210:'velocidade', 13212:'nave', 13214:'nave', 13215:'nave', 13216:'nave', 13217:'armas', 13218:'classe General',
    14209:'nave', 14210:'velocidade', 14214:'carga', 14216:'nave', 14217:'escudos' };
const COMBAT = { nave:1, armas:1, escudos:1 }; // estas valem para os ataques
const EXP_KIND = { 14205:'res', 14211:'res', 14204:'ships', 14218:'class', 14215:'dm' };
const ART = { 1:200, 2:400, 3:600 };
const SHIP = { 202:[2000, 2000, 0], 203:[6000, 6000, 0], 204:[3000, 1000, 0], 205:[6000, 4000, 0], 206:[20000, 7000, 2000], 207:[45000, 15000, 0], 208:[10000, 20000, 10000], 209:[10000, 6000, 2000],
    210:[0, 1000, 0], 211:[50000, 25000, 15000], 212:[0, 2000, 500], 213:[60000, 50000, 15000], 214:[5000000, 4000000, 1000000], 215:[30000, 40000, 15000], 217:[2000, 2000, 1000], 218:[85000, 55000, 20000], 219:[8000, 15000, 8000] };

const tierOf = slot => slot <= 6 ? 1 : slot <= 12 ? 2 : 3;
const raceOf = id => Math.floor(id / 1000) - 10;
const slotOf = id => id % 100;
const idFor = (race, slot) => (10 + race) * 1000 + 200 + slot;
const techCost = (id, L) => { const t = T[id]; if(!t) return [0, 0, 0]; return [0, 1, 2].map(i => Math.floor(t[i] * Math.pow(t[i + 3], L - 1) * L)); };
const techTime = (id, L) => { const t = T[id]; if(!t) return 0; return L * t[8] * Math.pow(t[9], L); };
const esc = v => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fmt = n => { n = Number(n) || 0; const a = Math.abs(n); return a >= 1e12 ? (n / 1e12).toFixed(2).replace('.', ',') + 'T' : a >= 1e9 ? (n / 1e9).toFixed(2).replace('.', ',') + 'G' : a >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + 'M' : a >= 1e3 ? (n / 1e3).toFixed(1).replace('.', ',') + 'k' : String(Math.round(n)); };
const fmtD = d => !isFinite(d) ? '∞' : d < 1 ? Math.max(1, Math.round(d * 24)) + ' h' : d < 365 ? Math.round(d) + ' d' : (d / 365).toFixed(1).replace('.', ',') + ' anos';
const pct1 = v => (Math.round(v * 10) / 10).toString().replace('.', ',');
const label = m => BITS.filter(([b]) => m & b).map(x => x[1]).join(' + ') || '—';
const dayKey = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; // chave do db.stats do 404
const isoKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; // chave do dk_prodHist
const hhmm = t => { const d = new Date(t); return `${d.getDate()}/${d.getMonth() + 1} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

function cat(id)
{
    const e = (T[id] || [])[7];
    if(['all', 'metal', 'crystal', 'deut'].includes(e) || id == 12218) return 'prod';
    if(['expRes', 'expShips', 'expDM', 'cls3'].includes(e)) return 'exp';
    if(FLEET[id]) return 'fleet';
    return 'apoio';
}
const catBit = { prod:1, exp:2, fleet:4 };
const catTxt = { prod:'⛏ produção', exp:'🚀 expedições', fleet:'⚔ frota', apoio:'apoio' };

function ready() { const ogl = window.ogl; return ogl && ogl._account && ogl.db && ogl.db.myPlanets ? ogl : null; }
const curGoal = ogl => { const v = parseInt(ogl.db.options?.evoGoal); return isFinite(v) && v > 0 ? (v & 7) : 3; };

// ---------------------------------------------------------------- armazenamento próprio (só o registo das mudanças)
const store =
{
    k() { return `cp404_${location.host}`; },
    get() { try { return JSON.parse(localStorage.getItem(this.k()) || '{}') || {}; } catch(e) { return {}; } },
    set(v) { try { localStorage.setItem(this.k(), JSON.stringify(v)); } catch(e) {} },
};
const prodHist = () => { try { return JSON.parse(localStorage.getItem(`dk_prodHist_${location.host}`) || '{}') || {}; } catch(e) { return {}; } };

// ---------------------------------------------------------------- modelo da conta (do 404)
function model(ogl)
{
    const A = ogl._account;
    const r = String(ogl.db.options?.msu || '3:2:1').split(':').map(Number);
    const w = [1, r[0] / (r[1] || 1), r[0] / (r[2] || 1)];
    const msu = (m, c, d) => (m || 0) * w[0] + (c || 0) * w[1] + (d || 0) * w[2];
    const planets = (ogl.account?.planets || []).map(ap => ({ id:String(ap.id), coords:ap.coords, d:ogl.db.myPlanets[ap.id], name:ogl._dom?.planet?.[ap.id]?._ogl?.name || document.querySelector('#planet-' + ap.id + ' .planet-name')?.textContent.trim() || ap.coords }))
        .filter(p => p.d && p.d.type != 'moon');
    const base = { metal:0, crystal:0, deut:0 };
    planets.forEach(p => { try { const b = A.prodModel(p.id, p.coords).base; base.metal += b.metal || 0; base.crystal += b.crystal || 0; base.deut += b.deut || 0; } catch(e) {} });
    let expe = { msu:0, perDay:0 }, ships = { msu:0 }, raid = { msu:0 }, tm = null;
    try { expe = A.expeditionIncomeDay() || expe; } catch(e) {}
    try { ships = A.expeditionShipsDay() || ships; } catch(e) {}
    try { raid = A.incomeDay(['raid', 'debris']) || raid; } catch(e) {}
    const cls = (ogl.db.lfBonuses?.Characterclasses3?.bonus || 0) / 100;
    const mult = (pid, id) => { try { return A.lfTechMult(pid, id) || 1; } catch(e) { return 1; } };
    const lvlOf = (p, id) => { const a = parseInt(p.d.lfActive?.[id]); return isFinite(a) ? a : (parseInt(p.d[id]) || 0); };
    const nF = planets.reduce((t, p) => t + (parseInt(p.d.lfActive?.[14204]) || 0) * (T[14204]?.[6] || 0) * mult(p.id, 14204), 0) / 100;
    try { tm = A.trackerExpeModel(expe, nF, cls); } catch(e) {}
    const nR = (ogl.db.lfBonuses?.ResourcesExpedition?.bonus || 0) / 100;
    // carga: o 404 manda cargueiros para o achado máximo — mais carga = menos cargueiros por expedição
    let cargo = null;
    try
    {
        const max = ogl.calcExpeditionMax?.()?.max || 0, cap = ogl.db.shipsCapacity?.[203] || 0;
        const have = planets.reduce((t, p) => t + (parseInt(p.d[203]) || 0), 0);
        if(max > 0 && cap > 0) cargo = { max, cap, perExpe:Math.ceil(max / cap), have, slots:parseInt(ogl.db.expeditionSlots?.max) || 0 };
    }
    catch(e) {}
    // valor de cada nível (MSU/dia) — ou, na frota, a % e a estimativa
    const value = (p, id, L) =>
    {
        const t = T[id]; if(!t || !L) return 0;
        const pct = t[6] * mult(p.id, id) * L / 100;
        const e = t[7];
        if(e == 'all') return msu(base.metal * pct, base.crystal * pct, base.deut * pct) * 24;
        if(e == 'metal') return msu(base.metal * pct, 0, 0) * 24;
        if(e == 'crystal') return msu(0, base.crystal * pct, 0) * 24;
        if(e == 'deut') return msu(0, 0, base.deut * pct) * 24;
        const k = EXP_KIND[id];
        if(k == 'res') return tm ? tm.E * tm.R0 * pct : (expe.msu || 0) * pct / (1 + nR);
        if(k == 'ships') return tm ? tm.E * tm.F0 * pct : (ships.msu || 0) * pct / (1 + nF);
        if(k == 'class') return ogl.account.class != 3 ? 0 : tm ? tm.E * (tm.R0 * (1 + tm.nR) + tm.F0 * (1 + tm.nF)) * pct / (1 + cls) : (expe.msu || 0) * pct / (1 + cls);
        return 0;
    };
    // estimativa em MSU/dia de uma pesquisa de frota (só para comparar; não é exata)
    const fleetValue = (p, id, L) =>
    {
        const k = FLEET[id]; if(!k || !L) return 0;
        const pct = (T[id]?.[6] || 0) * mult(p.id, id) * L / 100;
        if(COMBAT[k]) return (raid.msu || 0) * pct * 0.5; // metade: só parte dos ataques depende da força da frota
        return 0;
    };
    const eco = Math.max(1, Number(ogl.server?.economySpeed) || 1);
    // artefactos por dia (descobertas + expedições, últimos 7 dias)
    let artDay = 0, artN = 0;
    for(let i = 1; i <= 7; i++) { const s = ogl.db.stats?.[dayKey(new Date(Date.now() - i * 864e5))]; if(!s) continue; artN++; artDay += (+s.discovery?.gain?.artefact || 0) + (+s.expe?.gain?.artefact || 0); }
    artDay = artN ? artDay / artN : 0;
    return { ogl, planets, base, expe, ships, raid, tm, cargo, msu, value, fleetValue, lvlOf, mult, eco, art:ogl.db.artefacts?.have ?? null, artMax:ogl.db.artefacts?.max ?? null, artDay, cls };
}

// ---------------------------------------------------------------- plano para um rumo (goalOf = número para a conta toda, ou função por planeta)
function plan(M, goalOf)
{
    const gOf = typeof goalOf == 'function' ? goalOf : () => goalOf;
    const out = { rows:[], lossDay:0, gainDay:0, fleetDay:0, costMSU:0, art:0, days:0, fleetGain:{}, noData:[] };
    M.planets.forEach(p =>
    {
        const goal = gOf(p);
        const act = p.d.lfActive || {};
        const ids = Object.keys(act).map(Number).filter(id => T[id]);
        if(!ids.length) { out.noData.push(p.name); return; }
        const race = parseInt(p.d.lifeform) || 0;
        const swaps = [];
        ids.forEach(id =>
        {
            const c = cat(id);
            if(c == 'apoio' || (goal & catBit[c])) return;
            const slot = slotOf(id), L = M.lvlOf(p, id);
            const cands = [1, 2, 3, 4].map(r => idFor(r, slot)).filter(x => x != id && T[x] && (goal & (catBit[cat(x)] || 0)));
            if(!cands.length) return;
            const lossDay = M.value(p, id, L);
            const lossFleet = M.fleetValue(p, id, L);
            const scored = cands.map(x =>
            {
                const L0 = Math.max(0, parseInt(p.d[x]) || 0);
                const Lt = Math.max(L0, L, 1);
                let cost = [0, 0, 0], secs = 0;
                for(let l = L0 + 1; l <= Lt; l++) { const k = techCost(x, l); cost = cost.map((v, i) => v + k[i]); secs += techTime(x, l); }
                return { id:x, L0, Lt, cost, costMSU:M.msu(cost[0], cost[1], cost[2]), days:secs / M.eco / 86400, gainDay:M.value(p, x, Lt), fleetDay:M.fleetValue(p, x, Lt), pctTot:(T[x][6] || 0) * M.mult(p.id, x) * Lt, native:raceOf(x) == race, c:cat(x) };
            }).sort((a, b) => ((b.gainDay + b.fleetDay) - (a.gainDay + a.fleetDay)) || (b.native - a.native) || (b.pctTot - a.pctTot) || (a.costMSU - b.costMSU));
            swaps.push({ id, slot, L, c:cat(id), lossDay, lossFleet, best:scored[0], alts:scored.slice(1) });
        });
        if(!swaps.length) return;
        const tiers = [...new Set(swaps.map(s => tierOf(s.slot)))].sort();
        let art = 0;
        const finals = {};
        tiers.forEach(tr =>
        {
            finals[tr] = ids.filter(id => tierOf(slotOf(id)) == tr).map(id => { const sw = swaps.find(s => s.id == id); return { slot:slotOf(id), id:sw ? sw.best.id : id, changed:!!sw }; }).sort((a, b) => a.slot - b.slot);
            finals[tr].forEach(f => { if(raceOf(f.id) != race) art += ART[tr]; });
        });
        const row = { p, goal, race, swaps, tiers, finals, art,
            lossDay:swaps.reduce((t, s) => t + s.lossDay, 0), gainDay:swaps.reduce((t, s) => t + s.best.gainDay, 0),
            fleetDay:swaps.reduce((t, s) => t + s.best.fleetDay - s.lossFleet, 0),
            costMSU:swaps.reduce((t, s) => t + s.best.costMSU, 0), days:swaps.reduce((t, s) => t + s.best.days, 0) };
        swaps.forEach(s => { if(s.best.c == 'fleet') { const k = FLEET[s.best.id]; out.fleetGain[k] = (out.fleetGain[k] || 0) + s.best.pctTot; } });
        row.net = row.gainDay - row.lossDay;
        out.rows.push(row);
        out.lossDay += row.lossDay; out.gainDay += row.gainDay; out.fleetDay += row.fleetDay; out.costMSU += row.costMSU; out.art += row.art; out.days = Math.max(out.days, row.days);
    });
    out.transitionMSU = out.rows.reduce((t, r) => t + r.lossDay * r.days + Math.max(0, r.gainDay) * r.days / 2, 0);
    out.net = out.gainDay - out.lossDay;
    out.netFleet = out.net + out.fleetDay;
    out.payback = out.net > 0 ? (out.costMSU + out.transitionMSU) / out.net : Infinity;
    out.paybackFleet = out.netFleet > 0 ? (out.costMSU + out.transitionMSU) / out.netFleet : Infinity;
    out.artMissing = M.art != null ? Math.max(0, out.art - M.art) : 0;
    out.artDays = out.artMissing > 0 ? (M.artDay > 0 ? out.artMissing / M.artDay : Infinity) : 0;
    return out;
}

function verdict(p)
{
    if(!p.rows.length) return ['cp-good', '✅ Nada a trocar: as pesquisas que tens já servem este rumo.'];
    if(p.net > 0) return p.payback < 60 ? ['cp-good', `✅ Compensa: recuperas o que gastas e perdes em ${fmtD(p.payback)}.`] : ['cp-warn', `⚠ Compensa devagar: só recuperas em ${fmtD(p.payback)}.`];
    if(Object.keys(p.fleetGain).length) return ['cp-warn', `⚔ Em MSU direto perdes ${fmt(-p.net)} MSU/dia; ganhas força de frota${p.fleetDay > 0 ? ` (estimativa pelos teus ataques: +${fmt(p.fleetDay)} MSU/dia${p.netFleet > 0 ? `, recuperas em ${fmtD(p.paybackFleet)}` : ''})` : ''}. A decisão é tua.`];
    return ['cp-bad', `❌ Não compensa em MSU: ficas com menos ${fmt(-p.net)} MSU/dia.`];
}

// ---------------------------------------------------------------- antes e depois (dados do 404: dk_prodHist + db.stats)
function dayData(M, d)
{
    const ogl = M.ogl, s = ogl.db.stats?.[dayKey(d)] || {};
    const g = s.expe?.gain || {};
    const res = M.msu(+g.metal || 0, +g.crystal || 0, +g.deut || 0);
    let ship = 0;
    Object.keys(g).forEach(k => { if(!isNaN(k) && SHIP[Math.abs(k)]) { const c = SHIP[Math.abs(k)]; ship += M.msu(c[0], c[1], c[2]) * (+g[k] || 0) * (k > 0 ? 1 : -1); } });
    let raid = 0;
    ['raid', 'debris'].forEach(b => { const x = s[b]?.gain || {}; raid += M.msu(+x.metal || 0, +x.crystal || 0, +x.deut || 0); Object.keys(x).forEach(k => { if(!isNaN(k) && SHIP[Math.abs(k)]) { const c = SHIP[Math.abs(k)]; raid += M.msu(c[0], c[1], c[2]) * (+x[k] || 0) * (k > 0 ? 1 : -1); } }); });
    const ph = prodHist()[isoKey(d)];
    return { key:isoKey(d), prod:ph?.msu ?? null, goal:ph?.g ?? null, expeN:s.expe?.count || 0, res, ship, raid };
}

function beforeAfter(M, change)
{
    const DAY = 864e5, t0 = change.t;
    const start = new Date(t0); start.setHours(0, 0, 0, 0);
    const before = [], after = [];
    for(let i = 7; i >= 1; i--) before.push(dayData(M, new Date(start.getTime() - i * DAY)));
    const today = new Date(); today.setHours(0, 0, 0, 0);
    for(let t = start.getTime() + DAY; t < today.getTime() && after.length < 28; t += DAY) after.push(dayData(M, new Date(t)));
    const avg = (arr, k) => { const v = arr.map(x => x[k]).filter(x => x !== null && isFinite(x)); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
    const sum = arr => ({ prod:avg(arr, 'prod'), res:avg(arr.filter(x => x.expeN > 0), 'res'), ship:avg(arr.filter(x => x.expeN > 0), 'ship'), raid:avg(arr, 'raid'), n:arr.length, expeN:avg(arr, 'expeN') });
    return { before, after, b:sum(before), a:sum(after) };
}

// ---------------------------------------------------------------- interface
function css()
{
    if(document.querySelector('#cp404css')) return;
    const s = document.createElement('style');
    s.id = 'cp404css';
    s.textContent = `
#cp404btn{position:fixed;right:14px;bottom:76px;z-index:2147482990;cursor:pointer;padding:9px 13px;border-radius:12px;background:linear-gradient(160deg,#ea580c,#9a3412);color:#fff;font:800 13px system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.45);user-select:none}
#cp404bg{position:fixed;inset:0;z-index:2147483002;background:rgba(3,6,12,.78);display:flex;align-items:flex-start;justify-content:center;padding:18px 10px;overflow:auto}
#cp404{width:min(1040px,100%);background:linear-gradient(170deg,#0f172a,#0b1220);border:1px solid rgba(253,186,116,.4);border-radius:16px;padding:16px 18px;color:#e2e8f0;font:14px/1.5 system-ui,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.6)}
#cp404 h2{margin:0;font-size:20px;color:#fff}
#cp404 .cp-sub{color:#94a3b8;font-size:12.5px;margin:4px 0 10px}
#cp404 .cp-tabs,#cp404 .cp-seg{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
#cp404 .cp-tabs span{cursor:pointer;padding:7px 11px;border-radius:10px;background:rgba(255,255,255,.06);font-weight:700;color:#cbd5e1;font-size:13px}
#cp404 .cp-tabs span.cp-on{background:#334155;color:#fff;box-shadow:inset 0 -2px 0 #ea580c}
#cp404 .cp-seg span{cursor:pointer;padding:7px 12px;border-radius:10px;background:rgba(255,255,255,.08);font-weight:800;color:#ffedd5}
#cp404 .cp-seg span.cp-on{background:#ea580c;color:#fff}
#cp404 .cp-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:8px;margin:10px 0}
#cp404 .cp-kpi{background:rgba(255,255,255,.05);border:1px solid rgba(148,163,184,.18);border-radius:12px;padding:9px 11px}
#cp404 .cp-kpi small{display:block;color:#94a3b8;font-size:11.5px}
#cp404 .cp-kpi b{font-size:17px;color:#fff}
#cp404 .cp-good{color:#4ade80!important}#cp404 .cp-bad{color:#f87171!important}#cp404 .cp-warn{color:#fbbf24!important}
#cp404 .cp-tw{overflow:auto;-webkit-overflow-scrolling:touch}
#cp404 table{width:100%;border-collapse:collapse;font-size:13px;margin:6px 0 12px}
#cp404 th{text-align:left;color:#94a3b8;font-size:11px;text-transform:uppercase;padding:6px 5px;border-bottom:1px solid rgba(148,163,184,.25);white-space:nowrap}
#cp404 td{padding:6px 5px;border-bottom:1px solid rgba(148,163,184,.12);vertical-align:top}
#cp404 tr.cp-best td{background:rgba(234,88,12,.12)}
#cp404 h3{margin:14px 0 2px;font-size:15px;color:#fdba74}
#cp404 .cp-note{color:#94a3b8;font-size:12px;margin:6px 0}
#cp404 .cp-btn{cursor:pointer;display:inline-block;padding:9px 14px;border-radius:10px;font-weight:800;background:#ea580c;color:#fff;margin:0 6px 6px 0}
#cp404 .cp-btn.cp-g{background:rgba(255,255,255,.1);color:#ffedd5}
#cp404 .cp-verdict{padding:10px 12px;border-radius:12px;margin:8px 0;font-weight:700;background:rgba(255,255,255,.06)}
#cp404 ol.cp-steps{margin:4px 0 10px;padding-left:22px}#cp404 ol.cp-steps li{margin:5px 0}
#cp404 select{background:#1e293b;color:#fff;border:1px solid #475569;border-radius:8px;padding:4px 6px;font:inherit}
#cp404 .cp-bar{height:8px;border-radius:9px;background:rgba(148,163,184,.15);overflow:hidden;min-width:60px}#cp404 .cp-bar i{display:block;height:100%;background:#38bdf8}
`;
    document.head.appendChild(s);
}

const ui = { tab:'mudar', target:null, perPlanet:{} };

function open()
{
    const ogl = ready();
    css();
    document.querySelector('#cp404bg')?.remove();
    const bg = document.createElement('div');
    bg.id = 'cp404bg';
    bg.onclick = e => { if(e.target === bg) bg.remove(); };
    const box = document.createElement('div');
    box.id = 'cp404';
    bg.appendChild(box);
    document.body.appendChild(bg);
    if(!ogl) { box.innerHTML = '<h2>🧭 404 COMPASS</h2><p>O 404 COMPASS precisa do <b>404 COMMAND</b> ligado e com os dados lidos (Central 404 › 📈 Amortização › 🔄). Abre uma página do jogo e tenta outra vez.</p><span class="cp-btn cp-g" data-x>Fechar</span>'; box.querySelector('[data-x]').onclick = () => bg.remove(); return; }
    const cur = curGoal(ogl);
    if(ui.target === null) ui.target = cur;
    let M;
    try { M = model(ogl); } catch(e) { box.innerHTML = '<h2>🧭 404 COMPASS</h2><p>Erro a ler os dados do 404 COMMAND: ' + esc(e?.message || e) + '</p>'; return; }
    const nm = id => String(ogl.db.serverData?.[id] || ogl.db.cmdTechNames?.[id] || T[id]?.[10] || id).replace(/\s+/g, ' ').trim();
    const tabs = [['mudar', '🧭 Mudar rumo'], ['comparar', '⚖ Comparar rumos'], ['planetas', '🗺 Rumo por planeta'], ['passos', '📋 Plano passo a passo'], ['frota', '⚔ Valor da frota'], ['antes', '📈 Antes e depois']];
    let h = `<div style="display:flex;align-items:center;gap:8px"><h2>🧭 404 COMPASS <small style="font-size:12px;color:#94a3b8">${VERSION}</small></h2><span class="cp-btn cp-g" data-x style="margin-left:auto">✕</span></div>`;
    h += `<div class="cp-sub">Rumo atual no 404 COMMAND: <b>${label(cur)}</b>. Calcula o que acontece se mudares o sentido da evolução, antes de mexeres em nada. Só lê: não clica, não reinicia, não escolhe pesquisas.</div>`;
    h += '<div class="cp-tabs">' + tabs.map(([k, t]) => `<span data-tab="${k}" class="${ui.tab == k ? 'cp-on' : ''}">${t}</span>`).join('') + '</div>';
    const goalSeg = () => '<div style="margin-top:4px">Rumo novo (um ou mais):</div><div class="cp-seg">' + BITS.map(([b, t]) => `<span data-b="${b}" class="${ui.target & b ? 'cp-on' : ''}">${ui.target & b ? '✔ ' : ''}${t}</span>`).join('') + '</div>';
    const baseNote = () => `<div class="cp-note">Base: produção base ${fmt(M.msu(M.base.metal, M.base.crystal, M.base.deut) * 24)} MSU/dia · expedições ${M.expe.msu > 0 ? `${fmt(M.expe.msu)} MSU/dia em recursos${M.ships.msu > 0 ? ` + ${fmt(M.ships.msu)} em naves` : ''}${M.tm ? ` · ${pct1(M.tm.E)} exp./dia` : ''}` : '<span class="cp-warn">sem histórico de expedições (perda em expedições fica a 0)</span>'} · ataques ${M.raid.msu ? fmt(M.raid.msu) + ' MSU/dia' : '—'} · artefactos ${M.art ?? '?'}${M.artDay ? ` (+${pct1(M.artDay)}/dia)` : ''}</div>`;
    const kpis = p => `<div class="cp-kpis">
        <div class="cp-kpi"><small>MSU/dia que deixas de ganhar</small><b class="cp-bad">${p.lossDay > 0 ? '−' + fmt(p.lossDay) : '0'}</b></div>
        <div class="cp-kpi"><small>MSU/dia que passas a ganhar (quando acabar)</small><b class="cp-good">+${fmt(p.gainDay)}</b></div>
        <div class="cp-kpi"><small>Saldo por dia</small><b class="${p.net >= 0 ? 'cp-good' : 'cp-bad'}">${p.net >= 0 ? '+' : '−'}${fmt(Math.abs(p.net))}</b></div>
        <div class="cp-kpi"><small>Custo das pesquisas novas</small><b>${fmt(p.costMSU)} MSU</b></div>
        <div class="cp-kpi"><small>Artefactos para repor os grupos</small><b class="${p.artMissing ? 'cp-bad' : ''}">${fmt(p.art)}${M.art != null ? ` <small style="display:inline">de ${fmt(M.art)}</small>` : ''}</b>${p.artMissing ? `<small>faltam ${fmt(p.artMissing)} · ${isFinite(p.artDays) ? 'chegas lá em ~' + fmtD(p.artDays) : 'sem ritmo de descobertas'}</small>` : ''}</div>
        <div class="cp-kpi"><small>Tempo a abrandar (planeta mais lento)</small><b>${fmtD(p.days)}</b></div>
        <div class="cp-kpi"><small>MSU perdido até ficar pronto</small><b class="cp-bad">−${fmt(p.transitionMSU)}</b></div>
        ${Object.keys(p.fleetGain).length ? `<div class="cp-kpi"><small>Ganho de frota</small><b style="font-size:14px">${Object.entries(p.fleetGain).map(([k, v]) => '+' + pct1(v) + '% ' + k).join('<br>')}</b>${p.fleetDay ? `<small>≈ ${p.fleetDay > 0 ? '+' : '−'}${fmt(Math.abs(p.fleetDay))} MSU/dia pelos ataques (estimativa)</small>` : ''}</div>` : ''}
        </div>`;
    const swapTable = r => `<div class="cp-tw"><table><tr><th>Espaço</th><th>Tens agora</th><th>Perdes/dia</th><th>Trocar por</th><th>Ganhas/dia</th><th>Custo · tempo</th></tr>${r.swaps.map(s => { const b = s.best; return `<tr><td>${s.slot} (grupo ${tierOf(s.slot)})</td><td>${esc(nm(s.id))} ${s.L}<br><small>${catTxt[s.c]}</small></td><td class="cp-bad">−${fmt(s.lossDay)}</td><td>${esc(nm(b.id))} → ${b.Lt}${b.L0 ? ` <small>(já tinha ${b.L0})</small>` : ''}<br><small>${RACE[raceOf(b.id)] || ''}${b.native ? ' · nativa' : ''} · ${catTxt[b.c]}${b.c == 'fleet' ? ' · +' + pct1(b.pctTot) + '% ' + FLEET[b.id] : ''}</small></td><td class="cp-good">${b.gainDay ? '+' + fmt(b.gainDay) : b.fleetDay ? '≈+' + fmt(b.fleetDay) : '—'}</td><td>${fmt(b.costMSU)} MSU<br><small>${fmtD(b.days)}</small></td></tr>`; }).join('')}</table></div>`;
    const follow = g => g != cur ? `<span class="cp-btn" data-follow="${g}">🎯 Seguir «${label(g)}» no 404 COMMAND</span>` : '';

    if(ui.tab == 'mudar')
    {
        const p = plan(M, ui.target);
        h += goalSeg() + baseNote();
        if(ui.target == cur && !p.rows.length) h += '<div class="cp-verdict">É o rumo que já tens e as pesquisas já o servem. Escolhe outro em cima para ver o que muda.</div>';
        else
        {
            const v = verdict(p);
            if(ui.target == cur) h += '<div class="cp-verdict">É o rumo que já tens, mas há pesquisas que não o servem. Estas trocas melhoram a conta sem mudar de rumo:</div>';
            h += `<div class="cp-verdict ${v[0]}">${v[1]}</div>`;
            if(p.rows.length) h += kpis(p);
            p.rows.forEach(r => { h += `<h3>${esc(r.p.name)} [${r.p.coords}] · ${RACE[r.race] || '?'}</h3>` + swapTable(r) + `<div class="cp-note">Repor ${r.tiers.length > 1 ? 'os grupos' : 'o grupo'} ${r.tiers.join(' e ')}: ${fmt(r.art)} artefactos (as pesquisas de outra raça desses grupos voltam a custar). As outras voltam ao nível que tinham.</div>`; });
        }
        if(p.noData.length) h += `<div class="cp-note cp-warn">Sem pesquisas de forma de vida lidas em: ${esc(p.noData.join(', '))}. Abre a Amortização do 404 COMMAND e deixa ler.</div>`;
        h += `<div style="margin-top:8px">${follow(ui.target)}</div>`;
    }
    else if(ui.tab == 'comparar')
    {
        h += baseNote();
        const all = MASKS.map(m => ({ m, p:plan(M, m) }));
        const bestM = all.filter(x => x.m != cur).sort((a, b) => (b.p.net - a.p.net) || (a.p.payback - b.p.payback))[0]?.m;
        h += '<div class="cp-tw"><table><tr><th>Rumo</th><th>Trocas</th><th>Perdes/dia</th><th>Ganhas/dia</th><th>Saldo/dia</th><th>Custo</th><th>Artefactos</th><th>Abranda</th><th>Recuperas em</th><th>Frota</th><th></th></tr>';
        all.forEach(({ m, p }) =>
        {
            const n = p.rows.reduce((t, r) => t + r.swaps.length, 0);
            h += `<tr class="${m == bestM ? 'cp-best' : ''}"><td><b>${label(m)}</b>${m == cur ? ' <small>(atual)</small>' : ''}</td><td>${n}</td><td class="cp-bad">${n ? (p.lossDay > 0 ? '−' + fmt(p.lossDay) : '0') : '—'}</td><td class="cp-good">${n ? '+' + fmt(p.gainDay) : '—'}</td><td class="${p.net >= 0 ? 'cp-good' : 'cp-bad'}">${n ? (p.net >= 0 ? '+' : '−') + fmt(Math.abs(p.net)) : '0'}</td><td>${n ? fmt(p.costMSU) : '—'}</td><td class="${p.artMissing ? 'cp-bad' : ''}">${n ? fmt(p.art) : '—'}</td><td>${n ? fmtD(p.days) : '—'}</td><td>${n ? fmtD(p.payback) : '—'}</td><td><small>${Object.entries(p.fleetGain).map(([k, v]) => '+' + pct1(v) + '% ' + k).join('<br>') || '—'}</small></td><td>${m != cur ? `<span class="cp-btn cp-g" data-see="${m}" style="padding:5px 9px">ver</span>` : ''}</td></tr>`;
        });
        h += '</table></div><div class="cp-note">A linha a laranja é o rumo com melhor saldo de MSU por dia. Os ganhos de frota não entram no saldo (só na coluna Frota). «ver» abre o detalhe em 🧭 Mudar rumo.</div>';
    }
    else if(ui.tab == 'planetas')
    {
        h += goalSeg() + '<div class="cp-note">Rumo da conta em cima; aqui podes dar a cada planeta um rumo diferente (as pesquisas de forma de vida somam-se em todos os planetas, por isso o que conta é o total).</div>';
        const gp = p => ui.perPlanet[p.id] ?? ui.target;
        const single = M.planets.map(pl => { const pr = plan(M, x => x.id == pl.id ? ui.target : 0); return { pl, r:pr.rows[0] }; }).filter(x => x.r).sort((a, b) => b.r.net - a.r.net);
        if(ui.target != cur && single.length)
        {
            h += `<h3>Para «${label(ui.target)}»: planetas que perdem menos ao mudar</h3><div class="cp-tw"><table><tr><th>Planeta</th><th>Trocas</th><th>Saldo/dia</th><th>Artefactos</th><th>Abranda</th></tr>`;
            single.forEach(({ pl, r }) => { h += `<tr><td>${esc(pl.name)} [${pl.coords}]</td><td>${r.swaps.length}</td><td class="${r.net >= 0 ? 'cp-good' : 'cp-bad'}">${r.net >= 0 ? '+' : '−'}${fmt(Math.abs(r.net))}</td><td>${fmt(r.art)}</td><td>${fmtD(r.days)}</td></tr>`; });
            h += '</table></div>';
        }
        h += '<h3>Rumo de cada planeta</h3><div class="cp-tw"><table><tr><th>Planeta</th><th>Raça</th><th>Rumo</th></tr>';
        M.planets.forEach(pl => { const g = gp(pl); h += `<tr><td>${esc(pl.name)} [${pl.coords}]</td><td>${RACE[parseInt(pl.d.lifeform)] || '?'}</td><td><select data-pp="${pl.id}">${MASKS.map(m => `<option value="${m}"${m == g ? ' selected' : ''}>${label(m)}</option>`).join('')}</select></td></tr>`; });
        h += '</table></div>';
        const pp = plan(M, gp);
        const v = verdict(pp);
        h += `<div class="cp-verdict ${v[0]}">Com estes rumos por planeta: ${v[1]}</div>` + (pp.rows.length ? kpis(pp) : '');
        pp.rows.forEach(r => { h += `<h3>${esc(r.p.name)} [${r.p.coords}] · rumo ${label(r.goal)}</h3>` + swapTable(r); });
        h += '<div class="cp-note">O 404 COMMAND só tem um rumo para a conta. Se usares rumos diferentes por planeta, escolhe lá o que cobre todos (por exemplo Produção + Frota) e faz as trocas planeta a planeta como está aqui.</div>';
    }
    else if(ui.tab == 'passos')
    {
        const gp = p => ui.perPlanet[p.id] ?? ui.target;
        const p = plan(M, gp);
        h += goalSeg();
        if(!p.rows.length) h += '<div class="cp-verdict">Nada a trocar para este rumo.</div>';
        else
        {
            const now = Date.now();
            let artLeft = M.art ?? Infinity;
            h += `<div class="cp-note">Ordem: primeiro os planetas que mais ganham (ou menos perdem). Dentro de cada planeta, grupo a grupo. Antes de repor um grupo, nada desse grupo pode estar a pesquisar (cancela a fila e espera que a pesquisa em curso acabe, para não perderes recursos).</div>`;
            [...p.rows].sort((a, b) => b.net - a.net).forEach((r, i) =>
            {
                const q = (r.p.d.upgrades?.lfResearch || []).filter(u => (u.end || 0) > now);
                h += `<h3>${i + 1}. ${esc(r.p.name)} [${r.p.coords}] · ${RACE[r.race] || '?'} · saldo ${r.net >= 0 ? '+' : '−'}${fmt(Math.abs(r.net))} MSU/dia</h3><ol class="cp-steps">`;
                r.tiers.forEach(tr =>
                {
                    const inTier = q.filter(u => tierOf(slotOf(+u.id)) == tr);
                    const running = inTier.sort((a, b) => (a.end || 0) - (b.end || 0));
                    if(running.length) h += `<li>Grupo ${tr}: há ${running.length} pesquisa(s) deste grupo em curso/fila (${running.map(u => esc(nm(+u.id)) + ' ' + (u.lvl || '') + ' até ' + hhmm(u.end)).join(', ')}). <b>Tira da fila as que ainda não começaram</b> e <b>espera até ${hhmm(running[0].end)}</b> que a que está a correr acabe (cancelar a meio devolve os recursos mas perde o tempo).</li>`;
                    else h += `<li>Grupo ${tr}: nada deste grupo a pesquisar agora — podes repor já.</li>`;
                    const art = r.finals[tr].filter(f => raceOf(f.id) != r.race).length * ART[tr];
                    artLeft -= art;
                    h += `<li>Carrega em <b>Reinicializar Nível ${tr}</b> no planeta (grátis uma vez; depois tem espera ou custa Matéria Negra). ${art ? `Vai custar <b>${fmt(art)} artefactos</b>${isFinite(artLeft) ? (artLeft >= 0 ? ` (ficas com ${fmt(artLeft)})` : ` — <span class="cp-bad">faltam ${fmt(-artLeft)}${M.artDay > 0 ? `, ~${fmtD(-artLeft / M.artDay)} ao teu ritmo` : ''}</span>`) : ''}.` : 'Sem custo de artefactos (só pesquisas nativas).'}</li>`;
                    h += `<li>Escolhe em cada espaço do grupo ${tr}: ${r.finals[tr].map(f => `${f.slot}: ${f.changed ? '<b>' : ''}${esc(nm(f.id))}${f.changed ? '</b>' : ''}`).join(' · ')} <small>(a negrito as novas; as outras voltam ao nível que tinham)</small>.</li>`;
                });
                r.swaps.forEach(s => { h += `<li>Pesquisa <b>${esc(nm(s.best.id))}</b> do nível ${s.best.L0} até ${s.best.Lt}: ${fmt(s.best.costMSU)} MSU, ~${fmtD(s.best.days)}${s.best.days > 0 ? ' (sem bónus de velocidade)' : ''}.</li>`; });
                h += '</ol>';
            });
            h += `<div style="margin-top:8px">${follow(ui.target)}</div>`;
        }
    }
    else if(ui.tab == 'frota')
    {
        h += '<div class="cp-note">Uma nave melhorada não dá MSU por dia sozinha. Aqui dá-se um valor aproximado com o que a tua conta faz.</div>';
        h += '<h3>📦 Carga (expedições)</h3>';
        if(M.cargo)
        {
            const c = M.cargo;
            const rows = [10, 25, 50].map(x => { const n = Math.ceil(c.max / (c.cap * (1 + x / 100))); return { x, n, freed:c.perExpe - n }; });
            const lcMSU = M.msu(SHIP[203][0], SHIP[203][1], 0);
            h += `<div class="cp-note">Achado máximo por expedição: <b>${fmt(c.max)}</b>. Carga real de um cargueiro grande: <b>${fmt(c.cap)}</b> → o 404 manda <b>${fmt(c.perExpe)}</b> cargueiros grandes por expedição${c.slots ? ` (${c.slots} expedições ao mesmo tempo = ${fmt(c.perExpe * c.slots)})` : ''}. Tens ${fmt(c.have)} nos planetas.</div>`;
            h += `<div class="cp-tw"><table><tr><th>Mais carga</th><th>Cargueiros por expedição</th><th>Cargueiros livres por expedição</th><th>Valor das naves que ficam livres</th></tr>${rows.map(r => `<tr><td>+${r.x}%</td><td>${fmt(r.n)}</td><td>${fmt(r.freed)}</td><td>${fmt(r.freed * Math.max(1, c.slots) * lcMSU)} MSU (uma vez)</td></tr>`).join('')}</table></div>`;
            const short = c.slots && c.have < c.perExpe * c.slots;
            h += `<div class="cp-note">${short ? `<span class="cp-warn">Não tens cargueiros grandes que cheguem para todas as expedições com o achado máximo</span> — aqui mais carga traz MSU: cada % de carga cobre +1% dos achados grandes que hoje ficam para trás.` : 'Tens cargueiros que cheguem: mais carga não traz mais recursos, só liberta naves (que podes usar noutra coisa ou deixar de construir).'}</div>`;
        }
        else h += '<div class="cp-note cp-warn">Abre uma vez a página Frota (o 404 COMMAND lê a carga real dos cargueiros) para este cálculo.</div>';
        h += '<h3>⚔ Força de combate (ataques)</h3>';
        h += `<div class="cp-note">Os teus ataques e reciclagens renderam <b>${M.raid.msu ? fmt(M.raid.msu) + ' MSU/dia' : 'nada registado'}</b> (média dos últimos dias, já com naves perdidas). Estimativa usada no COMPASS: cada +1% de ataque/escudo/estrutura vale +0,5% desse rendimento (menos perdas e mais alvos ao alcance). É uma aproximação para comparar rumos, não uma promessa.</div>`;
        const rows = [];
        M.planets.forEach(pl => Object.keys(pl.d.lfActive || {}).map(Number).filter(id => FLEET[id]).forEach(id => { const L = M.lvlOf(pl, id); rows.push({ pl, id, L, pct:(T[id]?.[6] || 0) * M.mult(pl.id, id) * L, v:M.fleetValue(pl, id, L) }); }));
        if(rows.length) h += `<div class="cp-tw"><table><tr><th>Planeta</th><th>Pesquisa de frota ativa</th><th>Nível</th><th>Bónus</th><th>≈ MSU/dia</th></tr>${rows.map(r => `<tr><td>${esc(r.pl.name)}</td><td>${esc(nm(r.id))}</td><td>${r.L}</td><td>+${pct1(r.pct)}% ${FLEET[r.id]}</td><td>${r.v ? fmt(r.v) : '—'}</td></tr>`).join('')}</table></div>`;
        else h += '<div class="cp-note">Não tens pesquisas de frota escolhidas em nenhum espaço.</div>';
    }
    else if(ui.tab == 'antes')
    {
        const st = store.get();
        const log = st.log || [];
        // mudanças também vistas no histórico do 404 (campo g por dia)
        const ph = prodHist(), keys = Object.keys(ph).sort();
        for(let i = 1; i < keys.length; i++) { const a = ph[keys[i - 1]], b = ph[keys[i]]; if(a?.g && b?.g && a.g != b.g && !log.some(x => !x.src && x.to == b.g && Math.abs(x.t - new Date(keys[i] + 'T12:00:00').getTime()) < 2 * 864e5)) log.push({ t:new Date(keys[i] + 'T12:00:00').getTime(), from:a.g, to:b.g, src:'404' }); }
        log.sort((a, b) => b.t - a.t);
        if(!log.length) h += '<div class="cp-verdict">Ainda não há nenhuma mudança de rumo registada. Quando carregares em «🎯 Seguir este rumo», o COMPASS guarda a data e aqui comparas a semana antes com os dias depois (os números por dia vêm do 404 COMMAND).</div>';
        else
        {
            const sel = Math.min(st.sel || 0, log.length - 1);
            const ch = log[sel];
            h += `<div class="cp-note">Mudança: <select data-ch>${log.map((x, i) => `<option value="${i}"${i == sel ? ' selected' : ''}>${hhmm(x.t)} · ${label(x.from)} → ${label(x.to)}${x.src ? ' (do histórico do 404)' : ''}</option>`).join('')}</select></div>`;
            const ba = beforeAfter(M, ch);
            const row = (t, k) => { const b = ba.b[k], a = ba.a[k]; const d = a != null && b != null ? a - b : null; return `<tr><td>${t}</td><td>${b != null ? fmt(b) : '—'}</td><td>${a != null ? fmt(a) : '—'}</td><td class="${d == null ? '' : d >= 0 ? 'cp-good' : 'cp-bad'}">${d == null ? '—' : (d >= 0 ? '+' : '−') + fmt(Math.abs(d)) + (b ? ` (${d >= 0 ? '+' : '−'}${pct1(Math.abs(d / b * 100))}%)` : '')}</td></tr>`; };
            h += `<div class="cp-tw"><table><tr><th>MSU por dia (média)</th><th>7 dias antes</th><th>Depois (${ba.a.n} dias)</th><th>Diferença</th></tr>${row('Produção (minas e bónus)', 'prod')}${row('Expedições · recursos (por dia com expedições)', 'res')}${row('Expedições · naves', 'ship')}${row('Ataques + reciclagem', 'raid')}</table></div>`;
            if(ba.a.n < 7) h += `<div class="cp-note cp-warn">Só ${ba.a.n} dia(s) depois da mudança — a comparação fica fiável a partir de 7, e melhor com 14.</div>`;
            if(ch.snap) h += `<div class="cp-note">No momento da mudança: produção ${fmt(ch.snap.prod)} MSU/dia · expedições ${fmt(ch.snap.expe)} + naves ${fmt(ch.snap.ships)} MSU/dia · previsão do COMPASS: saldo ${ch.snap.net >= 0 ? '+' : '−'}${fmt(Math.abs(ch.snap.net || 0))} MSU/dia quando as trocas estivessem feitas.</div>`;
            const maxP = Math.max(1, ...[...ba.before, ...ba.after].map(x => (x.prod || 0) + x.res + x.ship));
            h += `<h3>Dia a dia</h3><div class="cp-tw"><table><tr><th>Dia</th><th>Produção</th><th>Exp. recursos</th><th>Exp. naves</th><th>Expedições</th><th></th></tr>${[...ba.before.map(x => ({ ...x, tag:'antes' })), ...ba.after.map(x => ({ ...x, tag:'depois' }))].map(x => `<tr><td>${x.key} <small>${x.tag}</small></td><td>${x.prod != null ? fmt(x.prod) : '—'}</td><td>${fmt(x.res)}</td><td>${fmt(x.ship)}</td><td>${x.expeN}</td><td><div class="cp-bar"><i style="width:${Math.round(((x.prod || 0) + x.res + x.ship) / maxP * 100)}%;${x.tag == 'depois' ? 'background:#ea580c' : ''}"></i></div></td></tr>`).join('')}</table></div>`;
            h += '<div class="cp-note">Produção: registo diário do 404 COMMAND (aparece nos dias em que abriste o jogo). Expedições e ataques: estatísticas do 404 por dia. Naves valorizadas pelo custo de construção. As expedições variam muito de dia para dia — olha para a média, não para um dia.</div>';
        }
    }

    box.innerHTML = h;
    box.querySelectorAll('[data-x]').forEach(el => el.onclick = () => bg.remove());
    box.querySelectorAll('[data-tab]').forEach(el => el.onclick = () => { ui.tab = el.dataset.tab; open(); });
    box.querySelectorAll('[data-b]').forEach(el => el.onclick = () => { const nt = ui.target ^ (parseInt(el.dataset.b) || 0); if(nt) { ui.target = nt; open(); } });
    box.querySelectorAll('[data-see]').forEach(el => el.onclick = () => { ui.target = parseInt(el.dataset.see) || ui.target; ui.tab = 'mudar'; open(); });
    box.querySelectorAll('[data-pp]').forEach(el => el.onchange = () => { ui.perPlanet[el.dataset.pp] = parseInt(el.value) || ui.target; open(); });
    const chSel = box.querySelector('[data-ch]');
    if(chSel) chSel.onchange = () => { const st = store.get(); st.sel = parseInt(chSel.value) || 0; store.set(st); open(); };
    box.querySelectorAll('[data-follow]').forEach(el => el.onclick = () =>
    {
        const g = parseInt(el.dataset.follow) || 0;
        if(!g || !confirm(`O 404 COMMAND passa a sugerir só o que serve «${label(g)}». As trocas de pesquisas fazes tu no jogo. Continuar?`)) return;
        let snap = null;
        try { const pr = plan(M, g); snap = { prod:M.msu(M.base.metal, M.base.crystal, M.base.deut) * 24, expe:M.expe.msu || 0, ships:M.ships.msu || 0, net:pr.net }; try { const t = Object.values(prodHist()).sort((a, b) => (b.t || 0) - (a.t || 0))[0]; if(t?.msu) snap.prod = t.msu; } catch(e) {} } catch(e) {}
        const st = store.get(); st.log = st.log || []; st.log.push({ t:Date.now(), from:cur, to:g, snap }); st.sel = 0; store.set(st);
        ogl.db.options.evoGoal = g; ogl.db.options.evoGoalSet = Date.now();
        try { ogl._account.upgradeCache = null; } catch(e) {}
        try { ogl.save?.(); } catch(e) {}
        open();
    });
}

function boot()
{
    if(document.querySelector('#cp404btn')) return;
    css();
    const b = document.createElement('div');
    b.id = 'cp404btn';
    b.textContent = '🧭 COMPASS';
    b.title = '404 COMPASS · o que acontece se mudares o rumo da conta';
    b.onclick = () => { ui.target = null; ui.perPlanet = {}; open(); };
    document.body.appendChild(b);
}

let tries = 0;
const timer = setInterval(() => { if(document.body) { boot(); clearInterval(timer); } if(++tries > 60) clearInterval(timer); }, 500);
})();
