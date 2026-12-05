import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { MatTableHarness } from '@angular/material/table/testing';
import { MatSortHarness } from '@angular/material/sort/testing';
import { MatPaginatorHarness } from '@angular/material/paginator/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import ProductTable from './product-table';

const URL = 'https://dummyjson.com/products?limit=30&select=title,category,price,rating';
const ROWS = [
  { id: 1, title: 'Mascara', category: 'beauty', price: 9.99, rating: 2.56 },
  { id: 2, title: 'Eyeshadow', category: 'beauty', price: 19.99, rating: 2.86 },
  { id: 3, title: 'Red Lipstick', category: 'beauty', price: 12.99, rating: 4.36 },
  { id: 4, title: 'Red Nail Polish', category: 'beauty', price: 8.99, rating: 4.32 },
  { id: 5, title: 'Kiwi', category: 'groceries', price: 2.49, rating: 4.93 },
  { id: 6, title: 'Cooking Oil', category: 'groceries', price: 4.99, rating: 4.8 },
  { id: 7, title: 'Sofa', category: 'furniture', price: 2499.99, rating: 3.92 },
];

// Lesson 80: a Material table with real HTTP (Lesson 79) and harnesses
describe('ProductTable (harnesses)', () => {
  let loader: HarnessLoader;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
      ],
    });
    const fixture = TestBed.createComponent(ProductTable);
    loader = TestbedHarnessEnvironment.loader(fixture);
    fixture.detectChanges();
    TestBed.inject(HttpTestingController).expectOne(URL).flush({ products: ROWS });
    await fixture.whenStable();
  });
  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('shows the first page: 5 of 7 products', async () => {
    const table = await loader.getHarness(MatTableHarness);
    expect(await table.getRows()).toHaveLength(5);
    expect(await (await loader.getHarness(MatPaginatorHarness)).getRangeLabel()).toBe('1 – 5 of 7');
  });

  it('sorts by price and pages', async () => {
    const sort = await loader.getHarness(MatSortHarness);
    const [price] = await sort.getSortHeaders({ label: 'Price' });
    await price.click();
    const table = await loader.getHarness(MatTableHarness);
    expect((await table.getCellTextByColumnName())['price'].text.slice(0, 2)).toEqual(['$2.49', '$4.99']);
    const paginator = await loader.getHarness(MatPaginatorHarness);
    await paginator.goToNextPage();
    expect(await paginator.getRangeLabel()).toBe('6 – 7 of 7');
    expect((await table.getCellTextByColumnName())['title'].text).toEqual(['Eyeshadow', 'Sofa']);
  });

  it('filters by title only', async () => {
    await (await loader.getHarness(MatInputHarness)).setValue('red');
    const table = await loader.getHarness(MatTableHarness);
    expect((await table.getCellTextByColumnName())['title'].text).toEqual(['Red Lipstick', 'Red Nail Polish']);
    await (await loader.getHarness(MatInputHarness)).setValue('4.9');
    expect(await table.getRows()).toHaveLength(0);
  });
});
