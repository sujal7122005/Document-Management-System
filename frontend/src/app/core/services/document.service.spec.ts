import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { DocumentService } from './document.service';

describe('DocumentService', () => {
  let service: DocumentService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(DocumentService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('builds clean query params without empty values', () => {
    const params = service.buildListParams({
      search: '  invoice ',
      category: '',
      mine: true,
      sort: 'oldest',
      page: 2,
      limit: 20,
    });

    expect(params.get('search')).toBe('invoice');
    expect(params.has('category')).toBeFalse();
    expect(params.get('mine')).toBe('true');
    expect(params.get('sort')).toBe('oldest');
    expect(params.get('page')).toBe('2');
    expect(params.get('limit')).toBe('20');
  });

  it('sends list query params to GET /documents', () => {
    service.list({ search: 'msa', category: 'cat1', page: 1, limit: 10 }).subscribe();

    const req = httpMock.expectOne(
      (r) =>
        r.url === `${environment.apiBaseUrl}/documents` &&
        r.params.get('search') === 'msa' &&
        r.params.get('category') === 'cat1',
    );
    expect(req.request.method).toBe('GET');
    req.flush({
      success: true,
      data: [],
      meta: { page: 1, limit: 10, total: 0, totalPages: 0 },
    });
  });

  it('fetches structured Office preview from GET /documents/:id/preview', () => {
    service.getPreview('doc123').subscribe((res) => {
      expect(res.data.kind).toBe('spreadsheet');
    });

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/documents/doc123/preview`);
    expect(req.request.method).toBe('GET');
    req.flush({
      success: true,
      data: {
        kind: 'spreadsheet',
        sheets: [{ name: 'Sheet1', rows: [['A', 'B']], totalRows: 1, totalColumns: 2, truncated: false }],
      },
    });
  });
});
