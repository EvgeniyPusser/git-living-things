// Where every number in the grown house came from.
//
// The whole measurement rests on this module. A number that reaches the finished house without
// passing through here has no origin, and the spec calls that a failure: it is the one place where
// the result could be quietly improved. So there are exactly three sources and no fourth:
//
//   gene           the rule said so
//   morphogenesis  decided on the spot, out of where the neighbours ended up
//   noise          manufacturing and assembly tolerance
//
// A window that the rules do not produce is NOT morphogenesis — a person decided that, not the
// neighbours. Such a thing goes into the genome as an exception and eats its budget. That is why
// no 'design' or 'project' source exists here: without the refusal, every awkward number would
// drift into morphogenesis and the share would flatter us.
//
// Bits are the second number, and they depend on the quantisation, so the quantisation travels with
// them and is printed beside them. A value v known to a step s costs log2(v / s) bits, never below zero.
export const SOURCES = ['gene', 'morphogenesis', 'noise'];

export function createLedger({ step = 1, unit = 'mm' } = {}) {
  if (!(step > 0)) throw new Error('the quantisation step must be greater than zero');
  const counts = { gene: 0, morphogenesis: 0, noise: 0 };
  const bits = { gene: 0, morphogenesis: 0, noise: 0 };
  const why = { gene: new Map(), morphogenesis: new Map(), noise: new Map() };
  let count = 0;

  return {
    put(value, source, reason) {
      if (!SOURCES.includes(source)) {
        throw new Error('unknown source "' + source + '": a number comes from ' + SOURCES.join(', ') + ' and nothing else');
      }
      if (typeof value !== 'number' || !Number.isFinite(value)) {
        throw new Error('a ledger entry must be a finite number, got ' + String(value));
      }
      counts[source] += 1;
      bits[source] += Math.max(0, Math.log2(Math.abs(value) / step));
      why[source].set(reason, (why[source].get(reason) || 0) + 1);
      count += 1;
      return value;
    },
    get count() {
      return count;
    },
    summary() {
      const total = counts.gene + counts.morphogenesis + counts.noise;
      const share = value => total ? (value / total) * 100 : 0;
      return {
        total,
        gene: counts.gene,
        morphogenesis: counts.morphogenesis,
        noise: counts.noise,
        shares: {
          gene: share(counts.gene),
          morphogenesis: share(counts.morphogenesis),
          noise: share(counts.noise)
        },
        bits: {
          step, unit,
          gene: bits.gene,
          morphogenesis: bits.morphogenesis,
          noise: bits.noise,
          total: bits.gene + bits.morphogenesis + bits.noise
        },
        reasons: {
          gene: Object.fromEntries(why.gene),
          morphogenesis: Object.fromEntries(why.morphogenesis),
          noise: Object.fromEntries(why.noise)
        }
      };
    }
  };
}
