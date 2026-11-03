import {
    Directive,
    inject,
    Input,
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
    private elseTemplate: TemplateRef<unknown> | null = null;
    private permissionGranted?: boolean;

    @Input()
    set appHasPermission(permission: string) {
        this.checkPermission(permission);
    }

    @Input()
    set appHasPermissionElse(template: TemplateRef<unknown> | null) {
        this.elseTemplate = template;
        if (this.permissionGranted !== undefined) {
            this.renderTemplate(
                this.permissionGranted ? this.templateRef : this.elseTemplate,
            );
        }
    }

    private async checkPermission(permission: string) {
        const id = ++this.requestId;
        this.permissionGranted = undefined;
        this.viewContainer.clear();
        const valid = await this.permissionService.hasPermission(permission);
        // Ignore safe results if the input changed while awaiting
        if (id === this.requestId) {
            this.permissionGranted = valid;
            this.renderTemplate(valid ? this.templateRef : this.elseTemplate);
        }
    }

    private renderTemplate(template: TemplateRef<unknown> | null) {
        this.viewContainer.clear();
        if (template) {
            this.viewContainer.createEmbeddedView(template);
        }
    }
}
