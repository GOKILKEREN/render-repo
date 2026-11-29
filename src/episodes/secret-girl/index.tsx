import { defineEpisode, Timeline } from '../../engine';
import timeline from './timeline.json';
import * as shots from './shots';

// "Secret Girl..." — a vertical ink-painted village story. Authored at 1080x1920; the cloud render scales it to
// 1440x2560 with --scale 1.3333333333333333. No on-screen text: the narration carries the story.
export const secretGirl = defineEpisode('secret-girl', {
  timeline: timeline as Timeline,
  shots,
  width: 1080,
  height: 1920,
  bg: '#080A0D',
  grain: true,
  vignette: true,
});
