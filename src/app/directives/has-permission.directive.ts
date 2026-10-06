import { Directive, ElementRef, inject, Input, Renderer2 } from '@angular/core';
import { StudioRolePermissionService } from '../services/studio-role-permission.service';

@Directive({
    selector: '[appHasPermission]',
    standalone: true,
})
export class HasPermissionDirective {
    private readonly element = inject(ElementRef);
    private readonly renderer = inject(Renderer2);
    private readonly permissionService = inject(StudioRolePermissionService);

    @Input()
    set appHasPermission(permission: string) {
        this.checkPermission(permission);
    }

    private async checkPermission(permission: string) {
        this.renderer.setStyle(this.element.nativeElement, 'display', 'none');
        const valid = await this.permissionService.hasPermission(permission);
        if (valid) this.renderer.removeStyle(this.element.nativeElement, 'display');
    }
}
