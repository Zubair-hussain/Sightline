export interface Doc { id: string; url: string; title: string; description: string; body: string }

export interface Hit { doc: Doc; score: number; matched: string[]; position: number }

export interface Serp {
  doc: Doc;
  position: number;
  title: string;
  titleTruncated: boolean;
  displayUrl: string;
  snippet: string;
  snippetTruncated: boolean;
}
