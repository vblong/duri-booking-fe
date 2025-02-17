import { Component, effect, inject, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { CreateUpdateCategoryDialogComponent } from './dialogs/create-update-category-dialog/create-update-category-dialog.component';
import { BasePageComponent } from '../../../ui/base-page/base-page.component';
import { AppModule } from '../../../../app.module';
import { Category } from '../../../../models/category.model';
import { environment } from '../../../../../environments/environment';
import { CategoryService } from '../../../../services/category.service';
import { CategoryStore } from '../../../../services/category.store';

@Component({
  selector: 'app-category',
  imports: [BasePageComponent, AppModule],
  templateUrl: './category.component.html',
  styleUrl: './category.component.scss',
})
export class CategoryComponent implements OnInit {
  displayedColumns: string[] = [
    'name',
    'description',
    'createdAt',
    'updatedAt',
    'image',
    'actions',
  ];
  dataSource: Category[] = [];
  categoryService = inject(CategoryService);
  categoryStore = inject(CategoryStore);
  dialog = inject(MatDialog);

  constructor() {
    effect(() => {
      this.dataSource = this.categoryStore.items();
    });
  }
  ngOnInit(): void {
    this.categoryService.getAll().subscribe();
  }

  getImageUrl(imageLink: string) {
    return `${environment.apiUrl}${imageLink}`;
  }

  onCreateDialog() {
    const dialog = this.dialog.open(CreateUpdateCategoryDialogComponent, {
      width: '400px',
      data: {
        name: '',
        description: '',
      },
    });

    dialog.afterClosed().subscribe((result: any) => {
      if (result) {
        // Handle form data submission
        this.categoryService.create(result).subscribe();
      }
    });
  }

  onUpdateCategory(category: Category) {
    const dialog = this.dialog.open(CreateUpdateCategoryDialogComponent, {
      width: '400px',
      data: {
        id: category.id,
        name: category.name,
        description: category.description,
        iamge: category.image,
      },
    });

    dialog.afterClosed().subscribe((result: any) => {
      if (result) {
        this.categoryService.update(category, result).subscribe();
      }
    });
  }

  onDeleteCategory(category: Category) {
    this.categoryService.delete(category).subscribe();
  }

  onAddService() {
    console.log('open add service here');
  }
}
