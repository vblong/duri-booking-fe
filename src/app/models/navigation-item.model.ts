import { StudioEmployeeRole } from './studio-employee.model';

export interface NavigationItem {
  label: string;
  icon: string;
  iconType: 'material' | 'custom';
  link: string;
  active: boolean;
  // @Deprecated scope
  scope?: StudioEmployeeRole[];
  rightButton?: NavItemButton;
  children?: NavigationItem[];
  // Set at runtime by VerticalNavigationComponent after permission filtering
  visibleChildren?: NavigationItem[];
  studioPermissions: string[];
  expandChildren: boolean;
}

export interface NavItemButton {
  icon: string;
  tooltip: string;
  click: () => void;
}
