// /////////////////////////////////////////////////////////////////////
// /////////////////////////////////////////////////////////////////////
// TODO: if app works well after 01.10.2025 => DELETE this component
// /////////////////////////////////////////////////////////////////////
// /////////////////////////////////////////////////////////////////////

// import { Component, inject } from '@angular/core';
// import { AppModule } from '../../../app.module';
// import { BasePageComponent } from '../../ui/base-page/base-page.component';
// import { MatDialog } from '@angular/material/dialog';
// import { CreateUpdateServiceDialogComponent } from './dialogs/create-update-service-dialog/create-update-service-dialog.component';

// @Component({
//   selector: 'app-service',
//   imports: [AppModule, BasePageComponent],
//   templateUrl: './service.component.html',
//   styleUrl: './service.component.scss',
// })
// export class ServiceComponent {
//   displayedColumns: string[] = [
//     'name',
//     'description',
//     'price',
//     'duration',
//     'type',
//     'parentServiceId',
//     'createdAt',
//     'updatedAt',
//     'image',
//     'actions',
//   ];
//   dialog = inject(MatDialog);
//   dataSource = [];
//   onCreateDialog() {
//     const dialog = this.dialog.open(CreateUpdateServiceDialogComponent, {
//       width: '400px',
//       data: {
//         name: '',
//         description: '',
//       },
//     });

//     dialog.afterClosed().subscribe((result: any) => {
//       if (result) {
//         // Handle form data submission
//         // this.categoryService.create(result).subscribe();
//       }
//     });
//   }
// }
