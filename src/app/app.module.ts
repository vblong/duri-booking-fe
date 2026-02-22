import { CommonModule } from '@angular/common';
import { inject, NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatBadgeModule } from '@angular/material/badge';
import { MatBottomSheetModule } from '@angular/material/bottom-sheet';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatChipsModule } from '@angular/material/chips';
import { MatRippleModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogModule } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatSidenavContent, MatSidenavModule } from '@angular/material/sidenav';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSliderModule } from '@angular/material/slider';
import { MatStepperModule } from '@angular/material/stepper';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTimepickerModule } from '@angular/material/timepicker';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTreeModule } from '@angular/material/tree';
import { DomSanitizer } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatMenuModule } from '@angular/material/menu';
import { TranslocoModule, TranslocoPipe } from '@jsverse/transloco';

const components = [
  // ButtonComponent,
  // FooterComponent,
  // HeaderComponent,
  // BasePageComponent,
  // SidebarComponent,
];
const modules = [
  CommonModule,
  FormsModule,
  ReactiveFormsModule,
  RouterModule,
  TranslocoModule,

  // Material
  MatInputModule,
  MatIconModule,
  MatToolbarModule,
  MatSidenavModule,
  MatSidenavContent,
  MatListModule,
  MatButtonModule,
  MatTooltipModule,
  MatSliderModule,
  MatProgressSpinnerModule,
  MatCardModule,
  MatFormFieldModule,
  MatCheckboxModule,
  MatExpansionModule,
  MatChipsModule,
  MatTableModule,
  MatStepperModule,
  MatDialogModule,
  MatDatepickerModule,
  MatRadioModule,
  MatRippleModule,
  MatBadgeModule,
  MatBottomSheetModule,
  MatTimepickerModule,
  MatSelectModule,
  MatTabsModule,
  MatTreeModule,
  MatSlideToggleModule,
  DragDropModule,
  MatAutocompleteModule,
  MatMenuModule,
];
const directives = [TranslocoPipe];
@NgModule({
  declarations: [],
  imports: [...modules, ...directives],
  exports: [...directives, ...modules],
  providers: [],
})
export class AppModule {
  matIconRegistry = inject(MatIconRegistry);
  sanitizer = inject(DomSanitizer);

  //   constructor() {
  //     this.matIconRegistry.addSvgIcon(
  //       'discord',
  //       this.sanitizer.bypassSecurityTrustResourceUrl(
  //         'assets/images/discord_icon.svg'
  //       )
  //     );
  //     this.matIconRegistry.addSvgIcon(
  //       'eraser',
  //       this.sanitizer.bypassSecurityTrustResourceUrl(
  //         'assets/images/eraser-svgrepo-com.svg'
  //       )
  //     );
  //   }
}
