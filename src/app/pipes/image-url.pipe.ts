import { Pipe, PipeTransform } from '@angular/core';
import { environment } from '../../environments/environment';

@Pipe({
    name: 'imageUrl',
    standalone: true,
})
export class ImageUrlPipe implements PipeTransform {
    transform(filename: string | null | undefined): string {
        if (!filename) {
            return '';
        }

        return `${environment.apiUrl}uploads/${filename}`;
    }
}
