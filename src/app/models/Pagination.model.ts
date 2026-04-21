export class Paginable {
    pageSize: number = 10;
    pageIndex: number = 1;
    searchTerm: string = '';
    sortOrder: 'asc' | 'desc' = 'asc';
    sortKey: string = 'name';
    totalPages: number = 1;
    totalItems: number = 10;
}
