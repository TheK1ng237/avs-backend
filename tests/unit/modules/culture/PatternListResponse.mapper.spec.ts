import { PatternListResponseMapper } from '@/modules/culture/dto/PatternListResponse.mapper';

function makePattern() {
  return {
    id: 'pattern-id',
    slug: 'pattern-slug',
    name: 'Pattern',
    nameLocal: 'Pattern local',
    imgUrl: '',
    type: 'NDOP',
    format: 'SVG',
    status: 'DRAFT',
    isFeatured: false,
    origin: null,
    colors: [],
    symbols: [
      { id: 'draft-symbol', name: 'Draft symbol', status: 'DRAFT' },
      { id: 'published-symbol', name: 'Published symbol', status: 'PUBLISHED' },
    ],
    symbolism: null,
    artisanQuote: null,
    era: null,
    license: null,
    summary: '',
    history: '',
    technique: '',
    ceremonial: '',
    sources: [],
    downloads: 0,
    views: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as never;
}

describe('PatternListResponseMapper', () => {
  it('only includes published symbols in public responses', () => {
    const response = PatternListResponseMapper.toPatternDoc(makePattern());

    expect(response.symbols.map((symbol) => symbol.name)).toEqual(['Published symbol']);
  });

  it('includes unpublished symbols when requested for an authorized detail view', () => {
    const response = PatternListResponseMapper.toPatternDoc(makePattern(), true);

    expect(response.symbols.map((symbol) => symbol.name)).toEqual([
      'Draft symbol',
      'Published symbol',
    ]);
  });
});
