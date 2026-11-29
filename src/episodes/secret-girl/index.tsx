import { defineEpisode, Timeline } from '../../engine';
import timeline from './timeline.json';
import * as shots from './shots';

// "Secret Girl..." — a vertical ink-painted village story. Authored at 1080x1920; the cloud render scales it to
// 1440x2560 with ffmpeg. No on-screen text in the film: narration carries the story, captions ship separately.
export const secretGirl = defineEpisode('secret-girl', {
  timeline: timeline as Timeline,
  shots,
  width: 1080,
  height: 1920,
  bg: '#080A0D',
  grain: true,
  vignette: true,
  looks: {
    clue: {
      grade: (lv) => `contrast(${1 + 0.08 * lv}) saturate(${0.85 + 0.1 * lv}) brightness(${1 - 0.05 * lv})`,
    },
    rain: {
      grade: (lv) => `contrast(${1 + 0.12 * lv}) saturate(${0.72 + 0.08 * lv}) brightness(${1 - 0.1 * lv})`,
      jitter: 1.5,
    },
    memory: {
      grade: (lv) => `sepia(${0.42 * lv}) contrast(${1 + 0.06 * lv}) brightness(${1 + 0.05 * lv})`,
    },
    reveal: {
      grade: (lv) => `brightness(${1 + 0.16 * lv}) saturate(${1 + 0.22 * lv}) contrast(${1 + 0.04 * lv})`,
    },
  },
});
