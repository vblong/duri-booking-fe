import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'fileSize',
})
export class FileSizePipe implements PipeTransform {
    transform(bytes: number | null | undefined, decimals = 2): string {
        if (bytes == null || Number.isNaN(bytes)) {
            return '';
        }

        if (bytes === 0) {
            return '0 Bytes';
        }

        const k = 1024;
        const units = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const index = Math.floor(Math.log(bytes) / Math.log(k));

        const size = bytes / Math.pow(k, index);

        return `${size.toFixed(index === 0 ? 0 : decimals)} ${units[index]}`;
    }
}
