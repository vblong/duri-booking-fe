import { Component, effect, inject, Input, OnInit } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { NavigationItem } from '../../../models/navigation-item.model';
import { Studio } from '../../../models/studio.model';
import { StudioStore } from '../../../services/studio.store';
import { VerticalNavigationComponent } from '../vertical-navigation/vertical-navigation.component';

@Component({
  selector: 'app-toolbar',
  imports: [
    MatFormFieldModule,
    MatSelectModule,
    FormsModule,
    ReactiveFormsModule,
    MatIconModule,
    TranslocoPipe,
    MatIconModule,
    MatButtonModule,
    VerticalNavigationComponent,
  ],
  templateUrl: './toolbar.component.html',
  styleUrl: './toolbar.component.scss',
})
export class ToolbarComponent implements OnInit {
  router = inject(Router);
  studioStore = inject(StudioStore);
  route = inject(ActivatedRoute);

  studios: Studio[] = [];
  studio!: Studio | null;
  studioControl = new FormControl('');

  @Input() isLoggedIn = false;
  @Input({ required: true }) navItems: NavigationItem[] = [];

  constructor() {
    effect(() => {
      this.studios = this.studioStore.studios() ?? [];
    });
    effect(() => {
      const activeStudio = this.studioStore.getActive();
      if (activeStudio) {
        this.studioControl.patchValue(activeStudio.id, { emitEvent: false });
      }
    });
  }

  get isStudioManagementRoute() {
    const urlSegment = this.route?.snapshot?.url;
    return urlSegment?.[0]?.path === 'admin';
  }

  ngOnInit(): void {
    this.loadActiveStudio();
    this.studioControl.valueChanges.subscribe((id: any) => {
      this.studioStore.updateActive(id);
      this.loadActiveStudio();
      location.reload();
    });
  }

  loadActiveStudio() {
    const activeStudio = this.studioStore.getActive();
    if (activeStudio) {
      this.studio = activeStudio;
      this.studioControl.patchValue(activeStudio.name, { emitEvent: false });
    }
  }

  compareFn(c1: Studio, c2: Studio): boolean {
    return c1 && c2 ? c1.id === c2.id : c1 === c2;
  }

  onNewStudio() {
    this.router.navigate(['/new-store']);
  }
}
