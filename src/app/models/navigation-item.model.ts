import { StudioEmployeeRole } from './studio-employee.model';

export interface NavigationItem {
  label: string;
  icon: string;
  iconType: 'material' | 'custom';
  link: string;
  active: boolean;
  scope?: StudioEmployeeRole[];
  rightButton?: NavItemButton;
}

export interface NavItemButton {
  icon: string;
  tooltip: string;
  click: () => void;
}
