// PipeGuard freeze risk engine tests. Run: npm run test:pipe
// Node strips the types from lib/pipe.ts; the engine has no runtime imports.
import assert from 'node:assert/strict';
import { estimatePipe, baseRiskForTemp, bandForScore } from '../lib/pipe.ts';

const base = {
  homeName: '', lowTempF: 18, hoursBelow: 8, location: 'exterior',
  insulation: 'some', heating: 'steady', occupancy: 'home', drip: 'none',
  shutoffKnown: false,
};

// -10F, exterior wall, uninsulated, away, heat low, no drip = severe.
const severe = estimatePipe({ ...base, lowTempF: -10, hoursBelow: 14, insulation: 'none', heating: 'low', occupancy: 'away' });
assert.ok(severe.score >= 70, 'severe score, got ' + severe.score);
assert.equal(severe.band, 'severe');
assert.ok(severe.actions.some((a) => a.id === 'away'), 'away action present');
assert.ok(severe.actions.some((a) => a.id === 'burst'), 'burst action present');
assert.ok(severe.actions.some((a) => a.id === 'shutoff'), 'shutoff action present');

// 45F, interior pipes, well insulated, heat steady = low.
const low = estimatePipe({ ...base, lowTempF: 45, hoursBelow: 0, location: 'interior', insulation: 'good', shutoffKnown: true });
assert.ok(low.score < 22, 'low score, got ' + low.score);
assert.equal(low.band, 'low');
assert.ok(low.windowLabel.includes('No freeze window'), 'no freeze window wording');

// Protection ordering: drip + insulation + steady heat beats none of them.
const exposed = estimatePipe({ ...base, insulation: 'none', heating: 'off' });
const defended = estimatePipe({ ...base, insulation: 'good', drip: 'steady', shutoffKnown: true });
assert.ok(defended.score < exposed.score, 'defended beats exposed');
assert.ok(exposed.score - defended.score >= 25, 'protection gap is real, got ' + (exposed.score - defended.score));

// Location ordering at the same temperature: crawlspace worst, interior safest.
const crawl = estimatePipe({ ...base, location: 'crawlspace' });
const interior = estimatePipe({ ...base, location: 'interior' });
assert.ok(crawl.score > interior.score, 'crawlspace riskier than interior');

// Colder and longer is worse, monotonically.
assert.ok(baseRiskForTemp(-10) > baseRiskForTemp(10));
assert.ok(baseRiskForTemp(10) > baseRiskForTemp(30));
assert.ok(estimatePipe({ ...base, hoursBelow: 16 }).score > estimatePipe({ ...base, hoursBelow: 2 }).score);

// Every report carries ordered actions, a checklist, factors, honest wording.
for (const r of [severe, low, exposed, defended, crawl, interior]) {
  assert.ok(r.actions.length >= 3);
  assert.ok(r.checklist.length >= 4);
  assert.ok(r.factors.length >= 6);
  assert.ok(r.summary.includes('Estimate only'));
  assert.ok(r.score >= 1 && r.score <= 99);
}
assert.equal(bandForScore(85), 'severe');
assert.equal(bandForScore(50), 'high');
assert.equal(bandForScore(30), 'guarded');
assert.equal(bandForScore(5), 'low');

console.log('pipe engine tests passed: severe=' + severe.score + ' (' + severe.band + '), low=' + low.score + ' (' + low.band + '), exposed/defended=' + exposed.score + '/' + defended.score + ', crawl/interior=' + crawl.score + '/' + interior.score);
