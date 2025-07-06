import { CommonModule } from '@angular/common';
import { inject, NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatChipsModule } from '@angular/material/chips';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogModule } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatRadioModule } from '@angular/material/radio';
import { MatSidenavContent, MatSidenavModule } from '@angular/material/sidenav';
import { MatSliderModule } from '@angular/material/slider';
import { MatStepperModule } from '@angular/material/stepper';
import { MatTableModule } from '@angular/material/table';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { DomSanitizer } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { MatRippleModule } from '@angular/material/core';
import { MatBadgeModule } from '@angular/material/badge';
import { MatBottomSheetModule } from '@angular/material/bottom-sheet';
import { MatTimepickerModule } from '@angular/material/timepicker';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTree, MatTreeModule } from '@angular/material/tree';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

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
];
const directives: never[] = [];
@NgModule({
  declarations: [],
  imports: [...modules],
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
