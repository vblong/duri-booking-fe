import { Component, inject, OnInit } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  iconRegistry = inject(MatIconRegistry);
  sanitizer = inject(DomSanitizer);
  ngOnInit(): void {
    console.log('trigger');
    this.iconRegistry.addSvgIcon(
      'nail',
      this.sanitizer.bypassSecurityTrustResourceUrl(
        '/assets/images/fingernail-svgrepo-com-rose.svg'
      )
    );
  }
}
