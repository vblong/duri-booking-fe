import { DestroyRef, inject, Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { TranslocoService } from '@jsverse/transloco';

@Injectable()
export class PaginatorI18n extends MatPaginatorIntl {
    private readonly transloco = inject(TranslocoService);
    private readonly destroyRef = inject(DestroyRef);

    constructor() {
        super();
        this.translateLabels();

        this.transloco
            .selectTranslation()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => {
                this.translateLabels();
                this.changes.next();
            });
    }

    translateLabels() {
        this.firstPageLabel = this.transloco.translate(
            'Common.Paginator.FirstPage',
        );
        this.itemsPerPageLabel = this.transloco.translate(
            'Common.Paginator.ItemsPerPage',
        );
        this.lastPageLabel = this.transloco.translate('Common.Paginator.LastPage');
        this.nextPageLabel = this.transloco.translate('Common.Paginator.NextPage');
        this.previousPageLabel = this.transloco.translate(
            'Common.Paginator.PreviousPage',
        );
    }

    override getRangeLabel = (
        page: number,
        pageSize: number,
        length: number,
    ): string => {
        let from = page * pageSize + 1;
        let to = Math.min(length, from + pageSize - 1);

        if (length === 0) {
            return this.transloco.translate('Common.Paginator.PageIndexOfOne');
        }
        const amountPages = Math.ceil(length / pageSize);

        return this.transloco.translate('Common.Paginator.PageIndexOfPages', {
            num: page + 1,
            total: amountPages,
            totalItems: length,
            from,
            to,
        });
    };
}
