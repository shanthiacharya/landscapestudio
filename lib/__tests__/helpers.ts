import fs from 'node:fs';
import path from 'node:path';
import { ExpertLandscapeDesign } from '@/lib/types';

const FIXTURE_DIR = path.join(__dirname, 'fixtures');

/**
 * Loads the captured real-Gemini responses so the deterministic suites run
 * against the shapes the model actually produces — including its quirks
 * (underscore material names, loose category strings) — rather than against
 * tidy hand-written objects that would pass regardless.
 */
export function loadFixtureDesigns(): Array<{ name: string; design: ExpertLandscapeDesign }> {
  return fs
    .readdirSync(FIXTURE_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((file) => {
      const raw = JSON.parse(fs.readFileSync(path.join(FIXTURE_DIR, file), 'utf-8'));
      return {
        name: path.basename(file, '.json'),
        // Fixtures are captured straight from the route, so they're wrapped
        // in { source, design }.
        design: (raw.design ?? raw) as ExpertLandscapeDesign,
      };
    });
}
