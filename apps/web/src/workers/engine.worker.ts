import { recommend, type RecommendationInput } from '@agricycle/engine';

self.onmessage = (event: MessageEvent<RecommendationInput>) => {
  self.postMessage(recommend(event.data));
};