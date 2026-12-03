(function (root) {
  const config = {
    slow: { start: .10, replace: .035, organic: .26, policy: .12, capacity: .35, order: .04 },
    base: { start: .15, replace: .0475, organic: .39, policy: .27, capacity: .50, order: .10 },
    fast: { start: .22, replace: .06, organic: .50, policy: .38, capacity: .67, order: .17 }
  };
  const regions = {
    vn: { pulse: .30, infrastructure: .85 },
    hn: { pulse: .65, infrastructure: 1 },
    hcm: { pulse: .25, infrastructure: 1 }
  };
  function scenario(region, name) {
    const r = regions[region], c = config[name];
    let electric = 10000 * c.start;
    return Array.from({length: 20}, (_, i) => {
      const year = 2027 + Math.floor(i/4), quarter = i%4+1;
      const policy = Math.min(1, r.pulse + (region === 'hn' ? +(year >= 2028)*.13 + +(year >= 2030)*.16 : i*.013));
      const infra = Math.min(.98, c.capacity * r.infrastructure + i * .016);
      const share = Math.min(infra, c.organic + c.policy * policy);
      const replacements = 10000*c.replace, out = electric*c.replace, into = replacements*share;
      electric += into - out;
      return { period: year+'Q'+quarter, electric: Math.round(electric), electricReplacements: Math.round(into), policy, infra, share };
    });
  }
  function selex(km) {
    const upper = [2000, 4000, 6000, Infinity], rates = [357, 346, 335, 313];
    return upper.reduce((line, end, i) => {
      const from = i ? upper[i-1] : 600;
      return line + Math.max(0, Math.min(km,end)-from)*rates[i];
    },405000);
  }
  const initial = { asset:22900000, resale:4000000, life:36, rent:2200000, use:.85, loss:.035, service:250000, overhead:200000, energy:0, funding:.12, downtime:45, hourly:34565, km:2600, petrol:1750000 };
  function economics(a) {
    const net = a.rent*a.use*(1-a.loss);
    const dep = (a.asset-a.resale)/a.life;
    const interest = (a.asset+a.resale)/2*a.funding/12;
    const fixed = a.service+a.overhead+a.energy+dep+interest;
    const energy = selex(a.km);
    return { net, dep, interest, fixed, ebit:net-fixed+interest, profit:net-fixed, cash: net-a.service-a.overhead-a.energy-interest, utilization:fixed/(a.rent*(1-a.loss)), downtimeValue:a.downtime/60*26*a.hourly, energy, hoursBreak:(a.petrol-energy)/a.hourly };
  }
  function cashflow(name) {
    const p = config[name], a = {...initial, use:name==='slow'?.62:name==='fast'?.94:.85, loss:name==='slow'?.08:name==='fast'?.015:.035};
    const e = economics(a), retained=[];
    let cumulative = -15000000; // Pre-launch cash
    return Array.from({length:20},(_,i)=>{
      const additions = i===0 ? 20 : (i<4 ? 0 : i%4===0 ? Math.round(100*p.order) : 0);
      retained.push(additions);
      const renewal = i>=12 ? retained[i-12] : 0;
      const fleet = retained.reduce((sum,n)=>sum+n,0), revenue = 3*fleet*e.net, earnings = 3*fleet*e.profit;
      const capex = (additions+renewal)*a.asset, disposals = renewal*a.resale;
      const wc = additions * a.rent; // One month's billed rent held as working capital.
      const cash = 3*fleet*e.cash-capex+disposals-wc;
      cumulative +=cash;
      return {period:(2027+Math.floor(i/4))+'Q'+(i%4+1),fleet,revenue,earnings,capex,wc,cash,cumulative};
    });
  }
  const model = {config,regions,scenario,selex,initial,economics,cashflow};
  if (typeof module !== 'undefined') module.exports=model; else root.model=model;
})(globalThis);
