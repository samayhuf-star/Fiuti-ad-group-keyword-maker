
export interface AdGroupKeywordPair {
  id: number;
  adGroup: string;
  keyword: string;
}

export enum MatchType {
  Broad = 'Broad',
  Phrase = 'Phrase',
  Exact = 'Exact',
}
