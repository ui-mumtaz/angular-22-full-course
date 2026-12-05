import { Component, effect, viewChild } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { CurrencyPipe } from '@angular/common';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatPaginator } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';

interface Row { id: number; title: string; category: string; price: number; rating: number }

@Component({
  selector: 'app-product-table',
  imports: [MatTableModule, MatSortModule, MatPaginator, MatFormFieldModule, MatInput, CurrencyPipe],
  template: `
    <h1 class="mb-4 text-2xl font-bold">Products</h1>
    <mat-form-field appearance="outline" class="w-80">
      <mat-label>Filter</mat-label>
      <input matInput id="filter" (input)="filter($event)" />
    </mat-form-field>
    @if (products.isLoading()) { <p id="loading">Loading…</p> }
    <table mat-table [dataSource]="data" matSort class="w-full">
      <ng-container matColumnDef="title">
        <th mat-header-cell *matHeaderCellDef mat-sort-header>Title</th>
        <td mat-cell *matCellDef="let p">{{ p.title }}</td>
      </ng-container>
      <ng-container matColumnDef="category">
        <th mat-header-cell *matHeaderCellDef>Category</th>
        <td mat-cell *matCellDef="let p">{{ p.category }}</td>
      </ng-container>
      <ng-container matColumnDef="price">
        <th mat-header-cell *matHeaderCellDef mat-sort-header>Price</th>
        <td mat-cell *matCellDef="let p">{{ p.price | currency }}</td>
      </ng-container>
      <ng-container matColumnDef="rating">
        <th mat-header-cell *matHeaderCellDef mat-sort-header>Rating</th>
        <td mat-cell *matCellDef="let p">{{ p.rating }}</td>
      </ng-container>
      <tr mat-header-row *matHeaderRowDef="columns"></tr>
      <tr mat-row *matRowDef="let row; columns: columns"></tr>
      <tr class="mat-row" *matNoDataRow><td class="mat-cell p-4" [attr.colspan]="columns.length">No products match</td></tr>
    </table>
    <mat-paginator [pageSize]="5" [pageSizeOptions]="[5, 10, 30]" />
  `,
})
export default class ProductTable {
  protected readonly columns = ['title', 'category', 'price', 'rating'];
  protected readonly products = httpResource<{ products: Row[] }>(
    () => 'https://dummyjson.com/products?limit=30&select=title,category,price,rating',
  );
  protected readonly data = new MatTableDataSource<Row>([]);
  private readonly sort = viewChild.required(MatSort);
  private readonly paginator = viewChild.required(MatPaginator);

  constructor() {
    this.data.filterPredicate = (row, filter) => row.title.toLowerCase().includes(filter);   // default: every field, joined
    effect(() => {
      this.data.data = this.products.value()?.products ?? [];
      this.data.sort = this.sort();
      this.data.paginator = this.paginator();
    });
  }

  filter(event: Event) {
    this.data.filter = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.data.paginator?.firstPage();
  }
}
