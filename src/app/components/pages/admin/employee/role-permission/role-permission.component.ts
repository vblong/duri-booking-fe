import { Component } from '@angular/core';
import { RoleListComponent } from './role-list/role-list.component';

@Component({
  selector: 'app-role-permission',
  imports: [RoleListComponent],
  templateUrl: './role-permission.component.html',
  styleUrl: './role-permission.component.scss',
})
export class RolePermissionComponent { }
