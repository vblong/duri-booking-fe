import {
    Directive,
    ElementRef,
    inject,
    Input,
    Renderer2,
    TemplateRef,
    ViewContainerRef,
} from '@angular/core';
import { StudioRolePermissionService } from '../services/studio-role-permission.service';

@Directive({
    selector: '[appHasPermission]',
    standalone: true,
})
export class HasPermissionDirective {
    private readonly templateRef = inject(TemplateRef<unknown>);
    private readonly viewContainer = inject(ViewContainerRef);
    private readonly permissionService = inject(StudioRolePermissionService);
    private requestId = 0;

    @Input()
    set appHasPermission(permission: string) {
        this.checkPermission(permission);
    }

    private async checkPermission(permission: string) {
        const id = ++this.requestId;
        this.viewContainer.clear();
        const valid = await this.permissionService.hasPermission(permission);
        // Ignore safe results if the input changed while awaiting
        if (valid && id === this.requestId) {
            this.viewContainer.clear();
            this.viewContainer.createEmbeddedView(this.templateRef);
        }
    }
}
